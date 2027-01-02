import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyOkernScope143,okernScope143,okernGuidance143} from "../scripts/norwegian-okern-scope143.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T10:00:00Z",r=okernScope143;
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f);return {v,s:v.sections[0],entry:{facility:f,section:f.sections[0]}};}
test("Økern completed separate temporary bath exact three scoped physical negatives",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyOkernScope143("no",v,s,entry,at),true);
 for(const [key,guidance] of Object.entries(okernGuidance143)){assert.deepEqual(s.amenities[key],{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance});before.amenities[key]=s.amenities[key];}
 assert.ok(s.visit.links.some(x=>x.url===r.contractor.url));assert.ok(s.visit.links.some(x=>x.url===r.url));
 before.visit=s.visit;assert.deepEqual(s,before);assert.equal(applyOkernScope143("no",v,s,entry,at),false);
});
test("Økern exact source scope guards site, timing, pool change and all independent evidence",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({name:"Other basin",kind:"leisure"}),at],[()=>{},"2027-01-02T06:20:00Z"],[()=>{},"2027-07-01T10:00:00Z"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyOkernScope143("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft(),prior={available:true,source:{url:"https://example.com/independent",checkedAt:at}};
 s.amenities.gym=prior;s.amenities.sauna={available:null,guidance:"independent uncertainty"};
 assert.equal(applyOkernScope143("no",v,s,entry,at),true);assert.deepEqual(s.amenities.gym,prior);assert.deepEqual(s.amenities.sauna,{available:null,guidance:"independent uncertainty"});assert.equal(s.amenities.divingTower.available,false);
});
test("Økern whole no-network collector preserves pool, accessibility, other facts and exact scope",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(f=>f.id===r.sectionId).sections[0],origin=draft().s;
 for(const key of Object.keys(okernGuidance143))assert.equal(s.amenities[key].available,false);
 assert.deepEqual(s.pools,origin.pools);assert.deepEqual(s.amenities.accessible,origin.amenities.accessible);assert.ok(s.visit.links.some(x=>x.url===r.contractor.url));
});
