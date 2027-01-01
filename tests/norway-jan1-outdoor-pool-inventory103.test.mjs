import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOutdoorPoolReviews} from "../scripts/norwegian-outdoor-pool-inventory.mjs";
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const at="2027-01-01T14:48:00Z",expiry="2027-06-30T22:00:00Z",beforeAt="2027-01-01T14:23:57.082Z";
const positive=norwegianVisitorReviews.find(r=>r.sectionId==="no-bo-sommerland"&&r.amenities?.hotTub);
const historicalOutdoor=norwegianOutdoorPoolReviews.filter(r=>Date.parse(r.checkedAt)<=Date.parse(at));
assert.deepEqual(historicalOutdoor.map(r=>r.sectionId).sort(),["no-gamlingen","no-nordnes-sjobad"]);
const rules=[...historicalOutdoor,positive];
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c){
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];
  applyNordicVisitorReview("no",f,s,{facility:f,section:s},beforeAt);
  assert.deepEqual(s.amenities.hotTub,{available:null},r.sectionId);
 }
 const beforeHealth=await collectionHealth(c,new Date(at));
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:f,section:s},old=structuredClone(s);
  const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(p,r.sectionId);
  assert.ok(applyNordicVisitorReview("no",f,s,entry,at),r.sectionId);
  const answer={available:r===positive,source:src(r),...(r===positive?{}:{validTo:"2027-06-30"}),guidance:r.amenityGuidance.hotTub};
  old.amenities.hotTub=answer;assert.deepEqual(s,old);
  assert.equal(applyNordicVisitorReview("no",f,s,entry,at),false);
  assert.equal(recordNordicVisitorFacts(s,r,src(r)),false);
  assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
  const other=structuredClone(f);other.sections[0].address+=" wrong";assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.rules.includes(r)));
  if(r!==positive){
   assert.equal(documentedAmenity(s,"hotTub","2027-06-30").available,false);
   assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
   assert.ok(!nordicReviewedArticles("no",f,expiry,true).some(p=>p.rules.includes(r)));
   for(const mutate of [
    x=>x.pools.push({name:"New hot tub",temperature:36}),
    x=>x.pools[0].name="Other basin",
    x=>delete x.pools[0].temperatureSource,
    x=>x.pools[0].temperatureSource.url="https://invalid.example/",
    x=>x.pools.pop(),
    x=>x.address="Other address",
    x=>x.environment="indoor",
    x=>x.poolCount=99,
    x=>x.reservationOnly=true
   ]){
    const t=structuredClone(s);t.amenities.hotTub={available:null};mutate(t);
    const saved=structuredClone(t);assert.equal(recordNordicVisitorFacts(t,r,src(r)),false);assert.deepEqual(t,saved);
   }
   const blank=structuredClone(s);blank.amenities.hotTub={available:null};
   assert.equal(recordNordicVisitorFacts(blank,r,{url:r.url,checkedAt:expiry},true),false);
   assert.equal(recordNordicVisitorFacts(blank,{...r,digest:"0".repeat(64)},src(r)),false);
   const independent={available:true,source:{url:"https://other.invalid",checkedAt:at}};
   blank.amenities.hotTub=independent;
   assert.equal(recordNordicVisitorFacts(blank,r,src(r)),false);assert.deepEqual(blank.amenities.hotTub,independent);
  }
 }
 const afterHealth=await collectionHealth(c,new Date(at)),atExpiry=await collectionHealth(c,new Date("2027-07-01T12:00:00Z"));
 const key=q=>q.section+"|"+q.field;
 const beforeKeys=new Set(beforeHealth.queue.map(key)),afterKeys=new Set(afterHealth.queue.map(key));
 assert.deepEqual([...beforeKeys].filter(k=>!afterKeys.has(k)).sort(),rules.map(r=>r.sectionId+"|hotTub").sort());
 assert.deepEqual([...afterKeys].filter(k=>!beforeKeys.has(k)),[]);
 for(const r of historicalOutdoor)assert.ok(atExpiry.queue.some(q=>q.section===r.sectionId&&q.field==="hotTub"));
 for(const r of rules){
  const p=beforeHealth.registry.find(row=>row.section===r.sectionId),q=afterHealth.registry.find(row=>row.section===r.sectionId);
  assert.equal(p.status,q.status);assert.deepEqual(p.sources.filter(s=>s.field==="venue"),q.sources.filter(s=>s.field==="venue"));
 }
 validateMarketCatalogue("no",c,true);
}
test("Three exact outdoor warm-whirlpool answers preserve ordinary warm child pools and scoped seasonal tubs",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual three independently unanswered outdoor hotTub fields",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
