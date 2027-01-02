import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyKippermoen154,kippermoen154 as r} from "../scripts/norwegian-kippermoen154.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("exact renewed basin inventory, no extra hot tub",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyKippermoen154("no",v,s,entry,at),true);
 assert.equal(s.amenities.hotTub.available,false);before.amenities.hotTub=s.amenities.hotTub;assert.deepEqual(s,before);
 assert.equal(applyKippermoen154("no",v,s,entry,at),false);
});
test("reject altered location, additional basin, contrary existing fact and expiry",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"],[(v,s)=>s.amenities.hotTub={available:true,source:{url:r.website,checkedAt:at}},at]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyKippermoen154("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review accepts exactly scoped evidence",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 assert.equal(actual.facilities.find(x=>x.id===r.sectionId).sections[0].amenities.hotTub?.available,false);
});
