import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyHatlestrandPhoto150,hatlestrandPhoto150 as r} from "../scripts/norwegian-hatlestrand-photo150.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];return {v,s,entry};}
test("Hatlestrand official November reopening photo documents handrails and fixed tower scope",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyHatlestrandPhoto150("no",v,s,entry,at),true);
 for(const key of ["accessible","divingTower"]){assert.deepEqual(s.amenities[key],{available:key==="accessible",source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[key]});before.amenities[key]=s.amenities[key];}
 assert.deepEqual(s,before);assert.equal(applyHatlestrandPhoto150("no",v,s,entry,at),false);
});
test("Hatlestrand preserves independent contrary facts and rejects changed identity or footprint",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>{s.sources.poolMeasurements={url:"https://example.org/",checkedAt:at};},at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyHatlestrandPhoto150("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft();s.amenities.divingTower={available:true,source:{url:r.website,checkedAt:at}};applyHatlestrandPhoto150("no",v,s,entry,at);assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.accessible.available,true);
});
test("whole static review applies both scoped Hatlestrand facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.divingTower.available,false);
});
