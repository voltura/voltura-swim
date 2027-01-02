import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyStovnerTower147,stovnerTower147 as r} from "../scripts/norwegian-stovner-tower147.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:00:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("exact actual owner photograph and independently completed named hall establish fixed elevated structure without heights",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyStovnerTower147("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.divingTower,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.match(r.guidance,/ikke høydene på plattformer og sviktbrett/);assert.ok(r.guidance.length<=500);
 before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(s,before);
 assert.equal(applyStovnerTower147("no",v,s,entry,at),false);
});
test("reject independent receipts, wrong named basin/source/location and early/expired review",()=>{
 for(const [mutate,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[1].length=12.5,at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>s.sources.poolMeasurements.url=r.architect.url,at],[(v,s)=>{s.amenities.divingTower={available:false,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.divingTower={available:null,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T07:57:30Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyStovnerTower147("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies the exact same scoped section only",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.deepEqual(s.pools,entry.section.pools);
});
