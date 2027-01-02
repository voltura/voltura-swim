import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNorwegianOrdinaryAbsence131,norwegianOrdinaryAbsence131} from "../scripts/norwegian-ordinary-pool-absence131.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T04:00:00Z";
function fixture(id){const original=seed.facilities.find(f=>f.id===id),f=structuredClone(original);return {f,s:f.sections[0],entry:{facility:original,section:original.sections[0]}};}
test("complete verified ordinary public inventories exclude only standalone warm whirlpools, preserving all independent pool facts",()=>{
 for(const r of norwegianOrdinaryAbsence131){
  const {f,s,entry}=fixture(r.sectionId),before=structuredClone(s);
  assert.equal(applyNorwegianOrdinaryAbsence131("no",f,s,entry,at),true,r.sectionId);
  assert.deepEqual(s.amenities.hotTub,{available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
  const c=structuredClone(s);c.amenities.hotTub=before.amenities.hotTub;c.visit=before.visit;assert.deepEqual(c,before);
  assert.ok(before.visit.notes.every(n=>s.visit.notes.includes(n)));assert.match(r.guidance,/integrerte massasjedyser/u);
  assert.equal(applyNorwegianOrdinaryAbsence131("no",f,s,entry,at),false);
  for(const mode of ["early","expired","wrong-pin","other-body","independent-positive","different-source"]){
   const {f,s,entry}=fixture(r.sectionId);let time=at;
   if(mode==="early")time=new Date(Date.parse(r.checkedAt)-1).toISOString();
   if(mode==="expired")time="2027-06-30T22:00:00Z";
   if(mode==="wrong-pin")s.location=[0,0];
   if(mode==="other-body")s.pools.push({name:"New pool"});
   if(mode==="independent-positive")s.amenities.hotTub={available:true,source:{url:"https://example.org/verified",checkedAt:at}};
   if(mode==="different-source")s.sources.poolMeasurements.url="https://example.org/verified";
   const saved=structuredClone(s);assert.equal(applyNorwegianOrdinaryAbsence131("no",f,s,entry,time),false,mode);assert.deepEqual(s,saved);
  }
 }
});
test("production reviewed catalogue applies the two exact finite scoped negatives",()=>{
 const c=structuredClone(seed);applyReviewedSections(c,seed,at,()=>{});
 for(const r of norwegianOrdinaryAbsence131){const s=c.facilities.find(f=>f.id===r.sectionId).sections[0];assert.equal(s.amenities.hotTub.available,false,r.sectionId);}
 validateMarketCatalogue("no",c);
});
