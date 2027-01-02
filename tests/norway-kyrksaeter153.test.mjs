import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyKyrksaeter153,kyrksaeter153 as r} from "../scripts/norwegian-kyrksaeter153.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("exact existing venue gains measurement and scoped amenities, not adult-session temperature",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(applyKyrksaeter153("no",v,s,entry,at),true);
 assert.equal(s.pools[0].length,12.5);assert.equal(s.pools[0].temperatureApproximate,undefined);assert.equal(s.pools[0].temperature,undefined);
 before.pools=s.pools;before.sources.poolMeasurements=s.sources.poolMeasurements;
 for(const [key,g] of Object.entries(r.facts)){assert.deepEqual(s.amenities[key],{available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:g.guidance});before.amenities[key]=s.amenities[key];}
 assert.deepEqual(s,before);assert.equal(applyKyrksaeter153("no",v,s,entry,at),false);
});
test("reject changed identity and additional basin, preserve contrary fact/measurement",()=>{
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({}),at],[(v,s)=>s.pools[0].length=25,at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(applyKyrksaeter153("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft();s.amenities.hotTub={available:true};s.pools[0].length=12.5;s.sources.poolMeasurements={url:"https://example.com",checkedAt:at};applyKyrksaeter153("no",v,s,entry,at);assert.equal(s.amenities.hotTub.available,true);assert.equal(s.sources.poolMeasurements.url,"https://example.com");
});
test("whole static review applies all four exact facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);
 assert.equal(s.pools[0].length,12.5);for(const [k,g] of Object.entries(r.facts))assert.equal(s.amenities[k]?.available,g.available,k);
});
