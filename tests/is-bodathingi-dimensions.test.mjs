import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandOperatorPools } from "../scripts/iceland-operator-reviews.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";

const rule=icelandOperatorPools.find(r=>r.sectionId==="is-sundlaugin-bodathingi");
const now=new Date("2026-12-31T16:56:30Z");
function fixture(){
 const facility=structuredClone(catalogue.facilities.find(f=>f.id===rule.sectionId));
 const section=facility.sections[0];
 return {facility,section};
}
test("Boðaþing linked instructor gives exact 12 x 6 m pool; do not broaden access or replace independent measurements",async()=>{
 const {facility,section}=fixture(),checkedAt=now.toISOString(),source={url:rule.url,checkedAt};
 assert.ok(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url)?.rules.includes(rule));
 const prior=structuredClone(section);
 assert.equal(recordNordicPoolReview(section,rule,source,true),true);
 assert.deepEqual(section.pools,[{name:"Innilaug",kind:"leisure",length:12,width:6}]);
 assert.deepEqual(section.hours,prior.hours);
 assert.deepEqual(section.visit,prior.visit);
 const health=await collectionHealth({...catalogue,facilities:[facility]},now);
 assert.ok(!health.queue.some(x=>x.facility===facility.id&&x.field==="dimensions"));
 prior.sources.poolMeasurements={url:"https://example.org/independent",checkedAt};
 assert.equal(recordNordicPoolReview(prior,rule,source,true),false);
});
test("live instructor identifies the pool and exact dimensions",{skip:process.env.IS_BODATHINGI_DIMENSIONS_LIVE!=="1"},async()=>{
 const {facility,section}=fixture(),checkedAt=new Date().toISOString();
 const response=await fetch(rule.url,{signal:AbortSignal.timeout(20000)});
 assert.equal(response.status,200);assert.equal(response.url,rule.url);
 const html=await response.text(),article=reviewedArticleFingerprint(html,rule.url);
 assert.equal(article.digest,rule.digest);
 assert.ok(article.text.includes("Sundlaugin, Hrafnistu í Kópavogi, Boðaþingi."));
 assert.ok(article.text.includes(rule.pools[0].proof));
 applyNordicReviewedArticle(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url),section,html,checkedAt);
 assert.deepEqual(section.pools,[{name:"Innilaug",kind:"leisure",length:12,width:6}]);
});
