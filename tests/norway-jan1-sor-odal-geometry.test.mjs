import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianPoolReviews} from "../scripts/norwegian-pool-reviews.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-sor-odal-svommehall", [old,rule]=norwegianPoolReviews.filter(r=>r.sectionId===id);
const at="2027-01-01T10:36:00Z", source={url:rule.url,checkedAt:rule.checkedAt};
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
function verify(s){
  const before=structuredClone(s);
  assert.ok(recordNordicPoolReview(s,rule,source));
  assert.deepEqual(s.pools,[{...before.pools[0],length:25,width:12.5,depth:[0.9,2.35]}]);
  before.pools=structuredClone(s.pools);before.sources.poolMeasurements=source;
  assert.deepEqual(s,before);
  assert.ok(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:at},true));
  assert.deepEqual(s.pools,before.pools);
}
test("Sør-Odal exact main pool geometry extends reviewed clean seed and never changes other basins",()=>{
  const f=seed(),s=f.sections[0];
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
  assert.ok(recordNordicPoolReview(s,old,{url:old.url,checkedAt:old.checkedAt}));
  const wrong=structuredClone(s); wrong.pools[0].length=24; assert.ok(!recordNordicPoolReview(wrong,rule,source));
  const other=structuredClone(s); other.address="Skarnes helsesenter"; assert.ok(!recordNordicPoolReview(other,rule,source));
  const unrelated=structuredClone(s); unrelated.sources.poolMeasurements.url="https://example.org/"; assert.ok(!recordNordicPoolReview(unrelated,rule,source));
  const advanced=structuredClone(s);advanced.sources.poolMeasurements.checkedAt="2027-01-01T00:16:50.876Z";verify(advanced);
  verify(s);
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Sør-Odal geometry preserves admission, clocks, notices and independent facts",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  verify(s);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact city object supplies published width and depth",async()=>{
  const r=await fetch(rule.url,{redirect:"error",signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);
  assert.equal(reviewedArticleFingerprint(await r.text(),rule.url).digest,rule.digest);
});
