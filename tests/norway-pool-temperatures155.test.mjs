import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {poolTemperature155,applyPoolTemperatures155} from "../scripts/norwegian-pool-temperatures155.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("exact pool temperatures and one gym preserve all existing answers and hours",()=>{
 for(const r of poolTemperature155){const {v,s,entry}=draft(r),before=structuredClone(s);
  assert.equal(applyPoolTemperatures155("no",v,s,entry,at),true,r.sectionId);
  before.pools=structuredClone(r.pools);
  for(const [i,[field,value,url]] of r.temps.entries()){assert.deepEqual(s.pools[i][field],value);assert.deepEqual(s.pools[i].temperatureSource,{url,checkedAt:r.checkedAt});before.pools[i]=s.pools[i];}
  before.visit={...before.visit,notes:[...(before.visit?.notes??[]),r.note]};if(r.gym)before.amenities.gym=r.gym;
  assert.deepEqual(s,before);assert.equal(applyPoolTemperatures155("no",v,s,entry,at),false);
 }
});
test("reject additional pool, wrong destination or time and preserve contrary temperatures",()=>{
 for(const r of poolTemperature155){for(const [mut,time] of [[(v,s)=>s.pools.push({}),at],[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyPoolTemperatures155("no",v,s,entry,time),false);assert.deepEqual(s,before);}
  const {v,s,entry}=draft(r);s.pools=structuredClone(r.pools);s.pools[0].temperatureApproximate=25;applyPoolTemperatures155("no",v,s,entry,at);assert.equal(s.pools[0].temperatureApproximate,25);
 }
});
test("whole static review applies the four temperatures and gym",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of poolTemperature155){const s=actual.facilities.find(x=>x.id===r.sectionId).sections.find(s=>s.id===r.sectionId);for(const [i,[field,value]] of r.temps.entries())assert.deepEqual(s.pools[i][field],value,r.sectionId);if(r.gym)assert.equal(s.amenities.gym.available,true);}
});
