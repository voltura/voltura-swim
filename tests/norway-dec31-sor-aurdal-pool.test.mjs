import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";

test("Sør-Aurdal completed pool geometry and lane count have separate current municipal PDF evidence",()=>{
  const id="no-sor-aurdal-folkebad",rules=nordicPoolReviews.get(id),checkedAt="2026-12-31T12:57:20Z";
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
  assert.equal(rules.length,2);
  for(const rule of rules){
    const page=nordicReviewedArticles("no",f,checkedAt,true).find(p=>p.rules.includes(rule));assert.ok(page.readDocument);
    const bytes=Buffer.from(rule.pools[0].proof);
    const synthetic={...page,rules:[{...rule,digest:createHash("sha256").update(bytes).digest("hex")}]};
    applyNordicReviewedArticle(synthetic,s,bytes,checkedAt);
    assert.throws(()=>applyNordicReviewedArticle(synthetic,s,Buffer.from("Different pool"),checkedAt),/Operator article changed/u);
  }
  assert.deepEqual(s.pools.map(p=>[p.length,p.width,p.lanes]),[[25,10.5,5]]);
  assert.equal(s.pools[0].lanesSource.url,rules[1].url);
  assert.equal(s.sources.poolMeasurements.url,rules[0].url);
  assert.equal(s.pools[0].temperature,undefined);
  assert.equal(s.pools[0].depth,undefined);
  for(const key of ["hours","exceptions","admission","booking","amenities"]) assert.deepEqual(s[key],before[key]);
  const wrong=structuredClone(f);wrong.sections[0].address="Other building";
  assert.ok(!nordicReviewedArticles("no",wrong,checkedAt,true).some(p=>p.rules.includes(rules[0])));
});
