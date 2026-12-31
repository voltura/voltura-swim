import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="no-sivdammen-helsebasseng",at="2026-12-31T16:34:00Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Sivdammen access guidance preserves independently sourced price and opening",()=>{
  const f=get(),s=f.sections[0],p=nordicReviewedArticles("no",f,at,true).find(p=>p.keys.includes("visitor")&&p.url===s.website),rule=p.rules.find(r=>r.note?.includes("Maks éin time"));
  assert.ok(rule);const before=structuredClone(s);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:p.url,checkedAt:at},true),true);
  assert.match(s.visit.notes[0],/måndag kl\. 12/u);assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.admission,before.admission);assert.deepEqual(s.amenities,before.amenities);
  assert.deepEqual(s.booking,before.booking);
  const wrong=get();wrong.sections[0].address="Røyrvika 12";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
});
test("Sivdammen municipality currently states exact limit and booking windows",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const f=get(),s=f.sections[0],p=nordicReviewedArticles("no",f,at,true).find(p=>p.keys.includes("visitor")&&p.url===s.website),rule=p.rules.find(r=>r.note?.includes("Maks éin time"));
  const r=await fetch(p.url);assert.equal(r.url,p.url);assert.equal(r.status,200);const h=await r.text(),a=reviewedArticleFingerprint(h,p.url);
  assert.equal(a.digest,rule.digest);
  for(const proof of [rule.visitProof,"Nye billettar vert lagt ut for sal kvar måndag kl. 12.00.","Billettar til alle andre badetimar vert lagt ut for sal for kvart halvår."])assert.ok(a.text.includes(proof),proof);
  applyNordicReviewedArticle({...p,rules:[rule]},s,h,at);assert.equal(s.sources.visit.checkedAt,at);
});
