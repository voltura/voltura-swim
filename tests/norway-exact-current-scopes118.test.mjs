import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianScoped118Reviews} from "../scripts/norwegian-scoped-physical118.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
// Isolate the exact Kippermoen edition before later independent scopes.
const before="2027-01-01T19:51:50Z",at="2027-01-01T19:52:10Z";
const target=(c,id)=>c.facilities.find(f=>f.id===id).sections[0],source=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c){
 assert.deepEqual(norwegianScoped118Reviews.map(r=>[r.sectionId,...Object.keys(r.amenities)]),[["no-kippermoen-idrettssenter","gym"]]);
 applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
 const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
 for(const r of norwegianScoped118Reviews){
  const s=target(c,r.sectionId),[key]=Object.keys(r.amenities);
  assert.equal(s.amenities[key]?.available??null,null,r.sectionId+" "+JSON.stringify(s.amenities[key]));
  for(const mutate of [x=>x.address="Wrong facility",x=>x.name="Wrong name",x=>x.website="https://invalid.example/",x=>x.environment="outdoor",x=>x.reservationOnly=true,x=>x.amenities[key]={available:true,source:{url:"https://example.com/independent",checkedAt:at}},x=>x.amenities[key]={available:false,source:{url:"https://example.com/independent",checkedAt:at}}]){
   const x=structuredClone(s);mutate(x);const prev=structuredClone(x);
   assert.equal(recordNordicVisitorFacts(x,r,source(r)),false,r.sectionId);assert.deepEqual(x,prev);
  }
  for(const receipt of [{url:"https://example.com/wrong",checkedAt:r.checkedAt},{url:r.url,checkedAt:before},{url:r.url,checkedAt:r.until}]){
   const x=structuredClone(s);assert.equal(recordNordicVisitorFacts(x,r,receipt),false);assert.deepEqual(x,s);
  }
  const changed=structuredClone(r),x=structuredClone(s);changed.digest="0".repeat(64);assert.equal(recordNordicVisitorFacts(x,changed,source(r)),false);assert.deepEqual(x,s);
 }
 applyReviewedSections(c,catalogue,at);
 for(const r of norwegianScoped118Reviews){const s=target(c,r.sectionId),p=target(old,r.sectionId),[key]=Object.keys(r.amenities);p.amenities[key]={available:false,source:source(r),validTo:r.validTo,guidance:r.amenityGuidance[key]};assert.deepEqual(s,p);assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);}
 assert.deepEqual(c.facilities,old.facilities);
 applyReviewedSections(c,catalogue,at);assert.deepEqual(c.facilities,old.facilities);
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),["no-kippermoen-idrettssenter|gym"]);
 assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);validateMarketCatalogue("no",c,true);
}
test("Exact Kippermoen gym scope preserves rentable training rooms",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual111 exact Kippermoen gym question only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
