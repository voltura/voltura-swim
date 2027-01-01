import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-lambertseter-bad",rule=nordicVisitorReviews.get(id).find(r=>r.url.endsWith("/dugnad-konkurranseavdelingen/"));
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),at="2027-01-01T10:00:00Z";
function verify(f){
  const s=f.sections[0],before=structuredClone(s);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  assert.ok(isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
  assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  assert.equal(s.amenities.cafe.available,true);assert.match(s.amenities.cafe.guidance,/publikumsbading i helgene.*ikke bekreftet/);
  before.amenities.cafe=structuredClone(s.amenities.cafe);
  before.visit=structuredClone(s.visit);before.sources=structuredClone(s.sources);assert.deepEqual(s,before);
}
test("Weekend public swimming cafeteria is a separate operator-backed venue service",()=>{
  verify(seed());const f=seed(),s=f.sections[0];s.address="Annet bad";assert.ok(!isNordicReviewDestination("no",f,s,{facility:seed(),section:seed().sections[0]},rule,at));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Lambertseter visitor service leaves pricing, pool and opening information unchanged",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id);
  assert.equal(f.sections[0].amenities.cafe,undefined);verify(f);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live club's weekend public cafeteria and current public calendar remain exact",async()=>{
  for(const [url,digest] of [[rule.url,rule.digest],[rule.website,"7c20b3efc3ab58b32c9481fca62b9c33af32ea7efba759b06f64a015a853d9c1"]]){
    const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(12000)});assert.equal(r.status,200);
    assert.equal(reviewedArticleFingerprint(await r.text(),url).digest,digest);
  }
});
