import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-sorlandsbadet",at="2027-01-01T07:30:00Z";
const [prior,review]=nordicPoolReviews.get(id),source={url:review.url,checkedAt:review.checkedAt};
test("Region Lister nominal wellness water temperature preserves measured inventory and does not infer a temperature for other pools",async()=>{
 const c=structuredClone(catalogue),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
 s.pools=structuredClone(prior.geometryPrior);
 s.sources.poolMeasurements=structuredClone(prior.geometryPriorSource);
 assert.equal(recordNordicPoolReview(s,prior,{url:prior.url,checkedAt:prior.checkedAt}),true);
 const before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(review));assert.ok(route);
 assert.equal(recordNordicPoolReview(s,review,source),true);
 assert.deepEqual(s.pools,before.pools.map(p=>p.name==="Velværebasseng"?{...p,temperatureApproximate:34,temperatureSource:source}:p));
 assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
 for(const key of ["hours","notices","exceptions","admission","amenities","poolCount"])assert.deepEqual(s[key],before[key]);
 validateMarketCatalogue("no",c,true);
 assert.equal(recordNordicPoolReview(s,review,source),false);
 const changed=structuredClone(before);changed.pools.find(p=>p.name==="Velværebasseng").name="Other";
 assert.equal(recordNordicPoolReview(changed,review,source),false);
 assert.throws(()=>applyNordicReviewedArticle(route,structuredClone(before),"<h2>Other venue</h2><p>"+review.pools[0].proof+"</p>",at));
 if(process.env.VOLTURA_LIVE_NORWAY){const r=await fetch(review.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.ok(r.ok);
  const a=reviewedArticleFingerprint(await r.text(),review.url);assert.equal(a.digest,review.digest);assert.ok(a.text.includes(review.pools[0].proof));assert.ok(a.text.includes("Velvære Oppvarmet basseng, to badstuer og kaldkulp med sjøvann fra Rosfjorden."));}
});
