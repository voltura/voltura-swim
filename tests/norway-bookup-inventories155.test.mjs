import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyBookUpInventories155,bookUpInventories155} from "../scripts/norwegian-bookup-inventories155.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("eight exact public pool facts preserve existing catalogue",()=>{
 for(const r of bookUpInventories155){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyBookUpInventories155("no",v,s,entry,at),true,r.sectionId);
  for(const [key,g] of Object.entries(r.facts)){assert.deepEqual(s.amenities[key],{available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:g.guidance});before.amenities[key]=s.amenities[key];}
  assert.deepEqual(s,before);assert.equal(applyBookUpInventories155("no",v,s,entry,at),false);
 }
});
test("reject changed identity and additional basin, preserve contrary fact",()=>{
 for(const r of bookUpInventories155){
  for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
   const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyBookUpInventories155("no",v,s,entry,time),false);assert.deepEqual(s,before);
  }
  const {v,s,entry}=draft(r),k=Object.keys(r.facts)[0],value=!r.facts[k].available;s.amenities[k]={available:value,source:{url:r.website,checkedAt:at}};applyBookUpInventories155("no",v,s,entry,at);assert.equal(s.amenities[k].available,value);
 }
});
test("whole static review applies all exact facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of bookUpInventories155){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);for(const [k,g] of Object.entries(r.facts))assert.equal(s.amenities[k]?.available,g.available,r.sectionId+" "+k);}
});
