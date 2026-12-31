import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";

const id="no-snasa-svommebasseng",rule=nordicTicketReviews.get(id)[0],at="2026-12-31T17:11:00Z";
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const plan=(f,date=at)=>nordicReviewedArticles("no",f,date,true).find(p=>p.rules.includes(rule));

test("Snåsa keeps the exact published effective date and venue identity",()=>{
  const f=venue(),s=f.sections[0],before=structuredClone(s),p=plan(f);
  assert.ok(p);
  assert.match(rule.offer.scope,/2025/u);
  assert.equal(plan(f,rule.until),undefined);
  const wrong=venue();wrong.sections[0].address="Other pool";assert.equal(plan(wrong),undefined);
  const html="<title>Snåsa</title><article><p>Voksen 100</p></article>";
  const synthetic={...p,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  applyNordicReviewedArticle(synthetic,s,html,at);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
  for(const key of ["hours","exceptions","pools","booking","visit","amenities"])assert.deepEqual(s[key],before[key]);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("100","120"),at),/Operator article changed/u);
});

test("Live municipal Snåsa article retains reviewed rates and effective date",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const html=await fetchNordicSource(rule.url,{retries:0});
  const proof=reviewedArticleFingerprint(html,rule.url);
  assert.equal(proof.digest,rule.digest);
  for(const item of rule.proofs)assert.ok(proof.text.includes(item));
  const f=venue(),s=f.sections[0],p=plan(f);
  assert.ok(p);
  applyNordicReviewedArticle(p,s,html,at);
  assert.deepEqual(s.admission,[{...rule.offer,url:rule.url,checkedAt:at}]);
});
