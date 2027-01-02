import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyArdalClasses145,ardalClasses145 as r} from "../scripts/norwegian-ardal-classes145.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T11:00:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("exact standing Årdal Friskliv exercise group, not ordinary public admission",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyArdalClasses145("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.classes,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance});
 assert.match(r.guidance,/målgruppa.*yrkesaktiv alder.*Ingen ordinær badebillett/);
 assert.ok(s.visit.links.some(x=>x.url===r.programme.url));
 assert.ok(r.guidance.length<=500);
 before.amenities.classes=s.amenities.classes;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyArdalClasses145("no",v,s,entry,at),false);
});
test("reject independent receipts, wrong pool, early and expired evidence",()=>{
 for(const [mutate,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].length=12.5,at],[(v,s)=>{s.amenities.classes={available:false,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.amenities.classes={available:null,source:{url:r.website,checkedAt:at}};},at],[()=>{},"2027-01-02T07:05:16Z"],[()=>{},"2027-04-01T11:00:00Z"]]){
  const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyArdalClasses145("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies the exact same scoped section",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.classes.available,true);assert.equal(s.amenities.classes.validTo,"2027-03-31");assert.ok(s.visit.links.some(x=>x.url===r.programme.url));
});
