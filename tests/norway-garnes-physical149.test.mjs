import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyGarnesPhysical149,garnesPhysical149 as r} from "../scripts/norwegian-garnes-physical149.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];return {v,s,entry};}
test("Garnes exact completed ordinary basin answers only fixed tower and separate warm whirlpool",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyGarnesPhysical149("no",v,s,entry,at),true);
 for(const [field,guidance] of Object.entries(r.guidance)){
  assert.deepEqual(s.amenities[field],{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance});
  before.amenities[field]=s.amenities[field];
 }
 assert.deepEqual(s,before);assert.equal(applyGarnesPhysical149("no",v,s,entry,at),false);
});
test("Garnes scope rejects changed identity, shape, evidence, and dates; keeps conflicting field",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].length+=1,at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>{s.sources.poolMeasurements={url:"https://example.org/",checkedAt:at};},at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyGarnesPhysical149("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft();const independent={available:true,source:{url:r.website,checkedAt:at}};s.amenities.hotTub=independent;
 assert.equal(applyGarnesPhysical149("no",v,s,entry,at),true);assert.deepEqual(s.amenities.hotTub,independent);assert.equal(s.amenities.divingTower.available,false);
});
test("whole static review applies Garnes physical source scope",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];for(const k of Object.keys(r.guidance)){assert.equal(s.amenities[k].available,false);assert.equal(s.amenities[k].validTo,"2027-06-30");}
});
