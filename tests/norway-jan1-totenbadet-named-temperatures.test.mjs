import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-totenbadet",at="2027-01-01T07:26:00Z";
const [prior,tjernet,kulpen]=nordicPoolReviews.get(id), source=r=>({url:r.url,checkedAt:r.checkedAt});
test("Two named Totenbadet activity pools keep independent temperatures without reassigning lap geometry or inventing hot tubs",async()=>{
 const c=structuredClone(catalogue),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
 assert.equal(recordNordicPoolReview(s,prior,source(prior)),true);
 const before=structuredClone(s);
 assert.equal(recordNordicPoolReview(s,kulpen,source(kulpen)),false);
 for(const r of [tjernet,kulpen]){
  const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(route);
  assert.throws(()=>applyNordicReviewedArticle(route,structuredClone(s),"<h2>Other venue</h2><p>"+r.pools[0].proof+"</p>",at));
  assert.equal(recordNordicPoolReview(s,r,source(r)),true);
  assert.equal(recordNordicPoolReview(s,r,source(r)),false);
  if(process.env.VOLTURA_LIVE_NORWAY){const res=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.ok(res.ok);
   const a=reviewedArticleFingerprint(await res.text(),r.url);assert.equal(a.digest,r.digest);assert.ok(a.text.includes(r.pools[0].proof));}
 }
 assert.deepEqual(s.pools,[...before.pools,
   {name:"Tjernet",kind:"leisure",temperatureApproximate:35,temperatureSource:source(tjernet)},
   {name:"Kulpen",kind:"leisure",temperatureApproximate:35,temperatureSource:source(kulpen)}]);
 assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
 for(const key of ["hours","notices","exceptions","admission","amenities","poolCount"])assert.deepEqual(s[key],before[key]);
 validateMarketCatalogue("no",c,true);
});
