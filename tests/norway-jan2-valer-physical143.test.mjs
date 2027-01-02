import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyValerPhysical143,valerPhysical143 as r} from "../scripts/norwegian-valer-physical143.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T10:00:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Våler exact single adjustable-floor competition basin excludes a separate warm whirlpool",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyValerPhysical143("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.hotTub,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 before.amenities.hotTub=s.amenities.hotTub;before.visit=s.visit;assert.deepEqual(s,before);
 assert.ok(s.visit.links.some(x=>x.url===r.county.url));assert.ok(s.visit.links.some(x=>x.url===r.pictures.url));
 assert.equal(applyValerPhysical143("no",v,s,entry,at),false);
});
test("Våler rejects changed pool inventory, wrong identity, independent evidence or out of review time",()=>{
 for(const [mutate,time] of [[(v,s)=>s.pools.push({kind:"leisure",name:"Additional pool"}),at],[(v,s)=>s.pools=[],at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.amenities.hotTub={available:true,source:{url:r.url,checkedAt:at}},at],[()=>{},"2027-01-02T06:00:00Z"],[()=>{},"2027-07-01T10:00:00Z"]]){
  const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyValerPhysical143("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("Våler exact whole static catalogue refresh preserves pool measurements",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");assert.deepEqual(s.pools,entry.section.pools);
});
