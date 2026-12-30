import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { readFileSync } from "node:fs";
import { applyFinnishTicketPage } from "../scripts/fi-ticket-pages.mjs";
import { puikkariTickets } from "../scripts/northern-ostrobothnia-pool-hours.mjs";
import { northernEvidenceFingerprint, northernOstrobothniaPools } from "../scripts/northern-ostrobothnia-pool-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const [puikkari,muhos,zimmari] = northernOstrobothniaPools;
const at = new Date("2026-12-11T10:42:00Z");
const next = new Date("2026-12-11T10:48:00Z");
const source = pool => ({url:pool.url,checkedAt:at.toISOString()});
const shell = (url,body) => `<html><head><link rel="canonical" href="${url}"></head><body><main>${body}</main></body></html>`;
const outsidePuikkari = (html,notice,after=true) => {
  const root=load(html,{sourceCodeLocationInfo:true})(".site-content").get(0);
  const position=after ? root.sourceCodeLocation.endTag.endOffset : root.sourceCodeLocation.startTag.startOffset;
  return html.slice(0,position)+notice+html.slice(position);
};
const conflict = '<aside role="alert"><h3>24. joulukuuta</h3><div><p>Uimahalli on avoinna klo 12–16.</p></div></aside>';

test("Northern Ostrobothnia entries are uniquely wired and reject the wrong date, identity and detached HTML",()=>{
  for (const pool of northernOstrobothniaPools) {
    assert.equal(finnishPools.filter(p=>p.id===pool.id).length,1);
    assert.throws(()=>pool.parse("",source(pool),pool.id,[]),/identity/u);
    assert.throws(()=>pool.parse("",source(pool),"fi-north-fictional",[]),/edition/u);
    assert.throws(()=>pool.parse("",{...source(pool),checkedAt:"2027-01-31T22:00:00Z"},pool.id,[]),/edition/u);
  }
  assert.equal(northernOstrobothniaPools.length,3);
});

test("visible dated or terse nearby notices change the proof; inert unrelated cards do not",()=>{
  const base=shell(muhos.url,"<h1>Muhoksen uimahalli</h1><p>Aukioloajat</p>");
  const digest = html=>northernEvidenceFingerprint(muhos.url,html);
  assert.notEqual(digest(base),digest(base.replace("</main>",conflict+"</main>")));
  assert.notEqual(digest(base),digest(base.replace("</main>","</main>"+conflict)));
  assert.equal(digest(base),digest(base.replace("</main>",`<section aria-hidden="true">${conflict}</section></main>`)));
  assert.notEqual(digest(base),digest(base.replace("Aukioloajat","Uimahalli on suljettu toistaiseksi teknisen vian vuoksi.")));
});

test("p.title and sidebar link cards are screened like heading cards; operative titles stay in the proof",()=>{
  const card=title=>`<div class="elementor-posts-container"><article class="elementor-post"><p class="elementor-post__title"><a href="https://www.pudasjarvi.fi/x/">${title}</a></p></article></div>`;
  const page=title=>`<html><head><link rel="canonical" href="${puikkari.url}"></head><body><div class="site-content"><h1>Puikkari</h1>${card(title)}</div></body></html>`;
  const digest=html=>northernEvidenceFingerprint(puikkari.url,html);
  assert.equal(digest(page("Kirjaston satutunti")),digest(page("Kansalaisopiston kevään kurssit")));
  assert.notEqual(digest(page("Kirjaston satutunti")),digest(page("Puikkari suljettu 28.12.")));
  const side=title=>shell(muhos.url,`<h1>Muhoksen uimahalli</h1><aside class="sidebar"><div class="sidebar__panel"><div><ul class="posts-list"><li><time>12.12.2026</time> <a href="https://muhos.fi/x/">${title}</a></li></ul></div></div></aside>`);
  const sideDigest=html=>northernEvidenceFingerprint(muhos.url,html);
  assert.equal(sideDigest(side("Uusi tiedote")),sideDigest(side("Toinen tiedote")));
  assert.notEqual(sideDigest(side("Uusi tiedote")),sideDigest(side("Uimahalli suljettu 28.12.")));
});

