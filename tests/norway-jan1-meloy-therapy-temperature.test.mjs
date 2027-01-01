import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-meloy-fritidsbad",at="2027-01-01T07:30:00Z";
const [review]=nordicPoolReviews.get(id),source={url:review.url,checkedAt:review.checkedAt};
test("Municipal Meløy profiling source reports approximate 34°C only for the existing 12.5 m therapy pool",async()=>{
 const c=structuredClone(catalogue),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(review));assert.ok(route);
 assert.equal(recordNordicPoolReview(s,review,source),true);
 assert.deepEqual(s.pools,before.pools.map(p=>p.name==="12.5 m basseng"?{...p,temperatureApproximate:34,temperatureSource:source}:p));
 assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
 for(const key of ["hours","notices","exceptions","admission","amenities","poolCount"])assert.deepEqual(s[key],before[key]);
 validateMarketCatalogue("no",c,true);
 assert.equal(recordNordicPoolReview(s,review,source),false);
 const changed=structuredClone(before);changed.pools.find(p=>p.name==="12.5 m basseng").length=10;
 assert.equal(recordNordicPoolReview(changed,review,source),false);
 assert.throws(()=>applyNordicReviewedArticle(route,structuredClone(before),"<h2>Other venue</h2><p>"+review.pools[0].proof+"</p>",at));
 if(process.env.VOLTURA_LIVE_NORWAY){const r=await fetch(review.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.ok(r.ok);
  const a=reviewedArticleFingerprint(await r.text(),review.url);assert.equal(a.digest,review.digest);assert.ok(a.text.includes(review.pools[0].proof));}
});
