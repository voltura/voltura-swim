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
const id="no-naeroysund-arena-svommehall",at="2027-01-01T14:55:48.638Z",expiry="2027-06-30T22:00:00Z",beforeAt="2027-01-01T14:53:13.216Z";
const r=norwegianVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.gym);
const src={url:r.url,checkedAt:r.checkedAt};
async function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),entry={facility:f,section:s};
 applyNordicVisitorReview("no",f,s,entry,beforeAt);
 assert.deepEqual(s.amenities.gym,{available:null});
 const beforeHealth=await collectionHealth(c,new Date(at)),old=structuredClone(s);
 const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(p);
 assert.ok(applyNordicVisitorReview("no",f,s,entry,at));
 old.amenities.gym={available:false,source:src,validTo:"2027-06-30",guidance:r.amenityGuidance.gym};assert.deepEqual(s,old);
 assert.equal(applyNordicVisitorReview("no",f,s,entry,at),false);
 assert.equal(recordNordicVisitorFacts(s,r,src),false);
 assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
 assert.equal(documentedAmenity(s,"gym","2027-06-30").available,false);
 assert.equal(documentedAmenity(s,"gym","2027-07-01").available,null);
 assert.ok(!nordicReviewedArticles("no",f,expiry,true).some(p=>p.rules.includes(r)));
 for(const mutate of [x=>x.address="Other address",x=>x.website="https://other.invalid/",x=>x.name="Other",x=>x.environment="outdoor",x=>x.reservationOnly=true]){
   const t=structuredClone(s);t.amenities.gym={available:null};mutate(t);
   const saved=structuredClone(t);assert.equal(recordNordicVisitorFacts(t,r,src),false);assert.deepEqual(t,saved);
 }
 const blank=structuredClone(s);blank.amenities.gym={available:null};
 assert.equal(recordNordicVisitorFacts(blank,r,{url:r.url,checkedAt:expiry},true),false);
 assert.equal(recordNordicVisitorFacts(blank,{...r,digest:"0".repeat(64)},src),false);
 const independent={available:true,source:{url:"https://other.invalid",checkedAt:at}};
 blank.amenities.gym=independent;
 assert.equal(recordNordicVisitorFacts(blank,r,src),false);assert.deepEqual(blank.amenities.gym,independent);
 const afterHealth=await collectionHealth(c,new Date(at)),atExpiry=await collectionHealth(c,new Date("2027-07-01T12:00:00Z"));
 const key=q=>q.section+"|"+q.field;
 const beforeKeys=new Set(beforeHealth.queue.map(key)),afterKeys=new Set(afterHealth.queue.map(key));
 assert.deepEqual([...beforeKeys].filter(k=>!afterKeys.has(k)),[id+"|gym"]);
 assert.deepEqual([...afterKeys].filter(k=>!beforeKeys.has(k)),[]);
 assert.ok(atExpiry.queue.some(q=>q.section===id&&q.field==="gym"));
 const a=beforeHealth.registry.find(row=>row.section===id),b=afterHealth.registry.find(row=>row.section===id);
 assert.equal(a.status,b.status);assert.deepEqual(a.sources.filter(s=>s.field==="venue"),b.sources.filter(s=>s.field==="venue"));
 validateMarketCatalogue("no",c,true);
}
test("Nærøysund ordinary public gym distinct from grouped strength-room rental and youth club",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Nærøysund scoped ordinary gym question closes",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact complete Nærøysund public facility inventory",async()=>{
 const raw=await fetchNordicSource(r.url,{retries:0}),f=reviewedArticleFingerprint(raw,r.url);assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.amenities.gym));
});
