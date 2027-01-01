import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T02:45:00Z";
const rules=norwegianVisitorReviews.filter(r=>["no-vardo-svommehall","no-borkenes-svommehall"].includes(r.sectionId)&&r.checkedAt>="2027-01-01T02:39:00Z");
const get=(c,r)=>{const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId));return {facility,section:facility.sections.find(s=>s.id===r.sectionId)};};
const source=r=>({url:r.url,checkedAt:r.checkedAt});
test("Named municipal facility facts add two scoped visitor filters",()=>{
  assert.equal(rules.length,2);assert.equal(rules.reduce((n,r)=>n+Object.keys(r.amenities).length,0),2);
  for(const rule of rules){
    const original=get(seed,rule),facility=structuredClone(original.facility),section=facility.sections.find(s=>s.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,original,rule,at),rule.sectionId);
    assert.ok(!isNordicReviewDestination("no",facility,section,original,rule,new Date(Date.parse(rule.checkedAt)-1).toISOString()));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,original,rule,at));
    assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.url===rule.url&&p.rules.includes(rule)));
    for(const key of Object.keys(rule.amenities))section.amenities[key]={available:null};
    const before=structuredClone(facility);
    assert.ok(recordNordicVisitorFacts(section,rule,source(rule)));
    for(const key of Object.keys(rule.amenities)){
      assert.deepEqual(section.amenities[key],{available:true,source:source(rule),guidance:rule.amenityGuidance[key]});
      before.sections.find(s=>s.id===section.id).amenities[key]=section.amenities[key];
    }
    assert.deepEqual(facility,before);
    assert.ok(!recordNordicVisitorFacts(section,rule,source(rule)));
    for(const key of Object.keys(rule.amenities)){
      const independent={available:true,source:{url:section.website,checkedAt:at}};
      section.amenities[key]=independent;
      assert.ok(!recordNordicVisitorFacts(section,rule,source(rule)));assert.deepEqual(section.amenities[key],independent);
    }
  }
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Vardø and Borkenes snapshot gains precisely two previously unknown visitor filters",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const {facility,section}=get(c,rule);
    assert.ok(isNordicReviewDestination("no",facility,section,get(seed,rule),rule,at));
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key]?.available??null,null,`${rule.sectionId}:${key}`);
    const before=structuredClone(section);
    assert.ok(recordNordicVisitorFacts(section,rule,source(rule)));
    for(const key of Object.keys(rule.amenities))before.amenities[key]=section.amenities[key];
    assert.deepEqual(section,before);
  }
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact public independent facility sources match the recurring collector route",async()=>{
  for(const rule of rules){
    const {facility,section}=get(seed,rule);
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(rule));
    assert.ok(page);
    const raw=await fetchNordicSource(page.url,{retries:0});
    const copy=structuredClone(section);
    for(const key of Object.keys(rule.amenities))copy.amenities[key]={available:null};
    applyNordicReviewedArticle(page,copy,raw,at);
    for(const key of Object.keys(rule.amenities))assert.equal(copy.amenities[key].available,true);
  }
});
