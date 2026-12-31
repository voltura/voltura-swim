import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const now=new Date("2026-12-31T20:01:00Z");
const ids=["is-hvammsvik","is-secret-lagoon","is-laugarvatn-fontana","is-vok-baths","is-laugaras-lagoon","is-geosea","is-kef-spa","is-kria-fargufa","is-meisauna-akureyri"];
const rules=ids.map(id=>icelandOperatorAmenities.find(r=>r.sectionId===id&&r.checkedAt>="2026-12-31T19:56:00Z"&&r.absent?.length));
function fixture(rule){
 const facility=structuredClone(catalogue.facilities.find(f=>f.id===rule.sectionId));
 const section=facility.sections.find(s=>s.id===rule.sectionId);
 return {facility,section,field:Object.keys(rule.amenities)[0]};
}
test("Named public venue restrictions answer availability, not equipment existence or opening hours",async()=>{
 for(const rule of rules){
  const {facility,section,field}=fixture(rule), prior=structuredClone(section),stamp=now.toISOString();
  assert.ok(nordicReviewedArticles("is",facility,stamp,true).some(p=>p.rules.includes(rule)),rule.sectionId);
  assert.ok(!nordicReviewedArticles("is",{...facility,name:"Different venue"},stamp,true).some(p=>p.rules.includes(rule)));
  const wrong=structuredClone(facility);wrong.sections[0].website="https://example.org/unrelated";
  assert.ok(!nordicReviewedArticles("is",wrong,stamp,true).some(p=>p.rules.includes(rule)));
  const before=await collectionHealth({...catalogue,facilities:[facility]},now);
  assert.ok(before.queue.some(x=>x.section===section.id&&x.field===field),rule.sectionId);
  applyNordicVisitorReview("is",facility,section,{facility,section},stamp);
  // Other independent reviewed fields may also apply; this target must
  // become a clear negative with the exact source and its restriction.
  assert.equal(section.amenities[field].available,false);
  assert.equal(section.amenities[field].guidance,rule.amenityGuidance[field]);
  assert.deepEqual(section.amenities[field].source,{url:rule.url,checkedAt:rule.checkedAt});
  assert.deepEqual(section.hours,prior.hours);assert.deepEqual(section.exceptions,prior.exceptions);assert.deepEqual(section.closure,prior.closure);
  const after=await collectionHealth({...catalogue,facilities:[facility]},now);
  assert.ok(!after.queue.some(x=>x.section===section.id&&x.field===field),rule.sectionId);
  const independent={available:true,source:{url:"https://example.org/independent",checkedAt:stamp}};
  section.amenities[field]=independent;
  recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:stamp},true);
  assert.deepEqual(section.amenities[field],independent);
 }
});
test("Live named operator rules confirm all nine exact restrictions",{skip:process.env.IS_PUBLIC_SAFETY_LIVE!=="1"},async()=>{
 for(const rule of rules){
  const {facility,section,field}=fixture(rule), checkedAt=new Date().toISOString();
  const response=await fetch(rule.url,{redirect:"error",cache:"no-store",signal:AbortSignal.timeout(10000)});
  assert.equal(response.status,200);assert.equal(response.url,rule.url);assert.equal(response.headers.has("refresh"),false);
  const html=await response.text(),article=reviewedArticleFingerprint(html,rule.url);
  assert.equal(article.digest,rule.digest);assert.ok(article.text.includes(rule.amenities[field]));
  const page=nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const before=structuredClone(section);
  applyNordicReviewedArticle(page,section,html,checkedAt);
  assert.equal(section.amenities[field].available,false);
  assert.deepEqual(section.amenities[field].source,{url:rule.url,checkedAt});
  assert.deepEqual(section.hours,before.hours);
  assert.deepEqual(section.exceptions,before.exceptions);
  assert.deepEqual(section.pools,before.pools);
  assert.throws(()=>applyNordicReviewedArticle(page,section,html.replace(/<title[^>]*>/iu,match=>match+"Changed identity "),checkedAt),/changed/);
 }
});
