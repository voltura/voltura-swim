import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-01T15:17:00Z",beforeAt="2027-01-01T14:48:46.880Z";
const ids=["no-elvetangenbadet","no-lambertseter-bad"];
const rules=ids.map(id=>norwegianVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.gym));
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c){
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections.find(s=>s.id===r.sectionId);
  applyNordicVisitorReview("no",f,s,{facility:f,section:s},beforeAt);
  assert.deepEqual(s.amenities.gym,{available:null},r.sectionId);
 }
 const beforeHealth=await collectionHealth(c,new Date(at));
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections.find(s=>s.id===r.sectionId),entry={facility:f,section:s},old=structuredClone(s);
  const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(p,r.sectionId);
  assert.ok(applyNordicVisitorReview("no",f,s,entry,at),r.sectionId);
  old.amenities.gym={available:true,source:src(r),guidance:r.amenityGuidance.gym};assert.deepEqual(s,old);
  assert.equal(applyNordicVisitorReview("no",f,s,entry,at),false);
  assert.equal(recordNordicVisitorFacts(s,r,src(r)),false);
  assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
  const other=structuredClone(f);other.sections.find(s=>s.id===r.sectionId).address+=" wrong";assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.rules.includes(r)));
  const independent={available:false,source:{url:"https://other.invalid",checkedAt:at}};
  const blank=structuredClone(s);blank.amenities.gym=independent;
  assert.equal(recordNordicVisitorFacts(blank,r,src(r)),false);assert.deepEqual(blank.amenities.gym,independent);
 }
 const afterHealth=await collectionHealth(c,new Date(at));
 const key=q=>q.section+"|"+q.field;
 const beforeKeys=new Set(beforeHealth.queue.map(key)),afterKeys=new Set(afterHealth.queue.map(key));
 assert.deepEqual([...beforeKeys].filter(k=>!afterKeys.has(k)).sort(),ids.map(id=>id+"|gym").sort());
 assert.deepEqual([...afterKeys].filter(k=>!beforeKeys.has(k)),[]);
 for(const r of rules){
  const p=beforeHealth.registry.find(row=>row.section===r.sectionId),q=afterHealth.registry.find(row=>row.section===r.sectionId);
  assert.equal(p.status,q.status);assert.deepEqual(p.sources.filter(s=>s.field==="venue"),q.sources.filter(s=>s.field==="venue"));
 }
 validateMarketCatalogue("no",c,true);
}
test("Current same-building member gym offers preserve independent swimming facts",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual outstanding scoped same-building gyms",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact membership articles remain unchanged",async()=>{
 for(const r of rules){const raw=await fetchNordicSource(r.url,{retries:0}),f=reviewedArticleFingerprint(raw,r.url);assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.amenities.gym));}
});
