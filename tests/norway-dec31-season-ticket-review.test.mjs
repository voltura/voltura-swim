import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";

for(const id of ["no-furumo-svommehall","no-krakstad-svommehall","no-bakkenteigen-svommehall"])test(id+" exact current ticket keeps access scope",()=>{
  const rule=nordicTicketReviews.get(id)[0],checkedAt=rule.from??"2026-12-31T12:30:20Z";
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0];
  s.admission=[{...rule.previous,checkedAt:s.admission[0].checkedAt}];
  const before=structuredClone(s),page=nordicReviewedArticles("no",f,checkedAt,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  assert.equal(nordicTicketReviews.get(id).length,1);
  if(rule.from) {
    const expected={ "no-bakkenteigen-svommehall":"2027-01-03T23:00:00Z","no-hedrum-svommehall":"2027-01-17T23:00:00Z","no-krakstad-svommehall":"2027-01-15T23:00:00Z","no-muritunet-svommebasseng":"2027-01-06T23:00:00Z" };
    assert.equal(rule.from,expected[id]);
    const beforeStart=new Date(Date.parse(rule.from)-1).toISOString();
    assert.ok(!nordicReviewedArticles("no",f,beforeStart,true).some(p=>p.rules.includes(rule)));
  }
  const html="<title>Public ticket</title><article><h1>Prices</h1><p>Current</p></article>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  applyNordicReviewedArticle(synthetic,s,html,checkedAt);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt}]);
  for(const key of ["hours","exceptions","pools","booking","amenities"]) assert.deepEqual(s[key],before[key]);
  if(rule.until)assert.ok(!nordicReviewedArticles("no",f,"2027-06-15T00:00:00Z",true).some(p=>p.rules.includes(rule)));
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("Current","Changed"),checkedAt),/Operator article changed/u);
});
