import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyBritanniaAccess141,britanniaAccess141 as r} from "../scripts/norwegian-britannia-access141.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T09:00:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Britannia exact public hotel main entrance lift connection, without wet-area guarantee",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyBritanniaAccess141("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.accessible,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.match(r.guidance,/ikke bekreftet/);
 before.amenities.accessible=s.amenities.accessible;before.visit.links=s.visit.links;assert.deepEqual(s,before);
 assert.equal(applyBritanniaAccess141("no",v,s,entry,at),false);
 for(const [mutate,time] of [[(v,s)=>{s.address="Other address";},at],[(v,s)=>{s.location=[0,0];},at],[(v,s)=>{s.amenities.accessible={available:false,source:{url:s.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.accessible={available:null,source:{url:s.website,checkedAt:at}};},at],[()=>{},"2027-01-02T05:00:00Z"],[()=>{},"2027-07-01T10:00:00Z"]]){
 const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);
 assert.equal(applyBritanniaAccess141("no",v,s,entry,time),false);assert.deepEqual(before,s);
 }
});
test("whole static review applies one narrow unknown and keeps privacy/access scope",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.validTo,"2027-06-30");assert.ok(s.visit.links.some(x=>x.url===r.architect.url));
});
