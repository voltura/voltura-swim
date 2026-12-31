import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNordicVisitorReview,nordicVisitorReviews} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="no-kragero-resort-spa",at="2026-12-31T19:05:16.342Z";
function fixture(){
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];
  // The previous deployed independent relax-area observation is already present.
  s.amenities.relaxArea={available:true,source:{url:s.website,checkedAt:"2026-12-30T04:22:05.766Z"}};
  const rule=nordicVisitorReviews.get(id).find(r=>r.url.includes("behov-for-ekstra-tilrettelegging"));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  return {f,s,rule,page};
}
function verify(checked,before,rule){
  assert.deepEqual(checked,{...before,amenities:{...before.amenities,
    accessible:{available:true,source:{url:rule.url,checkedAt:at},guidance:rule.amenityGuidance.accessible}},
    visit:{...before.visit,links:[...before.visit.links,{title:rule.visitLinkTitle,url:rule.url}]}});
}
test("Kragerø accessibility is explicitly pool-ramp scoped and never retimes prior visitor information",()=>{
  const {f,s,rule,page}=fixture(),before=structuredClone(s);
  assert.equal(s.amenities.accessible,undefined);
  const old=structuredClone(f);
  assert.equal(applyNordicVisitorReview("no",f,s,{facility:old,section:old.sections[0]},at),true);
  verify(s,before,rule);
  const wrong=structuredClone(old);
  wrong.sections[0].address="Other street";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
  const changed=structuredClone(before);
  changed.amenities.accessible={available:false,source:{url:"https://operator.example",checkedAt:at}};
  const original=structuredClone(changed.amenities.accessible);
  const html='<title>Kragerø Resort</title><main><h1>Kragerø Resort</h1><p>'+rule.amenities.accessible+'</p></main>';
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
  applyNordicReviewedArticle(synthetic,changed,html,at);
  assert.deepEqual(changed.amenities.accessible,original);
  const clone=structuredClone(before);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,clone,html.replace("bassengrampe","rampe til resepsjonen"),at),/Operator article changed/u);
  assert.deepEqual(clone,before);
});
test("Visit Kragerø current guide distinguishes spa pool access from the Beach Club",{
  skip:!process.env.VOLTURA_LIVE_NORWAY,
},async()=>{
  const {s,rule,page}=fixture();
  const response=await fetch(page.url,{signal:AbortSignal.timeout(16000)});
  assert.equal(response.status,200);assert.equal(response.url,page.url);
  const html=await response.text(),article=reviewedArticleFingerprint(html,page.url);
  assert.equal(article.digest,rule.digest);
  assert.ok(article.text.includes("Kragerø Resort - et HC-tilpasset hotell"));
  assert.ok(article.text.includes(rule.amenities.accessible+" Det samme gjelder for Beach Club Kragerø."));
  const original=structuredClone(s);
  applyNordicReviewedArticle(page,s,html,at);verify(s,original,rule);
});
