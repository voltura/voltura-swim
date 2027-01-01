import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const expected=["no-britannia-spa","no-hotel-norge-pool-spa","no-roros-hotell-badeanlegg"];
const at="2027-01-01T00:48:00Z";
const rules=expected.map(id=>norwegianVisitorReviews.find(r=>r.sectionId===id&&r.checkedAt>="2027-01-01T00:44:00Z"&&r.checkedAt<=at));
const get=(c,r)=>{const facility=c.facilities.find(f=>f.id===(r.facilityId??r.sectionId));return {facility,section:facility.sections.find(s=>s.id===r.sectionId)};};
test("Hotel dining and gym source claims respect exact sections and separate admission",()=>{
  assert.ok(rules.every(Boolean));assert.equal(rules.reduce((n,r)=>n+Object.keys(r.amenities).length,0),3);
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
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Norwegian hotel and pool facts are three remaining exact unknowns",()=>{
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
if(process.env.VOLTURA_LIVE_NORWAY)test("Live hotel and dining sources exactly reproduce reviewed article proofs",async()=>{
  for(const rule of rules){
    const {facility}=get(seed,rule),copy=structuredClone(facility),section=copy.sections.find(s=>s.id===rule.sectionId);
    const page=nordicReviewedArticles("no",copy,at,true).find(p=>p.url===rule.url);
    for(const key of Object.keys(rule.amenities))section.amenities[key]={available:null};
    const raw=await fetchNordicSource(rule.url,{retries:0});applyNordicReviewedArticle(page,section,raw,at);
    for(const key of Object.keys(rule.amenities))assert.equal(section.amenities[key].available,true);
  }
});

test("Historical restaurant-package café interpretations remain retired; separate Røros gym proof stays available",()=>{
  const future="2027-01-02T00:30:00Z";
  for(const id of ["no-norefjell-boseter-bad-trening","no-roros-hotell-badeanlegg"]){
    const rules=nordicVisitorReviews.get(id),retired=rules.find(r=>r.norwegianCafeScope125);
    assert.ok(retired);assert.ok(!rules.some(r=>r.amenities?.cafe&&r.url===retired.url));
    const {facility,section}=get(seed,retired),f=structuredClone(facility),s=f.sections.find(x=>x.id===id),legacy=retired.withdraw.cafe;
    assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(retired)));
    assert.ok(nordicReviewedArticles("no",f,future,true).some(p=>p.rules.includes(retired)));
    s.amenities.cafe={available:true,source:{url:legacy.url,checkedAt:legacy.checkedAt},guidance:legacy.guidance};
    const before=structuredClone(f),original=before.sections.find(x=>x.id===id);
    assert.ok(recordNordicVisitorFacts(s,retired,{url:retired.url,checkedAt:retired.checkedAt}));
    original.amenities.cafe={available:null};
    if(!original.visit.notes.includes(retired.note))original.visit.notes.push(retired.note);
    if(!original.visit.links.some(x=>x.url===retired.visitLinkUrl))original.visit.links.push({title:retired.visitLinkTitle,url:retired.visitLinkUrl});
    assert.deepEqual(f,before);
    const independent={available:true,source:{url:"https://example.test/current-cafe",checkedAt:future}};
    s.amenities.cafe=independent;const exact=structuredClone(f);
    assert.equal(recordNordicVisitorFacts(s,retired,{url:retired.url,checkedAt:future}),false);assert.deepEqual(f,exact);
    if(id==="no-roros-hotell-badeanlegg"){
      assert.ok(rules.some(r=>r.url===retired.url&&r.amenities?.gym));
      assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.url===retired.url&&p.keys.includes("gym")&&!p.keys.includes("cafe")));
    }
    assert.equal(section.id,id);
  }
});
