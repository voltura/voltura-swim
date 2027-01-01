import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const at="2027-01-01T15:47:00Z",beforeAt="2027-01-01T15:19:53.909Z";
const cases=[["no-vossabadet","babysim",true,"2027-01-31","2027-02-01"],
  ["no-vossabadet","gym",false,"2027-06-30","2027-07-01"],
  ["no-leknes-svommehall","divingTower",true],
  ["no-leknes-svommehall","relaxArea",true],
  ["no-fron-badeland","gym",false,"2027-06-30","2027-07-01"]].map(([id,key,available,validTo,after])=>{
    const r=norwegianVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.[key]&&r.checkedAt>beforeAt);
    assert.ok(r,id+":"+key);return{id,key,available,validTo,after,r};
  });
function applyAll(c,at){
 for(const id of new Set(cases.map(q=>q.id))){const f=c.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id);
   applyNordicVisitorReview("no",f,s,{facility:f,section:s},at);}
}
async function verify(c){
 applyAll(c,beforeAt);
 const beforeHealth=await collectionHealth(c,new Date(at)),prior=structuredClone(c);
 applyAll(c,at);
 for(const {id,key,available,validTo,after,r} of cases){
   const f=c.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),old=prior.facilities.find(f=>f.id===id).sections.find(s=>s.id===id);
   assert.equal(old.amenities[key]?.available??null,null,id+":"+key);
   old.amenities[key]={available,source:{url:r.url,checkedAt:r.checkedAt},...(validTo&&{validTo}),guidance:r.amenityGuidance[key]};
   const pages=nordicReviewedArticles("no",f,at,true).filter(p=>p.rules.includes(r));assert.equal(pages.length,1);
   assert.throws(()=>applyNordicReviewedArticle(pages[0],s,"<main>Changed</main>",at));
   if(validTo){
     assert.equal(documentedAmenity(s,key,validTo).available,available);
     assert.equal(documentedAmenity(s,key,after).available,null);
     assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
     for(const mutate of [x=>x.address="Other address",x=>x.website="https://other.invalid/",x=>x.name="Other",x=>x.environment="outdoor",x=>x.reservationOnly=true]){
       const t=structuredClone(s);t.amenities[key]={available:null};mutate(t);
       const saved=structuredClone(t);assert.equal(recordNordicVisitorFacts(t,r,{url:r.url,checkedAt:r.checkedAt}),false);assert.deepEqual(t,saved);
     }
     const expired=structuredClone(s);expired.amenities[key]={available:null};assert.equal(recordNordicVisitorFacts(expired,r,{url:r.url,checkedAt:r.until},true),false);
     assert.equal(recordNordicVisitorFacts(expired,{...r,digest:"0".repeat(64)},{url:r.url,checkedAt:r.checkedAt}),false);
     const independent={available:!available,source:{url:"https://other.invalid/",checkedAt:at}};
     expired.amenities[key]=independent;assert.equal(recordNordicVisitorFacts(expired,r,{url:r.url,checkedAt:r.checkedAt}),false);assert.deepEqual(expired.amenities[key],independent);
   }
 }
 assert.deepEqual(c,prior);
 const saved=structuredClone(c);applyAll(c,at);assert.deepEqual(c,saved);
 const afterHealth=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field;
 const beforeKeys=new Set(beforeHealth.queue.map(key)),afterKeys=new Set(afterHealth.queue.map(key));
 assert.deepEqual([...beforeKeys].filter(k=>!afterKeys.has(k)).sort(),cases.map(q=>q.id+"|"+q.key).sort());
 assert.deepEqual([...afterKeys].filter(k=>!beforeKeys.has(k)),[]);
 for(const id of new Set(cases.map(q=>q.id))){
   const a=beforeHealth.registry.find(r=>r.section===id),b=afterHealth.registry.find(r=>r.section===id);
   assert.equal(a.status,b.status);assert.deepEqual(a.sources.filter(s=>s.field==="venue"),b.sources.filter(s=>s.field==="venue"));
 }
 validateMarketCatalogue("no",c,true);
}
test("Voss, Lofoten and Fron exact independent questions preserve all other fields",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Voss, Lofoten and Fron five distinct unresolved questions",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact Voss, Lofoten and Fron primary wording and digest",async()=>{
 for(const {key,r} of cases){const raw=await fetchNordicSource(r.url,{retries:0}),f=reviewedArticleFingerprint(raw,r.url);assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.amenities[key]));}
});
