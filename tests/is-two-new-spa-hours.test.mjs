import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {icelandPools} from "../scripts/iceland-pool-hours-registry.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/is/catalog.v1.json",import.meta.url),"utf8"));
const ids=["is-fosshotel-reykholt-spa","is-silfra-spa"],now="2026-12-31T12:25:45Z";
test("Two public day-spa timetable routes own only the exact seeded schedules",()=>{
 for(const id of ids){
  const f=seed.facilities.find(f=>f.id===id),s=f.sections[0],p=icelandPools.find(p=>p.id===id),source={url:p.url,checkedAt:now};
  assert.ok(p.destination(f,s));assert.ok(p.owns(s,source));const wrong=structuredClone(s);wrong.address="Wrong site";assert.equal(p.destination(f,wrong),false);
  for(const change of [s=>{s.sources.hours.checkedAt="2027-01-01T00:00:00Z";},s=>{s.sources.hours.url="https://example.org/other";},s=>{s.closure={ongoing:true};},s=>{s.hours[0].week[0][0].end=2000;}]){
   const other=structuredClone(s);change(other);assert.equal(p.owns(other,source),false);
  }
  assert.throws(()=>p.parse("<main>Opening hours Everyday from 10am-9pm</main>",source,id),/changed|Missing or ambiguous/);
  assert.throws(()=>p.parse("<main>fake</main>",{...source,checkedAt:"2027-02-01T00:00:00Z"},id),/edition/);
 }
});
test("Live exact spa pages return only facility hours with unconfirmed holiday/entry scopes",{skip:process.env.IS_NEW_SPA_HOURS_LIVE!=="1"},async()=>{
 for(const id of ids){
  const f=seed.facilities.find(f=>f.id===id),s=f.sections[0],p=icelandPools.find(p=>p.id===id),source={url:p.url,checkedAt:now};
  const result=p.parse(await fetchNordicSource(p.url),source,id);
  assert.deepEqual(result.hours[0].week,s.hours[0].week);assert.equal(result.hours[0].facilityOnly,true);
  assert.equal(result.hours[0].validTo,"2027-01-31");assert.ok(result.hours[1].week.every(x=>x===null));
  assert.ok(result.exceptions.length===4&&result.exceptions.every(x=>x.unconfirmed===true&&x.intervals===undefined));
  const replay={...s,...result,sources:{...s.sources,hours:source}};assert.equal(p.owns(replay,source),true);
 }
});
