import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianPoolReviews } from "../scripts/norwegian-pool-reviews.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const expected = new Map([
  ["no-garnes",{width:8,depth:[1,3.1]}],
  ["no-slatthaughallen",{depth:[0.9,1.8]}],
  ["no-stemmemyren-svommehall",{depth:[1,2]}],
  ["no-astveit-svommehall",{depth:[1.15,1.55]}],
]);
const geometryUrl="https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller";
const all=norwegianPoolReviews.filter(r=>expected.has(r.sectionId));
const rules=all.filter(r=>r.url===geometryUrl);
const later=all.filter(r=>r.url!==geometryUrl);

const at="2027-01-01T11:19:00Z";
function verify(c){
 assert.equal(rules.length,4);
 assert.deepEqual(rules.map(r=>r.sectionId).sort(),[...expected.keys()].sort());
 assert.deepEqual(later.map(r=>[r.sectionId,r.url,r.checkedAt,r.pools[0].temperatureApproximate]),[
  ["no-astveit-svommehall","https://www.medley.no/dokumenter/innbydelser/2027/Januar/20270109AstveitSKFredagsmedleypAenlOrdag_5friI.pdf","2027-01-01T13:43:34.969Z",27],
  ["no-slatthaughallen","https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205DelfanaDelfanaMini-cupI.pdf","2027-01-01T13:47:18.659Z",27],
 ]);
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],before=structuredClone(s);
  const a=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(a,r.sectionId);
  const source={url:r.url,checkedAt:r.checkedAt};
  assert.ok(recordNordicPoolReview(s,r,source),r.sectionId);
  Object.assign(before.pools[0],expected.get(r.sectionId));
  before.sources.poolMeasurements=source;
  assert.deepEqual(s,before);
  assert.throws(()=>applyNordicReviewedArticle(a,s,"<main>25 m</main>",at));
  assert.equal(recordNordicPoolReview(s,r,source),false);
  assert.ok(recordNordicPoolReview(s,r,{url:r.url,checkedAt:at},true));
  before.sources.poolMeasurements.checkedAt=at;
  assert.deepEqual(s,before);
 }
 validateMarketCatalogue("no",c,true);
}
test("Four Bergen municipal pools retain exact existing facts and receive only published measured geometry",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual market replay preserves prices, hours and independent facts",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact city source still identifies each named hall and measurement",async()=>{
 const response=await fetch(rules[0].url,{redirect:"error",signal:AbortSignal.timeout(15000)});
 assert.equal(response.status,200);const f=reviewedArticleFingerprint(await response.text(),rules[0].url);
 for(const r of rules){assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.pools[0].proof));}
});
