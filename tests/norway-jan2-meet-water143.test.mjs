import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyMeetWater143,meetWater143} from "../scripts/norwegian-meet-water143.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T10:00:00Z";
const get=r=>seed.facilities.find(f=>f.id===r.sectionId);
function draft(r){
 const f=get(r),v=structuredClone(f),s=v.sections[0],source={url:r.url,checkedAt:r.geometrySince};
 s.pools=[{name:"Hovedbasseng",kind:"lap",length:25,lanes:6,lanesSource:source}];s.sources.poolMeasurements=source;
 return {v,s,entry:{facility:f,section:f.sections[0]}};
}
for(const r of meetWater143){
 test(r.sectionId+" repeated dated approximate temperature, exact prior geometry preserved",()=>{
  const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyMeetWater143("no",v,s,entry,at),true);
  assert.equal(s.pools[0].temperatureApproximate,27);assert.deepEqual(s.pools[0].temperatureSource,{url:r.url,checkedAt:r.checkedAt});
  assert.ok(s.visit.notes.includes(r.note));assert.ok(s.visit.links.some(x=>x.url===r.previous.url));
  before.pools[0].temperatureApproximate=27;before.pools[0].temperatureSource=s.pools[0].temperatureSource;before.visit=s.visit;assert.deepEqual(s,before);
  assert.equal(applyMeetWater143("no",v,s,entry,at),false);
  assert.equal(applyMeetWater143("no",v,s,entry,"2027-04-01T10:00:00Z"),true);assert.equal(s.pools[0].temperatureSource,undefined);assert.equal(s.pools[0].temperatureApproximate,undefined);
 });
 test(r.sectionId+" refuses wrong site, early source, independent water or measurements",()=>{
  for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.sources.poolMeasurements={url:"https://other.example/",checkedAt:at},at],[(v,s)=>{s.pools[0].temperature=[28,28];s.pools[0].temperatureSource={url:r.website,checkedAt:at};},at],[(v,s)=>s.pools.push({name:"Other basin",kind:"leisure"}),at],[()=>{},"2027-01-02T06:00:00Z"]]){
   const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyMeetWater143("no",v,s,entry,time),false);assert.deepEqual(s,before);
  }
  const {v,s,entry}=draft(r);assert.equal(applyMeetWater143("no",v,s,entry,at),true);s.pools[0].temperatureSource={url:r.website,checkedAt:at};const before=structuredClone(s);assert.equal(applyMeetWater143("no",v,s,entry,"2027-04-01T10:00:00Z"),false);assert.deepEqual(s,before);
 });
}
test("whole static review applies three exact current lap-basin observations",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of meetWater143){const s=actual.facilities.find(f=>f.id===r.sectionId).sections[0];assert.equal(s.pools[0].temperatureApproximate,27);assert.deepEqual(s.pools[0].temperatureSource,{url:r.url,checkedAt:r.checkedAt});assert.equal(s.pools[0].lanes,6);assert.ok(s.visit.links.some(x=>x.url===r.previous.url));}
});
