import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
const id="no-sunnmorsbadet-fosnavag-as",at="2026-12-31T15:10:31.000Z";
function fixture(){const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicVisitorReviews.get(id).find(r=>r.url.includes("sporty.no"));return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};}
function verify(s,before,rule){assert.deepEqual(s.amenities.gym,{available:true,source:{url:rule.url,checkedAt:at}});assert.deepEqual(s.visit.notes,[...before.visit.notes,rule.supplementalVisit.note]);assert.ok(s.visit.links.some(l=>l.url===rule.url));assert.deepEqual(s.sources.visit,before.sources.visit);for(const field of ["hours","admission","pools","exceptions"])assert.deepEqual(s[field],before[field]);}
test("Same-address independently operated gym is not part of the pool admission",()=>{
  const {f,s,rule,page}=fixture(),before=structuredClone(s);
  assert.ok(page.keys.includes("gym"));assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true),true);verify(s,before,rule);
  const wrong=structuredClone(f);wrong.sections[0].address="Other gym";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
  const invalid=structuredClone(before);assert.throws(()=>applyNordicReviewedArticle(page,invalid,"<html><title>different</title><main>Different gym</main></html>",at),/Operator article changed/u);assert.deepEqual(invalid,before);
});
test("Live Sporty operator page identifies same building and independent membership",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {s,rule,page}=fixture(),before=structuredClone(s),response=await fetch(page.url,{signal:AbortSignal.timeout(15000)});assert.equal(response.url,page.url);assert.equal(response.status,200);const html=await response.text(),article=reviewedArticleFingerprint(html,page.url);assert.ok(article.text.includes(rule.amenities.gym));assert.ok(article.text.includes(rule.supplementalVisit.proof));applyNordicReviewedArticle(page,s,html,at);verify(s,before,rule);
});
