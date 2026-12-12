import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { westernInteriorPools, westernPoolFingerprint } from "../scripts/ulvila-virkku-pool-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const [ulvila,virkku]=westernInteriorPools;
const at=new Date("2026-12-11T11:16:00Z");
const next=new Date("2026-12-11T11:46:00Z");
const notice='<aside role="alert"><div><h3>26. joulukuuta</h3><p>Uimahalli on avoinna klo 12–16.</p></div></aside>';
const detached=(html,selector,message)=>{
  const loc=load(html,{sourceCodeLocationInfo:true})(selector).get(0)?.sourceCodeLocation?.endTag;
  assert.ok(loc,selector);return html.slice(0,loc.endOffset)+message+html.slice(loc.endOffset);
};
test("Ulvila adds one unique registry slot and Virkku replaces only its legacy redirect",()=>{
  assert.equal(westernInteriorPools.length,2);
  for(const p of westernInteriorPools) {
    assert.equal(finnishPools.filter(entry=>entry.id===p.id).length,1);
    assert.throws(()=>p.parse("",{url:p.url,checkedAt:"2027-01-31T22:00:00Z"},p.id),/edition/u);
    assert.throws(()=>p.parse("",{url:p.url,checkedAt:at.toISOString()},p.id),/identity/u);
  }
  assert.equal(new URL(virkku.url).hostname,"kauhajoki.fi");
});

