import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews, recordNordicTicket, isSupersededNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";

test("Kvinabadet current adult price replaces only exact known historical versions after live proof",()=>{
  const id="no-kvinabadet",rule=nordicTicketReviews.get(id)[0],at="2026-12-31T14:06:23Z";
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0];
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  assert.ok(!nordicReviewedArticles("no",f,"2026-12-31T14:05:04Z",true).some(p=>p.rules.includes(rule)));
  const html="<title>Prices</title><article><h1>Kvinabadet</h1><p>130 / 155</p></article>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  const source={url:rule.url,checkedAt:at};
  for(const old of [rule.previous,...rule.previousAlternatives]){
    s.admission=[structuredClone(old)];
    const prior=structuredClone(s);
    assert.equal(recordNordicTicket(s,rule,source,false),false);
    assert.deepEqual(s,prior);
    assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("130","125"),at),/Operator article changed/u);
    applyNordicReviewedArticle(synthetic,s,html,at);
    assert.deepEqual(s.admission,[{...source,...rule.offer}]);
    assert.ok(isSupersededNordicTicket(s,old));
    assert.match(s.admission[0].prices[0],/130 kr.*155 kr/u);
    for(const field of ["hours","exceptions","pools","booking","amenities","visit"])assert.deepEqual(s[field],prior[field]);
  }
  s.admission=[{...rule.previous,scope:"Unrelated offer"}];
  applyNordicReviewedArticle(synthetic,s,html,at);
  assert.equal(s.admission[0].scope,"Unrelated offer");
});
