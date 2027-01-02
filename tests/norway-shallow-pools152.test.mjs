import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyShallowPools152,shallowPools152} from "../scripts/norwegian-shallow-pools152.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),v=structuredClone(f),entry={facility:f,section:f.sections.find(s=>s.id===r.sectionId)},s=v.sections.find(s=>s.id===r.sectionId);return {v,s,entry};}
test("six bounded shallow pool facts preserve section identity and separate pool access",()=>{
 for(const r of shallowPools152){
 const {v,s,entry}=draft(r),before=structuredClone(s),peers=structuredClone(v.sections.filter(x=>x!==s));
 assert.equal(applyShallowPools152("no",v,s,entry,at),true,r.sectionId);
 for(const [key,g] of Object.entries(r.facts)){assert.deepEqual(s.amenities[key],{available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance});before.amenities[key]=s.amenities[key];}
 assert.deepEqual(s,before);assert.deepEqual(v.sections.filter(x=>x!==s),peers);assert.equal(applyShallowPools152("no",v,s,entry,at),false);
 }
});
test("reject changed identity and additional basin, preserve contrary fact",()=>{
 for(const r of shallowPools152){
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({},{},{}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyShallowPools152("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft(r),k=Object.keys(r.facts)[0],value=!r.facts[k].available;s.amenities[k]={available:value,source:{url:r.website,checkedAt:at}};applyShallowPools152("no",v,s,entry,at);assert.equal(s.amenities[k].available,value);
 }
});
test("whole static review applies all six exact shallow pool facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of shallowPools152){const s=actual.facilities.find(x=>x.id===(r.facilityId??r.sectionId)).sections.find(s=>s.id===r.sectionId);for(const [k,g] of Object.entries(r.facts))assert.equal(s.amenities[k]?.available,g.available,r.sectionId+" "+k);}
});
