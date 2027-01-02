import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {verifiedAccess156,applyVerifiedAccess156} from "../scripts/norwegian-verified-access156.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T13:00:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("mapped exact venue entrances add only scoped access facts",()=>{
 for(const r of verifiedAccess156){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyVerifiedAccess156("no",v,s,entry,at),true,r.sectionId);if(r.noteOnly){assert.equal(s.amenities.accessible,before.amenities.accessible);assert.ok(s.visit.notes.includes(r.guidance));before.visit=s.visit;} else {assert.deepEqual(s.amenities.accessible,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-04-30",guidance:r.guidance});
  before.amenities.accessible=s.amenities.accessible;} assert.deepEqual(s,before);assert.equal(applyVerifiedAccess156("no",v,s,entry,at),false);
 }
});
test("reject additional pool, wrong destination or time and preserve contrary facts",()=>{
 for(const r of verifiedAccess156){for(const [mut,time] of [[(v,s)=>s.pools.push({}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-05-01T12:00:00Z"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyVerifiedAccess156("no",v,s,entry,time),false);assert.deepEqual(s,before);}
  const {v,s,entry}=draft(r);s.amenities.accessible={available:false};assert.equal(applyVerifiedAccess156("no",v,s,entry,at),false);assert.equal(s.amenities.accessible.available,false);
 }
});
test("whole static review applies two access facts and one scoped renovation note",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of verifiedAccess156){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);if(r.noteOnly){assert.equal(s.amenities.accessible?.available,undefined,r.sectionId);assert.ok(s.visit.notes.includes(r.guidance));} else assert.equal(s.amenities.accessible?.available,true,r.sectionId);}
});
