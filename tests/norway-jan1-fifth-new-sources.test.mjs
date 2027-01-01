import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const expected=["no-vardo-svommehall","no-moheia-bad","no-britannia-spa","no-riviera-pool-wellness","no-voldabadet","no-vennesla-svommehall","no-stovner-bad","no-barentsbadet"];
const rules=norwegianVisitorReviews.filter(r=>expected.includes(r.sectionId)&&r.checkedAt>="2027-01-01T01:39:00Z"&&r.checkedAt<="2027-01-01T01:47:00Z");
const at="2027-01-01T01:47:00Z";
const get=(c,r)=>{const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId));return {facility,section:facility.sections.find(s=>s.id===r.sectionId)};};
test("Independent project, hotel and accessibility sources respect facility and admission scope",()=>{
  assert.deepEqual(new Set(rules.map(r=>r.sectionId)),new Set(expected));assert.equal(rules.length,9);assert.equal(rules.reduce((n,r)=>n+Object.keys(r.amenities).length,0),12);
  for(const rule of rules){
    const original=get(seed,rule),facility=structuredClone(original.facility),section=facility.sections.find(s=>s.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,original,rule,at));
    assert.ok(!isNordicReviewDestination("no",facility,section,original,rule,new Date(Date.parse(rule.checkedAt)-1).toISOString()));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,original,rule,at));
    const sibling=facility.sections.find(s=>s.id!==section.id);
    if(sibling)assert.ok(!isNordicReviewDestination("no",facility,sibling,original,rule,at));
    const pages=nordicReviewedArticles("no",facility,at,true);
    assert.ok(pages.some(p=>p.url===rule.url&&p.rules.includes(rule)));
    for(const key of Object.keys(rule.amenities))section.amenities[key]={available:null};
    const before=structuredClone(facility),source={url:rule.url,checkedAt:rule.checkedAt};
    assert.ok(recordNordicVisitorFacts(section,rule,source));
    for(const key of Object.keys(rule.amenities)){
      assert.deepEqual(section.amenities[key],{available:true,source,guidance:rule.amenityGuidance[key]});
      before.sections.find(s=>s.id===section.id).amenities[key]=section.amenities[key];
    }
    assert.deepEqual(facility,before);
    assert.ok(!recordNordicVisitorFacts(section,rule,source));
    for(const key of Object.keys(rule.amenities)){
      const independent={available:true,source:{url:section.website,checkedAt:at}};
      section.amenities[key]=independent;
      assert.ok(!recordNordicVisitorFacts(section,rule,source));assert.deepEqual(section.amenities[key],independent);
    }
  }
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Norwegian alternate source facts are twelve exact unknowns",()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const {facility,section}=get(catalogue,rule);
    assert.ok(isNordicReviewDestination("no",facility,section,get(seed,rule),rule,at));
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key]?.available??null,null);
    assert.ok(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key].available,true);
  }
  validateMarketCatalogue("no",catalogue,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live alternate project and venue sources exactly reproduce reviewed article proofs",async()=>{
  for(const rule of rules){
    const {facility}=get(seed,rule),copy=structuredClone(facility),section=copy.sections.find(s=>s.id===rule.sectionId);
    const page=nordicReviewedArticles("no",copy,at,true).find(p=>p.url===rule.url);
    for(const key of Object.keys(rule.amenities))section.amenities[key]={available:null};
    const raw=await fetchNordicSource(rule.url,{retries:0});applyNordicReviewedArticle(page,section,raw,at);
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key].available,true);
  }
});
