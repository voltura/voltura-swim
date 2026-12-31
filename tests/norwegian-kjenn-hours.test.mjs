import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {kjennPool,parseKjennPool} from "../scripts/norwegian-kjenn-hours.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor,generallyBookable} from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id===kjennPool.id);
const time=new Date("2026-12-31T00:32:00Z");
const url=kjennPool.url(kjennPool.id);
const source={url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/kjenn-hours-2026-12-31.html",import.meta.url),"utf8");

test("Kjenn publishes five named booking programmes, retaining adult-only holiday sessions and unknown dates",async()=>{
  const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
  const run=(data,input,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},
    download:async()=>{throw Error("fixture only");},fetchImpl:async address=>{
      if(address!==url)throw Error("unrelated");
      return Object.defineProperty(new Response(input,{headers:{"content-type":"text/html"}}),"url",{value:address});
    }});
  const result=await run(snapshot,html,time);
  const section=result.facilities[0].sections[0], [family,puljes,adults,morning,seniors]=section.hours;
  assert.equal(section.sources.hours.url,url);
  assert.equal(section.reservationOnly,true);
  assert.equal(section.nonPublicAccess,"bookingRequired");
  assert.ok(kjennPool.matches(result.facilities[0],section));
  assert.equal(puljes.label,"Foreldre og barn/ungdom – torsdagspuljer");
  assert.deepEqual(hoursFor(section,puljes,"2027-01-07","no").map(x=>[x.start,x.end]),[[990,1080],[1080,1170]]);
  assert.ok(adults.week[1].every(generallyBookable));
  assert.deepEqual(hoursFor(section,adults,"2026-12-29","no").map(x=>[x.start,x.end]),[[960,1260]]);
  assert.deepEqual(hoursFor(section,adults,"2026-12-30","no").map(x=>[x.start,x.end]),[[990,1260]]);
  assert.deepEqual(hoursFor(section,seniors,"2026-12-30","no"),[]);
  assert.deepEqual(hoursFor(section,family,"2026-12-26","no"),[]);
  assert.equal(hoursFor(section,morning,"2027-01-01","no"),null);
  assert.equal(hoursFor(section,puljes,"2026-12-31","no"),null);
  assert.deepEqual(hoursFor(section,family,"2027-01-02","no").map(x=>[x.start,x.end]),[[660,840]]);
  assert.deepEqual(hoursFor(section,morning,"2027-01-08","no").map(x=>[x.start,x.end]),[[360,480]]);
  const failed=await run(result,html.replace("16.30 - 18.00","16.30 - 19.00"),new Date("2026-12-31T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].hours,section.hours);
  assert.deepEqual(failed.facilities[0].sections[0].exceptions,section.exceptions);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,section.sources.hours);
});
test("Kjenn refuses missing, changed, obscured or disconnected public programme evidence",()=>{
  for(const changed of [
    html.replace("2. januar","3. januar"),
    html.replace("booke tid","møte opp"),
    html.replace("Pulje 2: kl. 18.00 - 19.30","Pulje 2: kl. 18.00 - 20.30"),
    html.replace("aria-controls=\"faq_856d16d1-8d27-4b34-a942-fa352f69da74_svar_0\"","aria-controls=\"wrong\""),
    html.replace("<span>Torsdag</span>","<span hidden>Torsdag</span>"),
  ]) assert.throws(()=>parseKjennPool(changed,source,kjennPool.id));
  const later={...source,checkedAt:"2027-01-02T00:00:00Z"};
  const without=html.replace(/<div class="area-message__title">[\s\S]*?<\/div>\s*<div class="area-message__content">[\s\S]*?<\/div>/u,"");
  assert.throws(()=>parseKjennPool(without,source,kjennPool.id));
  assert.deepEqual(parseKjennPool(without,later,kjennPool.id).exceptions,parseKjennPool(html,source,kjennPool.id).exceptions);
});
