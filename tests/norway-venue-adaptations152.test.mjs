import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyVenueAdaptations152,venueAdaptations152} from "../scripts/norwegian-venue-adaptations152.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T12:30:00Z";
function draft(r){const f=seed.facilities.find(f=>f.id===r.sectionId),v=structuredClone(f),entry={facility:f,section:f.sections[0]},s=v.sections[0];return {v,s,entry};}
test("five bounded facts preserve structural tower and separately disclose closure",()=>{
 for(const r of venueAdaptations152){
 const {v,s,entry}=draft(r),before=structuredClone(s);
 assert.equal(applyVenueAdaptations152("no",v,s,entry,at),true,r.sectionId);
 for(const [key,g] of Object.entries(r.facts)){assert.deepEqual(s.amenities[key],{available:g.available,source:{url:g.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:g.guidance});before.amenities[key]=s.amenities[key];}
 if(r.notice){assert.deepEqual(s.notices,[r.notice]);before.notices=s.notices;}
 assert.deepEqual(s,before);assert.equal(applyVenueAdaptations152("no",v,s,entry,at),false);
 }
});
test("reject changed identity and additional basin, preserve contrary fact and expired notices",()=>{
 for(const r of venueAdaptations152){
 for(const [mut,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools.push({},{},{}),at],[()=>{},"2027-01-02T08:00:00Z"],[()=>{},"2027-07-01T12:00:00Z"]]){
 const {v,s,entry}=draft(r);mut(v,s);const before=structuredClone(s);assert.equal(applyVenueAdaptations152("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const {v,s,entry}=draft(r),k=Object.keys(r.facts)[0],value=!r.facts[k].available;s.amenities[k]={available:value,source:{url:r.website,checkedAt:at}};applyVenueAdaptations152("no",v,s,entry,at);assert.equal(s.amenities[k].available,value);
 }
 const r=venueAdaptations152[0],{v,s,entry}=draft(r);applyVenueAdaptations152("no",v,s,entry,"2027-02-01T12:00:00Z");assert.equal(s.amenities.divingTower.available,true);assert.deepEqual(s.notices,[]);
});
test("whole static review applies all five exact facts and Stord closure notice",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);
 for(const r of venueAdaptations152){const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];for(const [k,g] of Object.entries(r.facts))assert.equal(s.amenities[k]?.available,g.available,r.sectionId+" "+k);if(r.notice)assert.ok(s.notices.some(n=>n.text===r.notice.text));}
});
