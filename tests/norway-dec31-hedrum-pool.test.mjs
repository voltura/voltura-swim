import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";

test("Hedrum's current teaching provider describes its exact school pool, not another course venue",()=>{
  const id="no-hedrum-svommehall",rule=nordicPoolReviews.get(id)[0],checkedAt="2026-12-31T12:56:00Z";
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
  const page=nordicReviewedArticles("no",f,checkedAt,true).find(p=>p.rules.includes(rule));assert.ok(page);
  const html="<title>Course venues</title><article><h1>Hedrum</h1><p>Pool details</p></article>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  applyNordicReviewedArticle(synthetic,s,html,checkedAt);
  assert.deepEqual(s.pools.map(p=>[p.length,p.depth,p.temperature]),[[12.5,[0.9,1.8],[28,28]]]);
  assert.equal(s.pools[0].lanes,undefined);
  assert.equal(s.pools[0].temperatureSource.url,rule.url);
  for(const key of ["hours","exceptions","admission","booking","amenities"]) assert.deepEqual(s[key],before[key]);
  const wrong=structuredClone(f);wrong.sections[0].address="Other school";
  assert.ok(!nordicReviewedArticles("no",wrong,checkedAt,true).some(p=>p.rules.includes(rule)));
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("Hedrum","Brunla"),checkedAt),/Operator article changed/u);
});
