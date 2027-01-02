import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyThreeTower147,threeTower147} from "../scripts/norwegian-three-tower147.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {applyNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
const at="2027-01-02T12:00:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];applyNordicPoolReview("no",v,s,entry,at);return {v,s,entry};}
for(const r of threeTower147){
 test(r.sectionId+" exact whole wet perimeter and independent installed pool scope",()=>{
 const {v,s,entry}=draft(r),before=structuredClone(s);
 assert.equal(applyThreeTower147("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.divingTower,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.ok(r.guidance.length<=500);assert.ok(r.gallery.length>=(r.sectionId==="no-agotnes"?1:2));
 before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(s,before);
 assert.equal(applyThreeTower147("no",v,s,entry,at),false);
 });
 test(r.sectionId+" reject independent evidence, wrong geometry, source, site and review dates",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].length=12.5,at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>{s.sources.poolMeasurements={url:"https://example.org/",checkedAt:at};},at],[(v,s)=>{s.amenities.divingTower={available:true,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.divingTower={available:null,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyThreeTower147("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 });
}
test("whole static review applies all seven exact sites only",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of threeTower147){const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.divingTower.available,false,r.sectionId);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.deepEqual(s.pools,draft(r).s.pools);}
});
