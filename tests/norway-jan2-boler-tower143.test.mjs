import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyBolerTower143,bolerTower143 as r} from "../scripts/norwegian-boler-tower143.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T10:00:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f);return {v,s:v.sections[0],entry:{facility:f,section:f.sections[0]}};}
test("Bøler fixed-tower scope only, exact prior pool and sauna/access untouched",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyBolerTower143("no",v,s,entry,at),true);
 assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.deepEqual(s.amenities.divingTower.source,{url:r.url,checkedAt:r.checkedAt});
 assert.ok(s.visit.links.some(x=>x.url===r.url));before.amenities.divingTower=s.amenities.divingTower;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyBolerTower143("no",v,s,entry,at),false);
});
test("Bøler rejects wrong identity, changed pools, prior independent evidence and early/expired review",()=>{
 for(const [mut,time] of [[(v,s)=>s.location=[0,0],at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.pools.push({kind:"leisure",name:"Other basin"}),at],[(v,s)=>s.amenities.divingTower={available:true,source:{url:r.website,checkedAt:at}},at],[()=>{},"2027-01-02T06:22:00Z"],[()=>{},"2027-07-01T10:00:00Z"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyBolerTower143("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("Bøler whole no-network collector applies exact scoped false",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(f=>f.id===r.sectionId).sections[0],origin=draft().s;
 assert.equal(s.amenities.divingTower.available,false);assert.deepEqual(s.pools,origin.pools);assert.deepEqual(s.amenities.sauna,origin.amenities.sauna);assert.deepEqual(s.amenities.accessible,origin.amenities.accessible);
});
