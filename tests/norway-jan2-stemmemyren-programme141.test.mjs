import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyStemmemyrenVanngym141,stemmemyrenVanngym141} from "../scripts/norwegian-stemmemyren-programme141.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id=stemmemyrenVanngym141.sectionId,at="2027-01-02T09:00:00Z";
const f=seed.facilities.find(x=>x.id===id),entry={facility:f,section:f.sections[0]};
test("Stemmemyren publishes two precise programme terms without altering public hours or existing classes",()=>{
  const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
  assert.equal(applyStemmemyrenVanngym141("no",v,s,entry,at),true);
  assert.deepEqual(s.schedules.map(x=>[x.title,x.validFrom,x.validTo]),[["Vanngym onsdag 09:30–10:30 · vanlig inngangsbillett · vår 2027","2027-01-06","2027-05-12"],["Vanngym onsdag 09:30–10:30 · vanlig inngangsbillett · høst 2027","2027-09-01","2027-12-15"]]);
  before.schedules=s.schedules;assert.deepEqual(s,before);
  assert.equal(applyStemmemyrenVanngym141("no",v,s,entry,at),false);
  for(const [mutate,time] of [[x=>{x.location=[0,0];},at],[x=>{x.amenities.classes.available=null;},at],[x=>{x.schedules=[{title:"Vanngym other edition",url:stemmemyrenVanngym141.url,checkedAt:at}];},at],[()=>{},"2027-01-02T05:00:00Z"],[()=>{},"2027-12-16T09:00:00Z"]]){
    const v=structuredClone(f),s=v.sections[0];mutate(s);const safe=structuredClone(s);
    assert.equal(applyStemmemyrenVanngym141("no",v,s,entry,time),false);assert.deepEqual(s,safe);
  }
  const summer=structuredClone(f);assert.equal(applyStemmemyrenVanngym141("no",summer,summer.sections[0],entry,"2027-06-01T10:00:00Z"),true);assert.equal(summer.sections[0].schedules.length,1);assert.equal(summer.sections[0].schedules[0].validFrom,"2027-09-01");
});
test("whole no catalogue publishes exact schedule links without native fetch on reviewed seed",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===id).sections[0];assert.equal(s.schedules.length,2);assert.equal(s.amenities.classes.available,true);
});
