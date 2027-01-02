import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyFjordlineTower146,fjordlineTower146 as r} from "../scripts/norwegian-fjordline-tower146.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T11:30:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("exact complete wet scope and club photographs establish no fixed elevated tower",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyFjordlineTower146("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.divingTower,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.match(r.guidance,/ikke regler, tillatelse eller sikkerhet/);assert.ok(r.guidance.length<=500);assert.equal(r.gallery.length,4);
 before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(s,before);
 assert.equal(applyFjordlineTower146("no",v,s,entry,at),false);
});
test("reject independent receipts, wrong named pool, source or destination, early/expired review",()=>{
 for(const [mutate,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].length=12.5,at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>s.sources.poolMeasurements.url=r.website,at],[(v,s)=>{s.amenities.divingTower={available:true,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.divingTower={available:null,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T07:35:45Z"],[()=>{},"2027-07-01T11:30:00Z"]]){
  const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyFjordlineTower146("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies the exact same scoped section only",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.deepEqual(s.pools,entry.section.pools);
});
