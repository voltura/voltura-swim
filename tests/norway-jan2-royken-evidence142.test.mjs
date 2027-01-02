import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyRoykenEvidence142,roykenEvidence142 as r} from "../scripts/norwegian-royken-evidence142.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T09:30:00Z",f=seed.facilities.find(x=>x.id===r.sectionId),entry={facility:f,section:f.sections[0]};
test("Røykenbadet exact public shared entrance and documented additive physical geometry",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(applyRoykenEvidence142("no",v,s,entry,at),true);
 assert.deepEqual(s.amenities.accessible,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
 assert.match(r.guidance,/selvstendig overføring er ikke bekreftet/);
 assert.equal(s.pools[0].width,12.5);assert.deepEqual(s.pools[0].depth,[1.35,1.8]);assert.deepEqual(s.pools[1].depth,[0.9,1.6]);assert.deepEqual(s.pools[4].depth,[3.8,3.8]);assert.equal(s.pools[2].depth,undefined);
 before.pools[0].width=12.5;before.pools[0].depth=[1.35,1.8];before.pools[1].depth=[0.9,1.6];before.pools[4].depth=[3.8,3.8];
 before.sources.poolMeasurements=s.sources.poolMeasurements;before.amenities.accessible=s.amenities.accessible;before.visit=s.visit;assert.deepEqual(s,before);
 assert.equal(applyRoykenEvidence142("no",v,s,entry,at),false);
});
test("reject wrong identity, prior independent access and geometry, and early/expired access",()=>{
 for(const [mutate,time] of [[(v,s)=>{s.address="Other address";},at],[(v,s)=>{s.location=[0,0];},at],[()=>{},"2027-01-02T05:00:00Z"]]){
  const v=structuredClone(f),s=v.sections[0];mutate(v,s);const before=structuredClone(s);assert.equal(applyRoykenEvidence142("no",v,s,entry,time),false);assert.deepEqual(s,before);
 }
 const v=structuredClone(f),s=v.sections[0];s.amenities.accessible={available:false,source:{url:r.website,checkedAt:at}};s.pools[0].width=10;const before=structuredClone(s);assert.equal(applyRoykenEvidence142("no",v,s,entry,at),false);assert.deepEqual(s,before);
 const expired=structuredClone(f),es=expired.sections[0];assert.equal(applyRoykenEvidence142("no",expired,es,entry,"2027-07-01T10:00:00Z"),true);assert.equal(es.amenities.accessible,undefined);
});
test("whole static review applies the exact same scoped section",async()=>{
 const actual=await refreshNordicCatalogue(structuredClone(seed),{now:new Date(at),reviewedSeed:seed,report:()=>{},canStartSource:()=>false,fetchImpl:()=>{throw Error("unexpected fetch")},download:()=>{throw Error("unexpected download")}});
 validateMarketCatalogue("no",actual,true);const s=actual.facilities.find(x=>x.id===r.sectionId).sections[0];assert.equal(s.amenities.accessible.available,true);assert.equal(s.amenities.accessible.validTo,"2027-06-30");assert.ok(s.visit.links.some(x=>x.url===r.shared.url));assert.equal(s.pools[0].width,12.5);
});
