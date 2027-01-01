import test from "node:test";
import assert from "node:assert/strict";
import { load } from "cheerio";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandOperatorAmenities } from "../scripts/iceland-operator-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";

const rules=icelandOperatorAmenities.filter(r=>r.amenityGuidance&&
 ["is-sundlaugin-gardi","is-sundlaug-sandgerdis"].includes(r.sectionId)&&Date.parse(r.checkedAt)<=Date.parse("2026-12-31T17:06:00Z"));
const now=new Date("2026-12-31T17:06:00Z");
function fixture(rule){
 const facility=structuredClone(catalogue.facilities.find(f=>f.id===rule.sectionId));
 const section=facility.sections[0],key=Object.keys(rule.amenities)[0];
 if(rule.unknownPrior?.[key]) section.amenities[key]={available:null,source:rule.unknownPrior[key]};
 return {facility,section,key};
}
test("separately scoped Garður and Sandgerði group classes and Garður-only infrared sauna", async()=>{
 assert.equal(rules.length,4);
 for(const rule of rules){
  const {facility,section,key}=fixture(rule),checkedAt=now.toISOString(),source={url:rule.url,checkedAt};
  assert.ok(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url)?.rules.includes(rule));
  assert.equal(recordNordicVisitorFacts(section,rule,source,true),true);
  assert.equal(section.amenities[key].available,true);
  assert.equal(section.amenities[key].guidance,rule.amenityGuidance[key]);
  assert.ok(section.visit.links.some(l=>l.url===rule.url&&l.title===rule.visitLinkTitle));
  const health=await collectionHealth({...catalogue,facilities:[facility]},now);
  assert.ok(!health.queue.some(x=>x.facility===facility.id&&x.field===key));
  section.amenities[key]={available:false,source:{url:"https://example.org/independent",checkedAt}};
  recordNordicVisitorFacts(section,rule,source,true);
  assert.equal(section.amenities[key].available,false);
 }
});
test("live exact operator pages identify the local offerings; current 2027 tariff names Garður infrared sauna",{skip:process.env.IS_SUDURNES_GROUP_LIVE!=="1"},async()=>{
 const bodies=new Map(),checkedAt=new Date().toISOString();
 for(const rule of rules){
  const {facility,section,key}=fixture(rule);
  if(!bodies.has(rule.url)){
   const response=await fetch(rule.url,{signal:AbortSignal.timeout(20000)});
   assert.equal(response.status,200);assert.equal(response.url,rule.url);
   bodies.set(rule.url,await response.text());
  }
  const html=bodies.get(rule.url),article=reviewedArticleFingerprint(html,rule.url);
  assert.equal(article.digest,rule.digest);
  assert.ok(article.text.includes(rule.amenities[key]));
  applyNordicReviewedArticle(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url),section,html,checkedAt);
  assert.equal(section.amenities[key].available,true);
  assert.equal(section.amenities[key].guidance,rule.amenityGuidance[key]);
 }
 const url="https://www.ig.is/gjaldskra",r=await fetch(url,{signal:AbortSignal.timeout(20000)});
 assert.equal(r.status,200);assert.equal(r.url,url);
 const tariffHtml=await r.text(),tariff=reviewedArticleFingerprint(tariffHtml,url);
 assert.ok(tariff.text.includes("Gjaldskrá Íþróttamiðstöð 2027"));
 assert.ok(tariff.text.includes("handklæði til notkunar í saunaklefa"));
 assert.ok(load(tariffHtml)("body").text().replace(/\s+/g," ").includes("Garðbraut 94"));
});

test("later Sandgerði infrared scope does not rewrite the historical withdrawal or Garður",()=>{
 const r=icelandOperatorAmenities.find(r=>r.sectionId==="is-sundlaug-sandgerdis"&&r.url==="https://www.ig.is/sandgerdi"&&r.amenities?.sauna);
 assert.ok(r);const {facility,section}=fixture(r),source={url:r.url,checkedAt:r.checkedAt},before=structuredClone(section);
 const early=new Date(Date.parse(r.checkedAt)-1).toISOString();
 assert.ok(!nordicReviewedArticles("is",facility,early,true).some(p=>p.rules.includes(r)));
 const owner=catalogue.facilities.find(f=>f.id===r.sectionId),entry={facility:owner,section:owner.sections[0]};
 assert.equal(isNordicReviewDestination("is",facility,section,entry,r,early),false);assert.deepEqual(section,before);
 assert.ok(isNordicReviewDestination("is",facility,section,entry,r,r.checkedAt));
 assert.ok(nordicReviewedArticles("is",facility,r.checkedAt,true).find(p=>p.url===r.url)?.rules.includes(r));
 assert.equal(recordNordicVisitorFacts(section,r,source),true);
 assert.deepEqual(section.amenities.sauna,{available:true,source,guidance:r.amenityGuidance.sauna});
 assert.deepEqual({...section.amenities,sauna:before.amenities.sauna},before.amenities);
 assert.deepEqual(section.admission,before.admission);assert.deepEqual(section.hours,before.hours);
});
