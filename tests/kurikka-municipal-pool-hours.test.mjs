import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { kurikkaPools, kurikkaVisibleProof } from "../scripts/kurikka-municipal-pool-hours.mjs";
import { finnishPools } from "../scripts/finnish-pool-hours-registry.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const [molskis,polskis]=kurikkaPools;
const at=new Date("2026-12-11T11:24:00Z");
const next=new Date("2026-12-11T11:54:00Z");
const alert='<aside role="alert"><div><h3>24. joulukuuta</h3><p>Uimahalli on avoinna klo 12–16.</p></div></aside>';
const detached=(html,message)=>{
  const loc=load(html,{sourceCodeLocationInfo:true})("main").get(0)?.sourceCodeLocation?.endTag;
  assert.ok(loc);
  return html.slice(0,loc.endOffset)+message+html.slice(loc.endOffset);
};
test("Kurikka binds both migrated municipal canonicals and only adds two collector entries",()=>{
  assert.equal(kurikkaPools.length,2);
  for(const p of kurikkaPools){
    assert.equal(finnishPools.filter(entry=>entry.id===p.id).length,1);
    assert.throws(()=>p.parse("",{url:p.url,checkedAt:"2027-02-01T08:00:00Z"},p.id),/edition/u);
    assert.throws(()=>p.parse("",{url:p.url,checkedAt:at.toISOString()},p.id),/identity/u);
  }
  assert.throws(()=>kurikkaVisibleProof(polskis.url,'<link rel="canonical" href="https://kurikka.fi/"><main><h1>Polskis</h1></main>'),/identity/u);
});

