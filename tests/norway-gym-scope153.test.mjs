import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyGymScope153,gymScope153} from "../scripts/norwegian-gym-scope153.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("four exact ordinary pool scopes preserve distinct sports facilities",()=>{
 for(const r of gymScope153){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyGymScope153("no",v,s,entry,at),true,r.sectionId);assert.deepEqual(s.amenities.gym,{available:false,source:{url:r.website,checkedAt:"2027-01-02T10:59:15.094Z"},validTo:"2027-06-30",guidance:r.guidance});before.amenities.gym=s.amenities.gym;assert.deepEqual(s,before);assert.equal(applyGymScope153("no",v,s,entry,at),false);
 }
});
test("reject changed identity and additional basin, preserve positive gym",()=>{
 for(const r of gymScope153){
  for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({}),at],[(v,s)=>s.amenities.gym={available:true},at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
   const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyGymScope153("no",v,s,entry,time),false);assert.deepEqual(s,before);
  }
 }
});
test("whole static review applies four exact gym facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of gymScope153){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);assert.equal(s.amenities.gym?.available,false,r.sectionId);}
});