const optIn = process.env.SWIM_NORTH_FI_LIVE === "1";
const northIds = new Set(northernOstrobothniaPools.map(pool=>pool.id));
const z = (start,end) => [{start,end}];
async function liveEvidence() {
  const sources=new Map();
  const grab=async (url,init={})=>{
    const response=await fetch(url,{...init,signal:AbortSignal.timeout(16000)});
    assert.equal(response.status,200,url);
    const html=await response.text();
    sources.set(url,html);
    return new Response(html,{headers:{"content-type":"text/html; charset=utf-8"}});
  };
  await Promise.all(northernOstrobothniaPools.flatMap(pool=>[grab(pool.url),pool.extra({fetchImpl:grab})]));
  const prefix="https://voltura.se/swim/data/fi/";
  const pointer=await (await fetch(prefix+"current.v1.json")).json();
  const input=await (await fetch(prefix+"releases/"+pointer.release+"/catalog.v1.json")).json();
  return {sources,input,release:pointer.release};
}

test("actual Finnish immutable replay updates only three venues with separately proved swim and arrival",{skip:!optIn},async t=>{
  const {sources,input,release}=await liveEvidence();
  assert.ok(input.facilities.length>=366);
  t.diagnostic("Immutable FI release "+release+"; live HTML sources "+sources.size);
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async url=>rows.get(url),fetchImpl:async url=>{
    const html=rows.get(url);
    return html===undefined ? new Response("",{status:404}) : new Response(html,{headers:{"content-type":"text/html"}});
  }});
  const baseline=await run(input,at,new Map());
  const output=await run(input,at,sources);
  assert.ok(isCatalogue(output));
  const get=(catalogue,id)=>catalogue.facilities.find(f=>f.id===(id.id??id)).sections[0];
  const changed=output.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id).sort();
  assert.deepEqual(changed,[...northIds].sort());
  for(const id of northIds) {
    const original=get(baseline,id), after=get(output,id);
    for(const field of ["pools","booking","photos","holidays","notices","closure","address","website"])
      assert.deepEqual(after[field],original[field],id+" "+field);
    assert.equal(after.sources.facts.url,original.sources.facts.url);
    assert.equal(after.sources.hours.checkedAt,at.toISOString());
    assert.equal(after.hours[0].facilityOnly,true);
    assert.equal(after.hours[0].poolLength,undefined);
    assert.equal(after.admission?.length,1);
    assert.ok(after.visit.links.some(l=>l.url===after.sources.visit.url));
  }
  const p=get(output,puikkari), m=get(output,muhos), k=get(output,zimmari);
  const phases=(s,day)=>s.hours.map(h=>hoursFor(s,h,day));
  assert.deepEqual(phases(p,"2026-12-15"),[[{start:375,end:510},{start:720,end:1170}],[{start:375,end:480},{start:720,end:1140}]]);
  assert.deepEqual(phases(p,"2026-12-26"),[z(720,1050),z(720,1020)]);
  assert.deepEqual(phases(p,"2026-12-27"),[null,null]);
  assert.deepEqual(p.exceptions.filter(r=>r.from==="2026-12-27").map(r=>r.unconfirmed),[true,true]);
  assert.deepEqual(phases(p,"2027-01-06"),[z(720,1050),z(720,1020)]);
  assert.deepEqual(phases(p,"2027-01-05"),[z(375,1050),z(375,1020)]);
  assert.deepEqual(phases(p,"2027-02-01"),[null,null]);
  assert.deepEqual(phases(m,"2026-12-23"),[z(600,930),null]);
  assert.deepEqual(phases(m,"2026-12-26"),[[],[]]);
  assert.deepEqual(phases(m,"2026-12-28"),[z(660,1050),null]);
  assert.deepEqual(phases(k,"2026-12-26"),[z(540,990),null]);
  assert.deepEqual(phases(k,"2026-12-31"),[z(390,930),null]);
  assert.deepEqual(phases(k,"2027-01-01"),[[],[]]);
  assert.deepEqual(phases(k,"2027-01-06"),[z(540,990),null]);
  const plan={date:"2026-12-26",minute:765,duration:30};
  assert.ok(plannedSwimWindows(p,p.hours[0],at,plan).length>0);
  assert.deepEqual(plannedSwimWindows(k,k.hours[0],at,plan),[]);
  assert.deepEqual(plannedSwimWindows(m,m.hours[0],at,{...plan,date:"2026-12-28"}),[]);
  // Each injection uses the real operator page around the actual current main.
  for(const pool of northernOstrobothniaPools) {
    const html=sources.get(pool.url);
    const supplement=await pool.extra({fetchImpl:async url=>new Response(sources.get(url))});
    const options = pool===puikkari
      ? [html.replace(/<div[^>]*data-elementor-id="11925"[^>]*>/u,match=>match+conflict),outsidePuikkari(html,conflict),outsidePuikkari(html,conflict,false)]
      : [html.replace("</main>",conflict+"</main>"),html.replace("</main>","</main>"+conflict)];
    const original=pool.parse(html,source(pool),pool.id,supplement);
    for(const altered of options) {
      assert.notEqual(altered,html);
      assert.throws(()=>pool.parse(altered,source(pool),pool.id,supplement),error=>error.message.includes(pool.url));
      assert.deepEqual(pool.parse(altered.replace(conflict,'<div hidden>'+conflict+'</div>'),source(pool),pool.id,supplement),original);
    }
  }
  const changedSources = new Map(sources);
  const pHoliday=p.sources.hoursSupplement.url;
  const pHtml=sources.get(pHoliday);
  assert.match(pHtml,/12\.00/);
  changedSources.set(pHoliday,pHtml.replace(/12\.00/,"11.00"));
  changedSources.delete(m.sources.hoursSupplement.url);
  changedSources.set(zimmari.url,sources.get(zimmari.url).replace("</main>","</main>"+conflict));
  const failed=await run(output,next,changedSources);
  for(const id of northIds) assert.deepEqual(get(failed,id),get(output,id));
  changedSources.set(zimmari.url,sources.get(zimmari.url));
  const advanced=await run(output,next,changedSources);
  assert.deepEqual(get(advanced,puikkari),p);
  assert.deepEqual(get(advanced,muhos),m);
  assert.equal(get(advanced,zimmari).sources.hours.checkedAt,next.toISOString());
  // This real source had an article-adjacent notice that did not touch any
  // nodes in site-content. It cannot certify Dec 26 swim or door entry.
  const outsideSources=new Map(sources);
  const closedAlert='<aside role="alert"><h3>26. joulukuuta</h3><div><p>Uimahalli suljettu koko päivän.</p></div></aside>';
  const outside=outsidePuikkari(sources.get(puikkari.url),closedAlert);
  assert.notEqual(outside,sources.get(puikkari.url));
  outsideSources.set(puikkari.url,outside);
  const outsideReplay=await run(output,next,outsideSources);
  assert.deepEqual(get(outsideReplay,puikkari),p);
  assert.equal(get(outsideReplay,zimmari).sources.hours.checkedAt,next.toISOString());

  // A distinct independently recorded closure from exactly the same primary
  // municipal URL must survive a later successful edition refresh.
  const reviewed=structuredClone(output);
  const seen=get(reviewed,puikkari);
  seen.sources.hours.checkedAt="2026-12-11T10:44:00Z";
  for (const group of seen.hours) group.source.checkedAt=seen.sources.hours.checkedAt;
  for (const row of seen.exceptions.filter(r=>r.from==="2026-12-26")) row.intervals=[];
  const keep=await run(reviewed,next,sources);
  assert.deepEqual(get(keep,puikkari),seen);
  assert.equal(get(keep,zimmari).sources.hours.checkedAt,next.toISOString());
  const futureProof=structuredClone(output);
  get(futureProof,puikkari).sources.hours.checkedAt="2026-12-11T10:50:00Z";
  assert.deepEqual(get(await run(futureProof,next,sources),puikkari),get(futureProof,puikkari));

  // A basin remap must not receive the old 25 m note, lift proof or visit
  // timestamp. Its separately verified facility hours and price still exist.
  for (const change of [
    section=>Object.assign(section.pools[0],{length:12,swimLength:12}),
    section=>Object.assign(section.pools[0],{swimLength:12}),
    section=>{section.pools[1]={...section.pools[0]};},
    section=>Object.assign(section.pools[0],{quantity:2}),
  ]) {
    const remapped=structuredClone(input);
    let prior=get(remapped,zimmari); change(prior);
    const replay=await run(remapped,next,sources);
    const after=get(replay,zimmari);
    assert.deepEqual(after.pools,prior.pools);
    assert.deepEqual(after.visit,prior.visit);
    assert.deepEqual(after.sources.visit,prior.sources.visit);
    assert.deepEqual(after.amenities,prior.amenities);
    assert.deepEqual(after.photos,prior.photos);
    assert.deepEqual(phases(after,"2026-12-26"),[z(540,990),null]);
    assert.match(after.admission[0].prices[0],/8,00/u);
  }
  // Steady state: the municipal evidence itself has not changed but the
  // published catalogue later remapped the main basin. Retract only our old
  // exact claims/proof, not independent notes, photos or facility facts.
  const steady=structuredClone(output);
  const oldZimmari=get(steady,zimmari);
  Object.assign(oldZimmari.pools[0],{length:12,swimLength:12});
  oldZimmari.visit.notes.push("Separately recorded local visitor note.");
  oldZimmari.visit.links.push({title:"Independent visitor link",url:"https://example.com/visit"});
  const ownedNotes=oldZimmari.visit.notes.filter(note=>/^(?:25 metrin pääallas|Allasnostin on monitoimialtaalla)/u.test(note));
  assert.equal(ownedNotes.length,2);
  assert.equal(oldZimmari.amenities.accessible.available,true);
  const nextSteady=await run(steady,next,sources);
  const cleanZimmari=get(nextSteady,zimmari);
  assert.deepEqual(cleanZimmari.visit.notes,oldZimmari.visit.notes.filter(note=>!ownedNotes.includes(note)));
  assert.deepEqual(cleanZimmari.visit.links,oldZimmari.visit.links);
  assert.deepEqual(cleanZimmari.sources.visit,oldZimmari.sources.visit);
  assert.deepEqual(cleanZimmari.amenities,Object.fromEntries(Object.entries(oldZimmari.amenities).filter(([key])=>key!=="accessible")));
  assert.deepEqual(cleanZimmari.photos,oldZimmari.photos);
  assert.deepEqual(cleanZimmari.pools,oldZimmari.pools);
  assert.deepEqual(cleanZimmari.admission[0].prices,oldZimmari.admission[0].prices);
  assert.deepEqual(phases(cleanZimmari,"2026-12-26"),[z(540,990),null]);
  assert.equal(cleanZimmari.sources.hours.checkedAt,next.toISOString());

  const independentlyStamped=structuredClone(steady);
  const override=get(independentlyStamped,zimmari);
  const otherProof={url:"https://kempele.fi/accessibility-review/",checkedAt:"2026-12-11T10:43:00Z"};
  override.amenities.accessible={available:true,source:otherProof};
  assert.deepEqual(get(await run(independentlyStamped,next,sources),zimmari).amenities.accessible,override.amenities.accessible);
  override.sources.visit=otherProof;
  assert.deepEqual(get(await run(independentlyStamped,next,sources),zimmari).visit,override.visit);

  for(const change of [
    (f,s)=>{s.address="Other address, 90450 Kempele";},
    (f,s)=>{s.location=[64,25];},
    (f)=>{f.municipalityCode="615";},
  ]) {
    const moved=structuredClone(input);
    const facility=moved.facilities.find(f=>f.id===zimmari.id);
    change(facility,facility.sections[0]);
    const replay=await run(moved,next,sources);
    assert.deepEqual(get(replay,zimmari),get(moved,zimmari));
    assert.equal(get(replay,puikkari).sources.hours.checkedAt,next.toISOString());
  }

  const replacement=structuredClone(output);
  replacement.facilities.find(f=>f.id===muhos.id).operator="Replacement operator";
  assert.deepEqual(get(await run(replacement,next,sources),muhos),get(replacement,muhos));
});