test("live 2-venue Finnish replay, redirect-safe tariff and holiday safeguards",{skip:process.env.SWIM_ULVILA_VIRKKU_LIVE!=="1"},async t=>{
  const sources=new Map();
  const grab=async (url,options={})=>{
    const reply=await fetch(url,{...options,signal:AbortSignal.timeout(16000)});
    assert.equal(reply.status,200,url);
    assert.equal(reply.url,url);
    const type=reply.headers.get("content-type");
    const body=type.includes("image/jpeg")?new Uint8Array(await reply.arrayBuffer()):await reply.text();
    sources.set(url,{type,body});
    return new Response(body,{headers:{"content-type":type}});
  };
  await Promise.all(westernInteriorPools.flatMap(pool=>[grab(pool.url),pool.extra({fetchImpl:grab})]));
  const data="https://voltura.se/swim/data/fi/";
  const pointer=await (await fetch(data+"current.v1.json")).json();
  const actual=await (await fetch(data+"releases/"+pointer.release+"/catalog.v1.json")).json();
  t.diagnostic("Immutable FI "+pointer.release+"; "+sources.size+" official HTML and JPEG assets");
  assert.equal(sources.size,13);
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async u=>rows.get(u)?.body,fetchImpl:async url=>{
    const found=rows.get(url);
    if(!found)return new Response("",{status:404});
    if(found.redirect)return new Response("",{status:302,headers:{location:found.redirect}});
    return new Response(found.body,{headers:{"content-type":found.type}});
  }});
  const baseline=await run(actual,at,new Map()), after=await run(actual,at,sources);
  assert.ok(isCatalogue(after));
  const facility=(c,p)=>c.facilities.find(f=>f.id===p.id);
  const section=(c,p)=>facility(c,p).sections[0];
  const changed=after.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id);
  assert.deepEqual(changed.sort(),[ulvila.id,virkku.id].sort());
  const u=section(after,ulvila), v=section(after,virkku);
  for(const [pool,record] of [[ulvila,u],[virkku,v]]) {
    for(const field of ["photos","website","pools","booking","location","address","closure","notices"]) {
      assert.deepEqual(record[field],section(baseline,pool)[field],pool.id+" "+field);
    }
    assert.equal(record.sources.hours.checkedAt,at.toISOString());
    assert.equal(record.hours[0].facilityOnly,true);
    assert.equal(record.hours[0].poolLength,undefined);
    assert.equal(record.amenities.accessible.available,true);
  }
  const span=(start,end)=>[{start,end}], phase=(s,date)=>s.hours.map(h=>hoursFor(s,h,date));
  for (const date of ["2026-12-16","2026-12-17"]) assert.deepEqual(phase(u,date),[span(720,1200),null]);
  for (const date of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"]) assert.deepEqual(phase(u,date),[[],[]]);
  assert.deepEqual(phase(u,"2027-01-05"),[span(360,1050),null]);
  assert.match(u.visit.notes.find(x=>x.startsWith("Kaupungin sivut")),/klo 12/u);
  assert.match(u.visit.notes.find(x=>x.startsWith("Isoon altaaseen")),/monitoimialtaaseen/);
  assert.match(u.admission[0].prices[0],/6,00/u);
  assert.match(u.admission[0].terms[1],/ei koske/u);
  assert.deepEqual(phase(v,"2026-12-16"),[[{start:420,end:510},{start:780,end:1170}],null]);
  assert.deepEqual(phase(v,"2026-12-17"),[[],[]]);
  assert.deepEqual(phase(v,"2026-12-18"),[[],[]]);
  for (const date of ["2026-12-23","2026-12-24","2026-12-25","2026-12-26","2026-12-31","2027-01-01","2027-01-06"]) assert.deepEqual(phase(v,date),[null,null]);
  assert.deepEqual(phase(v,"2027-01-11"),[span(780,1170),null]);
  assert.equal(u.hours[0].validTo,"2027-01-31");
  assert.equal(v.hours[0].validTo,"2027-01-31");
  assert.match(v.admission[0].prices[0],/5,00/u);
  assert.match(v.admission[0].prices[2],/Alle 16-vuotiaat maksutta/u);
  assert.match(v.visit.notes.find(x=>x.startsWith("Kaupungin allaskuvaus")),/Terapia-allas.+henkilönostin/u);
  assert.equal(v.amenities.divingTower,undefined);
  assert.deepEqual(plannedSwimWindows(v,v.hours[0],at,{date:"2026-12-16",minute:450,duration:20}),[]);
  assert.deepEqual(plannedSwimWindows(u,u.hours[0],at,{date:"2027-01-05",minute:750,duration:20}),[]);

  const priceAssets=[...sources.keys()].filter(x=>x.endsWith(".jpg"));
  assert.equal(priceAssets.length,5);
  for(const url of priceAssets){
    const original=sources.get(url);
    const bytes=Uint8Array.from(original.body);
    bytes[bytes.length>>1]^=1;
    const mutations=[{...original,body:bytes},{...original,redirect:url+"?superseded=1"}];
    for(const replacement of mutations){
      const changedSources=new Map(sources).set(url,replacement);
      const refreshed=await run(after,next,changedSources);
      assert.deepEqual(section(refreshed,ulvila),u);
      assert.equal(section(refreshed,virkku).sources.hours.checkedAt,next.toISOString());
    }
  }
  const lost=new Map(sources);
  lost.delete(v.sources.hoursSupplement.url);
  assert.deepEqual(section(await run(after,next,lost),virkku),v);
  for(const [p,selector] of [[ulvila,"article.content"],[virkku,"main.site-main"]]){
    const html=sources.get(p.url).body;
    const before=westernPoolFingerprint(p.url,html);
    for(const where of [selector,selector==="article.content"?".row:has(> article.content)":".row.justify-content-center:has(> main.site-main)"]) {
      assert.notEqual(westernPoolFingerprint(p.url,detached(html,where,notice)),before);
      assert.equal(westernPoolFingerprint(p.url,detached(html,where,`<div hidden>${notice}</div>`)),before);
    }
    const modified=new Map(sources).set(p.url,{...sources.get(p.url),body:detached(html,selector,notice)});
    assert.deepEqual(section(await run(after,next,modified),p),section(after,p));
  }

  const previous=structuredClone(after), closed=section(previous,virkku);
  closed.sources.hours.checkedAt="2026-12-11T11:30:00Z";
  for(const row of closed.exceptions.filter(x=>x.from==="2026-12-26")) {delete row.unconfirmed; row.intervals=[];}
  const recorded=await run(previous,next,sources);
  assert.deepEqual(section(recorded,virkku),closed);
  assert.equal(section(recorded,ulvila).sources.hours.checkedAt,next.toISOString());

  for(const p of westernInteriorPools) {
    const moved=structuredClone(after), m=section(moved,p);
    m.location=[62,24];
    assert.deepEqual(section(await run(moved,next,sources),p),m);
    const mapped=structuredClone(after), original=section(mapped,p);
    Object.assign(original.pools[0],{length:12,swimLength:12});
    original.visit.notes.push("Independent rules note.");
    const retained=section(await run(mapped,next,sources),p);
    assert.deepEqual(retained.photos,original.photos);
    assert.deepEqual(retained.pools,original.pools);
    assert.equal(retained.amenities.accessible,undefined);
    assert.ok(retained.visit.notes.includes("Independent rules note."));
    assert.ok(!retained.visit.notes.some(x=>x.includes("allasnostimella")||x.includes("henkilönostin")));
    assert.equal(retained.sources.hours.checkedAt,next.toISOString());
  }
});
