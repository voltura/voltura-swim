import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {vardoPool,parseVardoHours} from "../scripts/norwegian-vardo-hours.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {hoursFor} from "../src/availability.ts";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const current=seed.facilities.find(f=>f.id===vardoPool.id);
const time=new Date("2026-12-31T00:52:00Z");
const url=vardoPool.url(vardoPool.id),source={url,checkedAt:time.toISOString()};
const html=readFileSync(new URL("./fixtures/vardo-municipality-hours-2026-12-31.html",import.meta.url),"utf8");
test("Vardø's newer municipal table establishes morning and restricted programmes without inventing public cutoff or holidays",async()=>{
  const snapshot={...seed,facilities:[structuredClone(current)],cardThumbnails:undefined};
  const run=(data,input,now)=>refreshNordicCatalogue(data,{now,reviewedSeed:snapshot,report:()=>{},download:async()=>{throw Error("fixture only");},fetchImpl:async address=>{
    if(address!==url)throw Error("unrelated");
    return Object.defineProperty(new Response(input,{headers:{"content-type":"text/html"}}),"url",{value:address});
  }});
  const result=await run(snapshot,html,time),s=result.facilities[0].sections[0],[morning,health,pension,pub,entry]=s.hours;
  assert.equal(s.sources.hours.url,url);assert.ok(vardoPool.matches(result.facilities[0],s));
  assert.equal(hoursFor(s,morning,"2026-12-31","no"),null);
  assert.deepEqual(hoursFor(s,morning,"2027-01-05","no").map(x=>[x.start,x.end]),[[390,510]]);
  assert.deepEqual(hoursFor(s,health,"2027-01-06","no").map(x=>[x.start,x.end,x.restricted]),[[570,660,true]]);
  assert.deepEqual(hoursFor(s,pension,"2027-01-08","no").map(x=>[x.start,x.end,x.restricted]),[[570,660,true]]);
  assert.equal(hoursFor(s,pub,"2027-01-04","no"),null);
  assert.match(pub.notes[0],/19:30/);
  assert.equal(hoursFor(s,entry,"2027-01-05","no"),null);
  assert.equal(hoursFor(s,morning,"2027-01-09","no"),null);
  const failed=await run(result,html.replace("09:30","09:00"),new Date("2026-12-31T12:00:00Z"));
  assert.deepEqual(failed.facilities[0].sections[0].hours,s.hours);
  assert.deepEqual(failed.facilities[0].sections[0].sources.hours,s.sources.hours);
});
test("Vardø rejects wrong venue, hidden rows, revised pool timetable and stale edition",()=>{
  assert.throws(()=>parseVardoHours(html.replace("h-Svommehallen","wrong"),source,vardoPool.id));
  assert.throws(()=>parseVardoHours(html.replace("<td>Mandag</td>","<td hidden>Mandag</td>"),source,vardoPool.id));
  assert.throws(()=>parseVardoHours(html.replace("20:00","19:30"),source,vardoPool.id));
  assert.throws(()=>parseVardoHours(html,{...source,checkedAt:"2027-02-01T00:00:00Z"},vardoPool.id),/edition/u);
});
