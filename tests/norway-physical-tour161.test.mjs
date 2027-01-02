import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {physicalTour161,applyPhysicalTour161} from "../scripts/norwegian-physical-tour161.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T14:32:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]};return {v,s:v.sections[0],entry};}
test("exact venue physical tower evidence leaves schedules and pool features unchanged",()=>{
 for(const r of physicalTour161){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyPhysicalTour161("no",v,s,entry,at),true,r.sectionId);assert.equal(s.amenities.divingTower.available,false);
  before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(s,before);
  assert.equal(applyPhysicalTour161("no",v,s,entry,at),false);
 }
});
test("reject additional pools, changed identity, prior answer and time",()=>{
 for(const r of physicalTour161)for(const [mut,time] of [[(v,s)=>s.pools.push({name:"New pool"}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.amenities.divingTower={available:true},at],[()=>{},"2027-01-02T14:20:00Z"],[()=>{},"2027-07-01T10:00:00Z"]]){
  const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyPhysicalTour161("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies both scoped physical facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of physicalTour161)assert.equal(actual.facilities.find(f=>f.id===r.sectionId).sections[0].amenities.divingTower.available,false,r.sectionId);
});
