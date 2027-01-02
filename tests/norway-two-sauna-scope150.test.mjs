import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyTwoSaunaScope150,twoSaunaScope150} from "../scripts/norwegian-two-sauna-scope150.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];return {v,s,entry};}
test("two exact standalone sauna scopes with separate hotel services and no adjacent tower inference",()=>{
 for(const r of twoSaunaScope150){
 const {v,s,entry}=draft(r),before=structuredClone(s);
 assert.equal(applyTwoSaunaScope150("no",v,s,entry,at),true);
 for(const key of Object.keys(r.guidance)){assert.deepEqual(s.amenities[key],{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[key]});before.amenities[key]=s.amenities[key];}
 assert.deepEqual(s,before);assert.equal(applyTwoSaunaScope150("no",v,s,entry,at),false);
 if(r.sectionId==="no-svett-og-sjo")assert.equal(s.amenities.divingTower,undefined);
 }
});
test("standalone sauna scopes preserve independent contrary facts and reject changed identity or footprint",()=>{
 for(const r of twoSaunaScope150){
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>{s.amenities.sauna.source={url:"https://example.org/",checkedAt:at};},at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyTwoSaunaScope150("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft(r);s.amenities.hotTub={available:true,source:{url:r.website,checkedAt:at}};applyTwoSaunaScope150("no",v,s,entry,at);assert.equal(s.amenities.hotTub.available,true);assert.equal(s.amenities.gym.available,false);
 }
});
test("whole static review applies all six scoped sauna facts",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of twoSaunaScope150){const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];for(const k of Object.keys(r.guidance))assert.equal(s.amenities[k].available,false);}
});
