import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianPublicGym117Reviews,matchesNorwegianPublicGym117} from "../scripts/norwegian-public-gym-117.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-kulturbadet-sandnessjoen","no-boler-bad","no-kjenn-folkebad","no-fjellhamar","no-nannestad-svommehall","no-ulsteinbadet","no-toyenbadet"];
const source=r=>({url:r.url,checkedAt:r.checkedAt});
const target=(c,id)=>c.facilities.find(f=>f.id===id).sections[0];
const before="2027-01-01T19:21:29.000Z",at="2027-01-01T20:30:00.000Z";
const expected=r=>({available:false,source:source(r),validTo:"2027-06-30",guidance:r.amenityGuidance.gym});
async function verify(c){
 assert.deepEqual(norwegianPublicGym117Reviews.map(r=>r.sectionId).sort(),[...ids].sort());
 applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
 const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
 for(const r of norwegianPublicGym117Reviews){
  const s=target(c,r.sectionId);assert.deepEqual(s.amenities.gym,{available:null},r.sectionId);
  assert.equal(matchesNorwegianPublicGym117(s,r,r.amenities.gym),true);
  for(const mutate of [x=>x.address="Wrong facility",x=>x.name="Wrong name",x=>x.website="https://invalid.example/",x=>x.reservationOnly=!x.reservationOnly,x=>x.environment="outdoor",x=>x.amenities.gym={available:true,source:{url:"https://example.com/independent",checkedAt:at}},x=>x.amenities.gym={available:false,source:{url:"https://example.com/independent",checkedAt:at}}]){
   const x=structuredClone(s);mutate(x);const prev=structuredClone(x);assert.equal(recordNordicVisitorFacts(x,r,source(r)),false,r.sectionId);assert.deepEqual(x,prev);
  }
  for(const proof of [{url:"https://example.com/wrong",checkedAt:r.checkedAt},{url:r.url,checkedAt:before},{url:r.url,checkedAt:r.until}]){
   const x=structuredClone(s);assert.equal(recordNordicVisitorFacts(x,r,proof),false,r.sectionId);assert.deepEqual(x,s);
  }
  for(const edit of [v=>v.digest="0".repeat(64),v=>v.amenityGuidance.gym="Unverified",v=>v.checkedAt=before]){
   const rr=structuredClone(r),x=structuredClone(s);edit(rr);assert.equal(recordNordicVisitorFacts(x,rr,source(rr)),false,r.sectionId);assert.deepEqual(x,s);
  }
 }
 applyReviewedSections(c,catalogue,at);
 for(const r of norwegianPublicGym117Reviews){const s=target(c,r.sectionId),p=target(old,r.sectionId);p.amenities.gym=expected(r);assert.deepEqual(s,p);assert.equal(documentedAmenity(s,"gym","2027-07-01").available,null);}
 assert.deepEqual(c.facilities,old.facilities);
 applyReviewedSections(c,catalogue,at);assert.deepEqual(c.facilities,old.facilities);
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),ids.map(id=>id+"|gym").sort());
 assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);validateMarketCatalogue("no",c,true);
}
test("Seven exact public bath gym scopes preserve independent and adjacent evidence",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual111 exact seven scoped gym closures only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
