import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";

test("Skien replaces only the exact prior badeland tariff, with additional access scope",()=>{
  const id="no-skien-fritidspark", rule=nordicTicketReviews.get(id)[0];
  const checkedAt="2026-12-31T12:27:23Z";
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0];
  s.admission=[{...rule.previous,checkedAt:"2026-12-30T10:45:04.123Z"}];
  const page=nordicReviewedArticles("no",f,checkedAt,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const html="<title>Skien price list</title><main><h1>Priser</h1><p>Adult 232</p></main>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  const prior=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("232","225"),checkedAt),/Operator article changed/u);
  assert.deepEqual(s,prior);
  applyNordicReviewedArticle(synthetic,s,html,checkedAt);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt}]);
  assert.match(s.admission[0].prices[0],/232 kr/u);
  assert.match(s.admission[0].terms.join(" "),/18 år/u);
  for(const key of ["hours","exceptions","pools","booking","amenities"]) assert.deepEqual(s[key],prior[key]);
  const independent=structuredClone(prior);independent.admission[0].scope="Independent offer";
  applyNordicReviewedArticle(synthetic,independent,html,checkedAt);
  assert.equal(independent.admission[0].scope,"Independent offer");
});
