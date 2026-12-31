import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";

test("Oslo course provider supplies two separate approximate basin temperatures without replacing geometry",()=>{
  const at="2026-12-31T13:41:00Z";
  for(const [id,temp] of [["no-montebello-bad-og-trim",29],["no-sagene-folkebad",30]]){
    const rule=nordicPoolReviews.get(id).find(x=>x.url.includes("svommeakademiet.no"));
    const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
    const html="<title>Bassengene</title><article><h1>Bassengene</h1><p>Montebello og Sagene</p></article>";
    const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
    applyNordicReviewedArticle(synthetic,s,html,at);
    assert.deepEqual(s.pools[0],{...before.pools[0],temperatureApproximate:temp,temperatureSource:{url:rule.url,checkedAt:at}});
    assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements);
    for(const key of ["hours","exceptions","admission","booking","amenities","visit"]) assert.deepEqual(s[key],before[key]);
    const wrong=structuredClone(f);wrong.sections[0].address="Other pool";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
    assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("Montebello","Another venue"),at),/Operator article changed/u);
  }
});
