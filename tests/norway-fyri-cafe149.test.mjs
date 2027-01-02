import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyFyriCafe149,fyriCafe149 as r} from "../scripts/norwegian-fyri-cafe149.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];return {v,s,entry};}
test("Fýri onsite Pool Club food service independent corroboration",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyFyriCafe149("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.cafe,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 before.amenities.cafe=s.amenities.cafe;
 assert.deepEqual(s,before);assert.equal(applyFyriCafe149("no",v,s,entry,at),false);
});
test("Fýri exact site rules preserve contrary evidence and wrong scope",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].kind="lap",at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>{s.sources.poolMeasurements={url:"https://example.org/",checkedAt:at};},at],[(v,s)=>{s.amenities.cafe={available:false,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyFyriCafe149("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies scoped Fýri cafe fact",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.cafe.available,true);assert.equal(s.amenities.cafe.validTo,"2027-06-30");
});
