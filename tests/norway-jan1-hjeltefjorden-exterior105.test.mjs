import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
const id="no-hjeltefjorden-arena-svommehall",at="2027-01-01T15:47:00Z",early="2027-01-01T15:25:39.168Z";
const r=norwegianVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.accessible&&r.amenities?.relaxArea);
async function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),entry={facility:f,section:s};
 applyNordicVisitorReview("no",f,s,entry,early);
 const before=structuredClone(s),beforeHealth=await collectionHealth(c,new Date(at));
 assert.equal(s.amenities.accessible?.available??null,null);assert.equal(s.amenities.relaxArea?.available??null,null);
 assert.ok(applyNordicVisitorReview("no",f,s,entry,at));
 for(const key of ["accessible","relaxArea"])before.amenities[key]={available:true,source:{url:r.url,checkedAt:r.checkedAt},guidance:r.amenityGuidance[key]};
 assert.deepEqual(s,before);
 assert.equal(applyNordicVisitorReview("no",f,s,entry,at),false);
 const pages=nordicReviewedArticles("no",f,at,true).filter(p=>p.rules.includes(r));assert.equal(pages.length,1);
 assert.throws(()=>applyNordicReviewedArticle(pages[0],s,"<main>Changed</main>",at));
 for(const mutate of [x=>x.address="Other address",x=>x.website="https://other.invalid/",x=>x.name="Other",x=>x.environment="outdoor",x=>x.reservationOnly=true]){
   const g=structuredClone(f),v=g.sections.find(s=>s.id===id);v.amenities.accessible={available:null};v.amenities.relaxArea={available:null};mutate(v);
   const saved=structuredClone(v);applyNordicVisitorReview("no",g,v,{facility:g,section:v},at);assert.deepEqual(v.amenities,saved.amenities);
 }
 const afterHealth=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field;
 const beforeKeys=new Set(beforeHealth.queue.map(key)),afterKeys=new Set(afterHealth.queue.map(key));
 assert.deepEqual([...beforeKeys].filter(k=>!afterKeys.has(k)).sort(),[id+"|accessible",id+"|relaxArea"]);
 assert.deepEqual([...afterKeys].filter(k=>!beforeKeys.has(k)),[]);
 const a=beforeHealth.registry.find(r=>r.section===id),b=afterHealth.registry.find(r=>r.section===id);
 assert.equal(a.status,b.status);assert.deepEqual(a.sources.filter(s=>s.field==="venue"),b.sources.filter(s=>s.field==="venue"));
 validateMarketCatalogue("no",c,true);
}
test("Hjeltefjorden shared completed exterior route and seating only",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Hjeltefjorden two genuine unresolved scopes",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact completed exterior route with seating",async()=>{
 const raw=await fetchNordicSource(r.url,{retries:0}),f=reviewedArticleFingerprint(raw,r.url);assert.equal(f.digest,r.digest);
 assert.ok(f.text.includes(r.amenities.accessible));assert.ok(f.text.includes(r.amenities.relaxArea));
 assert.ok(f.text.includes("På solskinnsdager er det være fint å sitte her og skue utover tjernet."));
});
