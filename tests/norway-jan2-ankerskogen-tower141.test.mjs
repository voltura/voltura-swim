import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyAnkerskogenTower141,ankerskogenTower141 as r,ankerskogenTowerNotice141 as n} from "../scripts/norwegian-ankerskogen-tower141.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {sectionAmenity,documentedAmenity} from "../src/model.ts";
const at="2027-01-02T09:00:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("physical tower and its current operational exclusion are always applied atomically",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyAnkerskogenTower141("no",v,s,entry,at),true);
 assert.equal(documentedAmenity(s,"divingTower","2027-01-02").available,true);
 assert.equal(sectionAmenity(s,"divingTower","2027-01-02").available,false);
 assert.equal(sectionAmenity(s,"divingTower","2027-04-01").available,false);
 assert.equal(n.to,undefined);assert.equal(n.ongoing,true);
 assert.deepEqual(s.notices.at(-1),n);
 before.amenities.divingTower=s.amenities.divingTower;before.notices=s.notices;before.visit.links=s.visit.links;
 assert.deepEqual(s,before);
 assert.equal(applyAnkerskogenTower141("no",v,s,entry,at),false);
 for(const [mutate,time] of [[(v,s)=>{s.location=[0,0];},at],[(v,s)=>{s.address="Other address";},at],[(v,s)=>{s.amenities.divingTower={available:false,source:{url:s.website,checkedAt:at}};},at],[(v,s)=>{s.notices.push({...n,url:"https://example.org/"});},at],[()=>{},"2027-01-02T05:00:00Z"],[()=>{},"2027-04-01T10:00:00Z"]]){
 const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);
 assert.equal(applyAnkerskogenTower141("no",v,s,entry,time),false);assert.deepEqual(before,s);
 }
});
test("whole static review applies documented tower and operational outage, never generic pool closure",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];
 assert.equal(documentedAmenity(s,"divingTower","2027-01-02").available,true);assert.equal(sectionAmenity(s,"divingTower","2027-01-02").available,false);
});
