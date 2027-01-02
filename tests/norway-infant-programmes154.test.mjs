import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyInfant154,infant154} from "../scripts/norwegian-infant-programmes154.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("exact primary programme, preserves existing facts",()=>{
 for(const r of infant154){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyInfant154("no",v,s,entry,at),true,r.sectionId);
  assert.deepEqual(s.amenities.babysim,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
  before.amenities.babysim=s.amenities.babysim;assert.deepEqual(s,before);assert.equal(applyInfant154("no",v,s,entry,at),false);
 }
});
test("reject altered identity, extra basin, contrary fact and expired edition",()=>{
 for(const r of infant154){for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-04-01T00:00:00Z"],[(v,s)=>s.amenities.babysim={available:false,source:{url:r.website,checkedAt:at}},at]]){
   const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyInfant154("no",v,s,entry,time),false);assert.deepEqual(s,before);
  }}
});
test("full static reviewed catalogue preserves both exact programmes",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of infant154){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);assert.equal(s.amenities.babysim?.available,true,r.sectionId);}
});
