import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {poolAdaptations155,applyPoolAdaptations155} from "../scripts/norwegian-pool-adaptations155.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("Frolandia has specific scheduled adaptation; Kjenn group is note-only",()=>{
 for(const r of poolAdaptations155){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyPoolAdaptations155("no",v,s,entry,at),true,r.sectionId);
  if(r.amenity){assert.deepEqual(s.amenities.accessible,r.amenity);before.amenities.accessible=r.amenity;}
  if(r.note){assert.equal(s.amenities.accessible?.available??null,null);before.visit={...before.visit,notes:[...(before.visit?.notes??[]),r.note],links:[...(before.visit?.links??[]),r.link]};}
  assert.deepEqual(s,before);assert.equal(applyPoolAdaptations155("no",v,s,entry,at),false);
 }
});
test("reject additional pool, wrong destination or time and preserve contrary facts",()=>{
 for(const r of poolAdaptations155){for(const [mut,time] of [[(v,s)=>s.pools.push({}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-01-31T12:00:00Z"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyPoolAdaptations155("no",v,s,entry,time),false);assert.deepEqual(s,before);}
  const {v,s,entry}=draft(r);s.amenities.accessible={available:false};applyPoolAdaptations155("no",v,s,entry,at);assert.equal(s.amenities.accessible.available,false);
 }
});
test("whole static review applies the exact accommodation and note",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of poolAdaptations155){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);if(r.amenity)assert.deepEqual(s.amenities.accessible,r.amenity);if(r.note){assert.ok(s.visit.notes.includes(r.note));assert.equal(s.amenities.accessible?.available??null,null);}}
});