test("Puikkari renews admission only after independently verifying the exact tariff",()=>{
  const [item] = puikkariTickets;
  const section=admission=>({id:item.section,website:item.website,environment:item.environment,
    name:item.name,address:item.address,visit:{notes:[],links:[]},sources:{},amenities:{},pools:[],admission});
  const narrow={url:item.url,checkedAt:"2026-12-11T10:42:00.000Z",
    ...item.offers[0]};
  const updated=section([structuredClone(narrow)]);
  const checkedAt="2026-12-30T15:00:00.000Z";
  const page={item,url:item.url,sectionId:item.section};
  const html=readFileSync(new URL("./fixtures/puikkari-tariff-2026-12-30.html",import.meta.url),"utf8");
  assert.equal(puikkari.visitor(updated,{url:puikkari.url,checkedAt}).fields.admission,undefined);
  assert.throws(()=>applyFinnishTicketPage(page,updated,"<html></html>",checkedAt));
  assert.deepEqual(updated.admission,[narrow]);
  assert.equal(applyFinnishTicketPage(page,updated,html,checkedAt),true);
  assert.equal(updated.admission[0].prices.length,3);
  assert.equal(updated.admission[0].checkedAt,checkedAt);
  const independent=section([{...narrow,prices:["Independent"]}]);
  assert.equal(applyFinnishTicketPage(page,independent,html,checkedAt),false);
  assert.deepEqual(independent.admission[0].prices,["Independent"]);
});