test("Kurikka live 2-venue immutable replay, exact dated water, no guessed arrivals, unchanged photos",{skip:process.env.SWIM_KURIKKA_LIVE!=="1"},async t=>{
  const sources=new Map();
  const grab=async (url,options={})=>{
    const r=await fetch(url,{...options,signal:AbortSignal.timeout(16000)});
    assert.equal(r.status,200,url); assert.equal(r.url,url);
    const html=await r.text();
    sources.set(url,html);
    return new Response(html,{headers:{"content-type":"text/html"}});
  };
  await Promise.all(kurikkaPools.flatMap(pool=>[grab(pool.url),pool.extra?.({fetchImpl:grab})]));
  const prefix="https://voltura.se/swim/data/fi/";
  const pointer=await (await fetch(prefix+"current.v1.json")).json();
  const actual=await (await fetch(prefix+"releases/"+pointer.release+"/catalog.v1.json")).json();
  t.diagnostic("Immutable FI "+pointer.release+"; "+sources.size+" official raw pages");
  assert.equal(sources.size,4);
  const run=(snapshot,now,rows)=>refreshNordicCatalogue(snapshot,{now,report(){},download:async u=>rows.get(u),fetchImpl:async url=>{
    const html=rows.get(url);
    return html===undefined?new Response("",{status:404}):new Response(html,{headers:{"content-type":"text/html"}});
  }});
  const baseline=await run(actual,at,new Map()), after=await run(actual,at,sources);
  assert.ok(isCatalogue(after));
  const facility=(c,p)=>c.facilities.find(f=>f.id===p.id);
  const section=(c,p)=>facility(c,p).sections[0];
  const changed=after.facilities.filter((f,i)=>JSON.stringify(f)!==JSON.stringify(baseline.facilities[i])).map(f=>f.id);
  assert.deepEqual(changed.sort(),[molskis.id,polskis.id].sort());
  const m=section(after,molskis), p=section(after,polskis);
  for(const [pool,record] of [[molskis,m],[polskis,p]]) {
    for(const k of ["photos","website","pools","booking","location","address","closure","notices"]) assert.deepEqual(record[k],section(baseline,pool)[k],k);
    assert.equal(record.sources.hours.checkedAt,at.toISOString());
    assert.equal(record.hours[0].facilityOnly,true);
    assert.equal(record.hours[0].poolLength,undefined);
    assert.equal(record.amenities.accessible,undefined);
  }

  const span=(start,end)=>[{start,end}], phase=(s,date)=>s.hours.map(h=>hoursFor(s,h,date));
  assert.deepEqual(phase(m,"2026-12-17"),[[{start:420,end:510},{start:720,end:1230}],null]);
  assert.deepEqual(phase(m,"2026-12-23"),[span(720,1050),null]);
  assert.deepEqual(phase(m,"2026-12-29"),[span(420,1230),null]);
  assert.deepEqual(phase(m,"2026-12-30"),[span(600,1230),null]);
  assert.deepEqual(phase(m,"2026-12-31"),[span(420,1050),null]);
  assert.deepEqual(phase(m,"2027-01-05"),[span(420,1050),null]);
  for (const date of ["2026-12-24","2026-12-25","2026-12-26","2027-01-01","2027-01-06"]) assert.deepEqual(phase(m,date),[[],[]]);
  assert.deepEqual(phase(p,"2026-12-16"),[span(840,1230),null]);
  assert.deepEqual(phase(p,"2026-12-19"),[span(600,930),null]);
  assert.deepEqual(phase(p,"2026-12-20"),[null,null]);
  assert.deepEqual(phase(p,"2026-12-23"),[span(840,1080),null]);
  for (const date of ["2026-12-24","2026-12-25","2026-12-26"]) assert.deepEqual(phase(p,date),[[],[]]);
  for (const date of ["2026-12-27","2026-12-31","2027-01-06"]) assert.deepEqual(phase(p,date),[null,null]);
  assert.match(p.visit.notes.find(x=>x.startsWith("Kaupungin mitat")),/16,67 × 8 m.+5,5 × 2,6 m/u);
  assert.match(m.admission[0].prices[0],/5,00/u);
  assert.match(load(sources.get(molskis.url))("main").text(),/Koskee vain arkipäiviä/u);
  assert.deepEqual(m.admission[0].prices,[
    "Aikuisten kertalippu 5,00 €",
    "Aikuisten kertalippu arkisin ennen klo 14, 4,50 €",
    "Alennettu kertalippu 3,00 €; arkisin ennen klo 14, 2,50 €",
  ]);
  assert.match(m.admission[0].terms[0],/vain arkipäiviä, eivät viikonloppuja/u);
  assert.match(p.admission[0].prices[0],/4,00/u);
  assert.match(p.admission[0].terms[0],/7-vuotiaat ja sitä nuoremmat/u);
  for(const record of [m,p])assert.deepEqual(plannedSwimWindows(record,record.hours[0],at,{date:"2026-12-23",minute:920,duration:20}),[]);

  for(const [pool,url] of [[polskis,polskis.url],[molskis,molskis.url],[molskis,m.sources.hoursSupplement.url]]){
    const original=sources.get(url);
    const hidden=detached(original,`<div aria-hidden="true">${alert}</div>`);
    const adjacent=detached(original,alert), nested=original.replace("</main>",alert+"</main>");
    assert.equal(kurikkaVisibleProof(url,original),kurikkaVisibleProof(url,hidden));
    for(const conflict of [adjacent,nested]){
      assert.notEqual(kurikkaVisibleProof(url,original),kurikkaVisibleProof(url,conflict));
      const replay=await run(after,next,new Map(sources).set(url,conflict));
      assert.deepEqual(section(replay,pool),section(after,pool));
      assert.equal(section(replay,pool===molskis?polskis:molskis).sources.hours.checkedAt,next.toISOString());
    }
  }
  const old=structuredClone(after), independent=section(old,molskis);
  independent.sources.hours.checkedAt="2026-12-11T11:42:00Z";
  for(const row of independent.exceptions.filter(x=>x.from==="2026-12-27")) {delete row.unconfirmed; row.intervals=[];}
  const stored=await run(old,next,sources);
  assert.deepEqual(section(stored,molskis),independent);
  assert.equal(section(stored,polskis).sources.hours.checkedAt,next.toISOString());
  const alternate=structuredClone(after), independentPolskis=section(alternate,polskis);
  independentPolskis.sources.hours.checkedAt="2026-12-11T11:42:00Z";
  for(const row of independentPolskis.exceptions.filter(x=>x.from==="2026-12-23")) {delete row.unconfirmed; row.intervals=[];}
  const storedPolskis=await run(alternate,next,sources);
  assert.deepEqual(section(storedPolskis,polskis),independentPolskis);
  assert.equal(section(storedPolskis,molskis).sources.hours.checkedAt,next.toISOString());
  const missing=new Map(sources); missing.delete(m.sources.hoursSupplement.url);
  assert.deepEqual(section(await run(after,next,missing),molskis),m);

  for (const pool of kurikkaPools){
    const moved=structuredClone(after); const bad=section(moved,pool);
    Object.assign(bad,{location:[62,20],address:"An unrelated facility"});
    assert.deepEqual(section(await run(moved,next,sources),pool),bad);
    const mapped=structuredClone(after), original=section(mapped,pool);
    original.pools[0].length=12; original.pools[0].swimLength=12;
    original.visit.notes.push("Independent rules note.");
    const retained=section(await run(mapped,next,sources),pool);
    assert.ok(retained.visit.notes.includes("Independent rules note."));
    assert.ok(!retained.visit.notes.some(x=>x.startsWith("Kaupungin mitat")||x.startsWith("Molskiksessa on 25")));
    assert.equal(retained.sources.hours.checkedAt,next.toISOString());
    for(const key of ["photos","pools"])assert.deepEqual(retained[key],original[key]);
  }
});
