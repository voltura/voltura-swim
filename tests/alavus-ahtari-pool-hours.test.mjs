import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import { southInlandVisibleProof, southInlandPools } from "../scripts/alavus-ahtari-pool-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const [alavus,loiske]=southInlandPools;
const at=new Date("2026-12-11T11:10:00Z");
const next=new Date("2026-12-11T11:20:00Z");
const alert='<aside role="alert"><div><h3>26. joulukuuta</h3><p>Uimahalli on suljettu toistaiseksi.</p></div></aside>';
const detached=(html,selector,message)=>{
  const x=load(html,{sourceCodeLocationInfo:true})(selector).get(0);
  assert.ok(x?.sourceCodeLocation?.endTag,selector);
  const position=x.sourceCodeLocation.endTag.endOffset;
  return html.slice(0,position)+message+html.slice(position);
};
const shell=(body,canonical=alavus.url)=>`<html><head><link rel="canonical" href="${canonical}"></head><body><main>${body}</main></body></html>`;
test("two disjoint exact registry IDs, canonical identities, adjacent visible vs hidden notices",()=>{
  assert.equal(southInlandPools.length,2);
  for(const entry of southInlandPools) {
    assert.equal(finnishPools.filter(x=>x.id===entry.id).length,1);
    assert.throws(()=>entry.parse("",{url:entry.url,checkedAt:"2027-01-31T22:00:00Z"},entry.id),/edition/u);
  }
  const proof=html=>southInlandVisibleProof(alavus.url,html);
  const normal=shell("<p>Uimahalli</p>");
  assert.notEqual(proof(normal),proof(detached(normal,"main",alert)));
  assert.equal(proof(normal),proof(detached(normal,"main",`<div aria-hidden="true">${alert}</div>`)));
  assert.throws(()=>proof(shell("wrong",loiske.url)),/identity/u);
});

