import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {poolProgrammes155,applyPoolProgrammes155} from "../scripts/norwegian-pool-programmes155.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("four exact pool amenities preserve unrelated facts and clock",()=>{
 for(const r of poolProgrammes155){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyPoolProgrammes155("no",v,s,entry,at),true,r.sectionId);
  for(const [k,g] of Object.entries(r.facts)){assert.deepEqual(s.amenities[k],{available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:g.guidance+" Ny kontroll senest 31. mars 2027."});before.amenities[k]=s.amenities[k];}
  if(r.note)before.visit={...before.visit,notes:[...(before.visit?.notes??[]),r.note],links:[...(before.visit?.links??[]),r.link]};
  assert.deepEqual(s,before);assert.equal(applyPoolProgrammes155("no",v,s,entry,at),false);
 }
});
test("reject additional pool, wrong destination or time and preserve contrary facts",()=>{
 for(const r of poolProgrammes155){for(const [mut,time] of [[(v,s)=>s.pools.push({}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-04-01T12:00:00Z"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyPoolProgrammes155("no",v,s,entry,time),false);assert.deepEqual(s,before);}
  const {v,s,entry}=draft(r),key=Object.keys(r.facts)[0],value=!r.facts[key].available;s.amenities[key]={available:value};applyPoolProgrammes155("no",v,s,entry,at);assert.equal(s.amenities[key].available,value);
 }
});
test("whole static review applies the four exact amenities",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of poolProgrammes155){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);for(const [k,g] of Object.entries(r.facts))assert.equal(s.amenities[k].available,g.available,r.sectionId);if(r.note){assert.ok(s.visit.notes.includes(r.note));assert.equal(s.amenities.cafe?.available??null,null);}}
});
