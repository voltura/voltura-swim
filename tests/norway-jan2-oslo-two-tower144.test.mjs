import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyOsloTwoTower144,osloTwoTower144} from "../scripts/norwegian-oslo-two-tower144.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T10:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f);return {v,s:v.sections[0],entry:{facility:f,section:f.sections[0]}};}
for(const r of osloTwoTower144){
 test(r.sectionId+" exact completed/current wet scope preserves all established facts",()=>{
  const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyOsloTwoTower144("no",v,s,entry,at),true);
  assert.deepEqual(s.amenities.divingTower,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
  assert.ok(s.visit.links.some(x=>x.url===r.url));assert.ok(s.visit.links.some(x=>x.url===r.completed.url));before.amenities.divingTower=s.amenities.divingTower;before.visit=s.visit;assert.deepEqual(s,before);
  assert.equal(applyOsloTwoTower144("no",v,s,entry,at),false);
 });
 test(r.sectionId+" exact guard rejects wrong venue, shifted pin, different pools, prior independent evidence and dates",()=>{
  for(const [mut,time] of [[(v,s)=>s.location=[0,0],at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.pools.push({kind:"leisure",name:"Other basin"}),at],[(v,s)=>s.amenities.divingTower={available:true,source:{url:r.website,checkedAt:at}},at],[()=>{},"2027-01-02T06:25:00Z"],[()=>{},"2027-07-01T10:00:00Z"]]){
   const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyOsloTwoTower144("no",v,s,entry,time),false);assert.deepEqual(s,before);
  }
 });
}
test("whole static collector applies only two exact scope records",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of osloTwoTower144){const s=actual.facilities.find(f=>f.id===r.sectionId).sections[0],origin=draft(r).s;
  assert.equal(s.amenities.divingTower.available,false);
  // Earlier independently observed current sources may add receipt-only pool metadata; the native known nominal values and geometry stay exact.
  assert.deepEqual(s.pools.map(({name,length,temperature,kind})=>({name,length,temperature,kind})),origin.pools.map(({name,length,temperature,kind})=>({name,length,temperature,kind})));
  assert.deepEqual(s.amenities.sauna,origin.amenities.sauna);assert.deepEqual(s.amenities.accessible,origin.amenities.accessible);
 }
});
