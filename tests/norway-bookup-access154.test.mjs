import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyBookUpAccess154,bookUpAccess154} from "../scripts/norwegian-bookup-access154.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {naeroysundVenue} from "../scripts/norwegian-naeroysund-pair.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("exact accessibility and post-reopening temperature receipts",()=>{
 for(const r of bookUpAccess154){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyBookUpAccess154("no",v,s,entry,at),true,r.sectionId);
  assert.deepEqual(s.amenities.accessible,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
  before.amenities.accessible=s.amenities.accessible;
  if(r.temperatures){assert.deepEqual(s.pools.map(p=>p.temperature),[[26,26],[33,33]]);before.pools=s.pools;}
  assert.deepEqual(s,before);assert.equal(applyBookUpAccess154("no",v,s,entry,at),false);
 }
});
test("reject altered identity, extra basin, contrary temperature and expired edition",()=>{
 for(const r of bookUpAccess154){for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
   const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyBookUpAccess154("no",v,s,entry,time),false);assert.deepEqual(s,before);
  }}
 const r=bookUpAccess154[1],{v,s,entry}=draft(r);s.pools=[{name:"Hovedbasseng",kind:"lap",length:25,temperature:[29,29]},{name:"Varmtvannsbasseng",kind:"leisure"}];applyBookUpAccess154("no",v,s,entry,at);assert.deepEqual(s.pools[0].temperature,[29,29]);assert.equal(s.pools[1].temperature,undefined);
});
test("whole static review accepts both access facts and exact temperatures",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of bookUpAccess154){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);assert.equal(s.amenities.accessible?.available,true,r.sectionId);if(r.temperatures)assert.deepEqual(s.pools.map(p=>p.temperature),[[26,26],[33,33]]);}
});

test("enriched Rørvik pool facts retain the exact municipal hours refresh route",()=>{
 const r=bookUpAccess154[1],{v,s,entry}=draft(r);
 assert.equal(naeroysundVenue("no",v,s),"r");
 const before=structuredClone({hours:s.hours,exceptions:s.exceptions,sources:s.sources});
 assert.equal(applyBookUpAccess154("no",v,s,entry,at),true);
 assert.equal(naeroysundVenue("no",v,s),"r");
 assert.deepEqual({hours:s.hours,exceptions:s.exceptions,sources:s.sources},before);
 const wrong=structuredClone(s);wrong.pools[0].temperature=[29,29];
 assert.equal(naeroysundVenue("no",v,wrong),undefined);
 const wrongSource=structuredClone(s);wrongSource.pools[0].temperatureSource.url=r.website;
 assert.equal(naeroysundVenue("no",v,wrongSource),undefined);
});
