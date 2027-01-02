import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applySageneRelax146,sageneRelax146 as r} from "../scripts/norwegian-sagene-relax146.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T11:30:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("exact public common rest room, not pool or availability",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applySageneRelax146("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.relaxArea,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.match(r.guidance,/felles hvileområde.*ikke et eget varmt basseng eller garanti/);
 assert.ok(r.guidance.length<=500);assert.ok(s.visit.links.some(x=>x.url===r.url));
 before.amenities.relaxArea=s.amenities.relaxArea;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applySageneRelax146("no",v,s,entry,at),false);
});
test("reject independent receipts, wrong pool, early/expired review",()=>{
 for(const [mutate,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].length=25,at],[(v,s)=>{s.amenities.relaxArea={available:false,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.relaxArea={available:null,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T07:25:21Z"],[()=>{},"2027-07-01T11:30:00Z"]]){
  const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applySageneRelax146("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies the exact same scoped section",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-06-30");assert.ok(s.visit.links.some(x=>x.url===r.url));
});
