import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyThreePoolPhotos150,threePoolPhotos150} from "../scripts/norwegian-three-pool-photos150.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];return {v,s,entry};}
test("current basin photos distinguish fixed towers and documented separate warm tubs",()=>{
 for(const r of threePoolPhotos150){
 const {v,s,entry}=draft(r),before=structuredClone(s);
 assert.equal(applyThreePoolPhotos150("no",v,s,entry,at),true);
 for(const key of Object.keys(r.guidance)){assert.deepEqual(s.amenities[key],{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[key]});before.amenities[key]=s.amenities[key];}
 assert.deepEqual(s,before);assert.equal(applyThreePoolPhotos150("no",v,s,entry,at),false);
 }
});
test("reject changed identity and additional basin, preserve contrary fact",()=>{
 for(const r of threePoolPhotos150){
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({},{}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyThreePoolPhotos150("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft(r),k=Object.keys(r.guidance)[0];s.amenities[k]={available:true,source:{url:r.website,checkedAt:at}};applyThreePoolPhotos150("no",v,s,entry,at);assert.equal(s.amenities[k].available,true);
 }
});
test("whole static review applies all four exact current basin facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of threePoolPhotos150){const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];for(const k of Object.keys(r.guidance))assert.equal(s.amenities[k].available,false);}
});
