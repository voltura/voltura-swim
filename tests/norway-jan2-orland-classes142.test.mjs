import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyOrlandClasses142,orlandClasses142 as r} from "../scripts/norwegian-orland-classes142.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T09:30:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("exact ongoing Ørland association water exercise at Brekstad, not ordinary public admission",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyOrlandClasses142("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.classes,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance});
 assert.match(r.guidance,/ingen instruktør, kursplass eller inkludering/);assert.ok(s.visit.links.some(x=>x.url===r.historic.url));
 before.amenities.classes=s.amenities.classes;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyOrlandClasses142("no",v,s,entry,at),false);
});
test("reject uncertain independent receipt, wrong venue, early and expired evidence",()=>{
 for(const [mutate,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>{s.amenities.classes={available:false,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.classes={available:null,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T05:00:00Z"],[()=>{},"2027-04-01T09:30:00Z"]]){
  const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyOrlandClasses142("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies the exact same scoped section",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.validTo,"2027-03-31");assert.ok(s.visit.links.some(x=>x.url===r.historic.url));
});