test("Alavus and Ähtäri actual immutable replay, own proofs, remaps and unchanged visitor photos",{skip:process.env.SWIM_ALAVUS_AHTARI_LIVE!=="1"},async t=>{
  const sources=new Map();
  await Promise.all([alavus.url,alavus.extraUrl,loiske.url].map(async url=>{
    const response=await fetch(url,{signal:AbortSignal.timeout(16000)});
    assert.equal(response.status,200,url);
    sources.set(url,await response.text());
  }));
  const base="https://voltura.se/swim/data/fi/";
  const pointer=await (await fetch(base+"current.v1.json")).json();
  const input=await (await fetch(base+"releases/"+pointer.release+"/catalog.v1.json")).json();
  t.diagnostic("Immutable FI "+pointer.release+"; "+sources.size+" official raw pages");
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async u=>rows.get(u),fetchImpl:async url=>{
    const html=rows.get(url);
    return html===undefined?new Response("",{status:404}):new Response(html,{headers:{"content-type":"text/html"}});
  }});
  const baseline=await run(input,at,new Map());
  const output=await run(input,at,sources);
  assert.ok(isCatalogue(output));
  const f=(c,e)=>c.facilities.find(x=>x.id===e.id);
  const section=(c,e)=>f(c,e).sections[0];
  const changed=output.facilities.filter((x,i)=>JSON.stringify(x)!==JSON.stringify(baseline.facilities[i])).map(x=>x.id);
  assert.deepEqual(changed.sort(),[alavus.id,loiske.id].sort());
  for(const e of southInlandPools){
    const original=section(baseline,e), updated=section(output,e);
    for(const k of ["pools","booking","photos","address","location","notices","closure","website"]) assert.deepEqual(updated[k],original[k],k);
    assert.deepEqual(updated.sources.facts,original.sources.facts);
    assert.deepEqual(updated.sources.poolMeasurements,original.sources.poolMeasurements);
    assert.equal(updated.sources.hours.checkedAt,at.toISOString());
    assert.equal(updated.hours[0].facilityOnly,true);
    assert.equal(updated.hours[0].poolLength,undefined);
    assert.equal(updated.amenities.sauna.available,true);
    assert.equal(updated.amenities.accessible.available,true);
  }
  const a=section(output,alavus), l=section(output,loiske);
  const phases=(s,day)=>s.hours.map(h=>hoursFor(s,h,day));
  const span=(start,end)=>[{start,end}];
  assert.deepEqual(phases(a,"2026-12-16"),[span(480,1200),null]);
  assert.deepEqual(phases(a,"2026-12-23"),[span(480,930),null]);
  assert.deepEqual(phases(a,"2026-12-31"),[span(360,930),null]);
  assert.deepEqual(phases(a,"2027-01-05"),[span(480,930),null]);
  for(const day of ["2026-12-24","2026-12-25","2026-12-26","2027-01-01","2027-01-06"]) assert.deepEqual(phases(a,day),[[],[]]);
  assert.match(a.admission[0].prices[0],/7,40/u);
  assert.match(a.admission[0].terms[1],/ei kertalippua/u);
  assert.match(a.visit.notes.find(x=>x.includes("Nostimella")),/vesijumppakaareen/);
  assert.deepEqual(phases(l,"2026-12-16"),[[{start:420,end:570},{start:900,end:1170}],null]);
  assert.deepEqual(phases(l,"2026-12-18"),[[{start:420,end:570},{start:840,end:1170}],null]);
  assert.deepEqual(phases(l,"2026-12-21"),[[],[]]);
  assert.deepEqual(phases(l,"2026-12-26"),[span(840,1050),null]);
  assert.deepEqual(phases(l,"2026-12-28"),[span(840,1170),null]);
  assert.deepEqual(phases(l,"2026-12-30"),[span(420,1170),null]);
  assert.deepEqual(phases(l,"2026-12-31"),[[],[]]);
  assert.deepEqual(phases(l,"2027-01-03"),[span(720,1050),null]);
  assert.deepEqual(phases(l,"2027-01-06"),[[],[]]);
  assert.deepEqual(phases(l,"2027-02-01"),[null,null]);
  assert.match(l.visit.notes.find(x=>x.includes("Aamu-uinti")),/keskiviikkoisin ja perjantaisin.*MobilePay/u);
  assert.match(l.admission[0].prices[0],/7,00/u);
  assert.match(l.admission[0].prices[1],/11,00.*8–10, 26–34 ja 42/u);
  assert.deepEqual(plannedSwimWindows(l,l.hours[0],at,{date:"2026-12-30",minute:480,duration:30}),[]);
  assert.deepEqual(plannedSwimWindows(a,a.hours[0],at,{date:"2026-12-23",minute:600,duration:30}),[]);

  const support=alavus.extraUrl;
  for(const [entry,url,selector] of [[alavus,alavus.url,"main"],[alavus,support,"main"],[loiske,loiske.url,"#content60"]]){
    const html=sources.get(url);
    const bad=detached(html,selector,alert);
    assert.notEqual(bad,html);
    assert.notEqual(southInlandVisibleProof(url,bad),southInlandVisibleProof(url,html));
    const hidden=detached(html,selector,`<div hidden>${alert}</div>`);
    assert.equal(southInlandVisibleProof(url,hidden),southInlandVisibleProof(url,html));
    const modified=new Map(sources).set(url,bad);
    const replay=await run(output,next,modified);
    assert.deepEqual(section(replay,entry),section(output,entry));
    assert.equal(section(replay,entry===alavus?loiske:alavus).sources.hours.checkedAt,next.toISOString());
  }
  const missing=new Map(sources); missing.delete(support);
  assert.deepEqual(section(await run(output,next,missing),alavus),a);
  const manual=structuredClone(output);
  const manuallyClosed=section(manual,loiske);
  manuallyClosed.sources.hours.checkedAt="2026-12-11T11:15:00Z";
  for(const row of manuallyClosed.exceptions.filter(x=>x.from==="2026-12-26")) {
    delete row.unconfirmed; row.intervals=[];
  }
  assert.deepEqual(section(await run(manual,next,sources),loiske),manuallyClosed);

  for(const corrected of southInlandPools) {
    const remapped=structuredClone(output), stored=section(remapped,corrected);
    Object.assign(stored.pools[0],{length:12,swimLength:12});
    stored.visit.notes.push("Independent rules note.");
    const later=section(await run(remapped,next,sources),corrected);
    assert.deepEqual(later.photos,stored.photos);
    assert.deepEqual(later.pools,stored.pools);
    assert.ok(later.visit.notes.includes("Independent rules note."));
    assert.ok(later.visit.notes.some(x=>x.includes("viimeistä sisäänpääsyaikaa")));
    assert.ok(!later.visit.notes.some(x=>x.startsWith("25 m")));
    assert.equal(later.amenities.accessible,undefined);
    assert.deepEqual(later.admission[0].prices,stored.admission[0].prices);
    assert.equal(later.sources.hours.checkedAt,next.toISOString());
    const moved=structuredClone(input), wrong=section(moved,corrected);
    wrong.location=[62,24];
    assert.deepEqual(section(await run(moved,next,sources),corrected),wrong);
  }
});