test("Zimmari admission widening migrates only the exact previous offers",()=>{
  const section=admission=>({visit:{notes:[],links:[]},sources:{},amenities:{},pools:[],admission});
  const pdf={url:"https://kempele.fi/wp-content/uploads/2026/09/kuntatiedote_syyskuu26_web.pdf",
    checkedAt:"2026-12-12T03:54:00.000Z",title:"Kertamaksut (hinnasto 1.10.2026 alkaen)",
    prices:["Aikuiset 8,00 €","Alennusryhmät 5,00 €"],
    terms:["Lasten 5–16-vuotiaiden hinnat ennallaan 1.10.2026 hinnastossa; määrää ei julkaistu tiedotteessa."]};
  const adultOnly={url:"https://kempele.fi/virkistysuimala-zimmari/zimmarin-hinnasto/",
    checkedAt:"2026-12-12T08:15:00.000Z",title:"Uinnin kertaliput",scope:"Yleisöuinti",
    prices:["Aikuisten kertalippu 8,00 €"],
    terms:["Hinnasto voimassa 1.10.2026 alkaen.","Alle 5-vuotias maksavan aikuisen mukana ilmaiseksi."]};
  for (const prior of [pdf,adultOnly]) {
    const migrated=zimmari.visitor(section([prior]),{url:zimmari.url,checkedAt:"2026-12-12T14:00:00.000Z"}).fields.admission;
    assert.equal(migrated[0].prices.length,5);
    assert.match(migrated[0].prices[1],/3,30/u);
  }
  const mutated={...pdf,prices:["Aikuiset 8,00 €"]};
  assert.equal(zimmari.visitor(section([mutated]),{url:zimmari.url,checkedAt:"2026-12-12T14:00:00.000Z"}).fields.admission,undefined);
});
