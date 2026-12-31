import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandCurrentVisitorAccess as rules } from "../scripts/iceland-current-visitor-access.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";

const now=new Date("2026-12-31T16:50:00Z");
const get=id=>structuredClone(catalogue.facilities.find(f=>f.id===id));
function sectionFor(rule) {
  const facility=get(rule.sectionId);
  const section=facility.sections[0];
  const [key]=Object.keys(rule.amenities);
  // Current catalogue can have newer source proof; this fixture tests the exact reviewed predecessor.
  section.amenities[key]=rule.unknownPrior?.[key]
    ? {available:null,source:rule.unknownPrior[key]}
    : {available:null,...(section.amenities[key]?.source?.url===rule.url && {source:section.amenities[key].source})};
  return {facility,section,key};
}
test("verified visitor services preserve previous independent evidence and carry their scope",()=>{
 for(const rule of rules){
  const {facility,section,key}=sectionFor(rule),source={url:rule.url,checkedAt:now.toISOString()};
  const expected=nordicReviewedArticles("is",facility,source.checkedAt,true).find(p=>p.url===rule.url);
  assert.ok(expected?.rules.includes(rule),rule.sectionId);
  assert.equal(recordNordicVisitorFacts(section,rule,source,true),true);
  assert.equal(section.amenities[key].available,true);
  assert.equal(section.amenities[key].guidance,rule.amenityGuidance[key]);
  section.amenities[key]={available:false,source:{url:"https://example.org/independent",checkedAt:source.checkedAt}};
  recordNordicVisitorFacts(section,rule,source,true);
  assert.equal(section.amenities[key].available,false);
  assert.equal(section.amenities[key].source.url,"https://example.org/independent");
 }
});
test("live reviewed operator and regional articles establish each exact scoped visitor fact",{skip:process.env.IS_VISITOR_ACCESS_LIVE!=="1"},async()=>{
 const realNow=new Date(),date=realNow.toISOString();
 const reviewed=await Promise.all(rules.map(async rule=>{
  const {facility,section,key}=sectionFor(rule),page=nordicReviewedArticles("is",facility,date,true).find(p=>p.url===rule.url);
  assert.ok(page,rule.sectionId);
  const response=await fetch(rule.url,{signal:AbortSignal.timeout(16000)});
  assert.equal(response.status,200,rule.url);assert.equal(response.url,rule.url);
  const html=await response.text();
  const article=reviewedArticleFingerprint(html,rule.url);
  assert.equal(article.digest,rule.digest,rule.url);
  assert.ok(article.text.includes(rule.amenities[key]),rule.url);
  applyNordicReviewedArticle(page,section,html,date);
  assert.equal(section.amenities[key].available,true,rule.sectionId);
  assert.equal(section.amenities[key].guidance,rule.amenityGuidance[key],rule.sectionId);
  return {facility,key};
 }));
 const health=await collectionHealth({...catalogue,facilities:reviewed.map(x=>x.facility)},realNow);
 for(const {facility,key} of reviewed) assert.ok(!health.queue.some(x=>x.facility===facility.id&&x.field===key),facility.id+" "+key);
});
