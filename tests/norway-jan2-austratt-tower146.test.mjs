import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAustrattTower146,austrattTower146 as r,austrattTowerNotice146 as n} from "../scripts/norwegian-austratt-tower146.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {sectionAmenity,documentedAmenity} from "../src/model.ts";
const at="2027-01-02T11:30:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("physical positive and the currently unconfirmed operating status are atomic, not closure assertions",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyAustrattTower146("no",v,s,entry,at),true);
 assert.equal(documentedAmenity(s,"divingTower","2027-01-02").available,true);
 assert.equal(sectionAmenity(s,"divingTower","2027-01-02").available,false);
 assert.equal(sectionAmenity(s,"divingTower","2027-04-01").available,null);
 assert.deepEqual(s.notices.at(-1),n);assert.match(n.text,/ikke en bekreftet stengeperiode/);assert.match(r.guidance,/ikke bekreftet adgang/);assert.ok(r.guidance.length<=500);
 before.amenities.divingTower=s.amenities.divingTower;before.notices=s.notices;before.visit.links=s.visit.links;assert.deepEqual(s,before);
 assert.equal(applyAustrattTower146("no",v,s,entry,at),false);
});
test("reject independent receipts, wrong pool/location and unrelated/expired scope",()=>{
 for(const [mutate,time] of [[(v,s)=>s.address="Other address",at],[(v,s)=>s.location=[0,0],at],[(v,s)=>s.pools[0].length=12.5,at],[(v,s)=>s.pools.push({name:"New basin"}),at],[(v,s)=>s.sources.poolMeasurements.url=r.website,at],[(v,s)=>{s.amenities.divingTower={available:false,source:{url:r.website,checkedAt:at}};},at],[(v,s)=>{s.notices.push({...n,url:"https://example.org/"});},at],[()=>{},"2027-01-02T07:46:00Z"],[()=>{},"2027-04-01T11:30:00Z"]]){
 const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyAustrattTower146("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
});
test("whole static review applies the physical tower without promoting its current operating status",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(documentedAmenity(s,"divingTower","2027-01-02").available,true);assert.equal(sectionAmenity(s,"divingTower","2027-01-02").available,false);
});
