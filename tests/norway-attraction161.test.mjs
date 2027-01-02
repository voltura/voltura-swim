import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {dyreparkenTower161 as r,applyDyreparkenTower161} from "../scripts/norwegian-attraction161.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T14:24:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]};return {v,s:v.sections[0],entry};}
test("physical outdoor tower keeps seasonal and safety gates unchanged",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyDyreparkenTower161("no",v,s,entry,at),true);
 assert.equal(s.amenities.divingTower.available,true);assert.match(s.amenities.divingTower.guidance,/sesongstengt/);
 before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(s,before);
 assert.equal(applyDyreparkenTower161("no",v,s,entry,at),false);
});
test("reject changed identity, safety, known fact and dates",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.outdoorStatusRequired=false,at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.amenities.divingTower={available:false},at],[()=>{},"2027-01-02T14:00:00Z"],[()=>{},"2027-09-01T10:00:00Z"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyDyreparkenTower161("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review adds only tower evidence and preserves outdoor closure",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(f=>f.id===r.sectionId).sections[0];
 assert.equal(s.amenities.divingTower.available,true);assert.equal(s.outdoorStatusRequired,true);assert.equal(s.closure.to,"2027-04-30");
});
