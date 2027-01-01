import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianSupplementAmenities } from "../scripts/norwegian-supplement-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const rules=norwegianSupplementAmenities.filter(r=>r.checkedAt.startsWith("2027-01-01T00:48:19.")&&r.amenities?.classes);
const expected=["no-volla-svommehall"];
const at="2027-01-01T00:50:00Z";
test("Volla para lifesaving programme establish only pinned standing classes",()=>{
  assert.deepEqual(rules.map(r=>r.sectionId).sort(),expected.sort());
  for(const rule of rules){
    const facility=seed.facilities.find(f=>f.id===rule.sectionId), section=facility.sections[0];
    const entry={facility,section};
    assert.ok(isNordicReviewDestination("no",facility,section,entry,rule,at),rule.sectionId);
    assert.ok(!isNordicReviewDestination("no",facility,section,entry,rule,"2027-01-01T00:48:00Z"));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,entry,rule,at));
    assert.deepEqual(Object.keys(rule.amenities),["classes"]);
    const pages=nordicReviewedArticles("no",facility,at,true);
    assert.ok(pages.some(p=>p.url===rule.url&&p.rules.includes(rule)),rule.sectionId);
    const original=structuredClone(section);
    const draft=structuredClone(section);draft.amenities.classes={available:null};
    const before=structuredClone(draft);
    const source={url:rule.url,checkedAt:rule.checkedAt};
    assert.ok(recordNordicVisitorFacts(draft,rule,source));
    assert.deepEqual(draft.amenities.classes,{available:true,source,guidance:rule.amenityGuidance.classes});
    before.amenities.classes=draft.amenities.classes;
    assert.deepEqual(draft,before);
    assert.ok(!recordNordicVisitorFacts(draft,rule,source));
    const independent={available:true,source:{url:section.website,checkedAt:at}};
    draft.amenities.classes=independent;
    assert.ok(!recordNordicVisitorFacts(draft,rule,source));
    assert.deepEqual(draft.amenities.classes,independent);
    assert.deepEqual(section,original);
  }
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Volla para lifesaving programme fill exact actual unknown questions only",()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const facility=catalogue.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0];
    const reference=seed.facilities.find(f=>f.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,{facility:reference,section:reference.sections[0]},rule,at));
    assert.equal(section.amenities.classes.available,null);
    assert.ok(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    assert.equal(section.amenities.classes.available,true);
  }
  validateMarketCatalogue("no",catalogue,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("current direct programme pages match the reviewed fingerprints",async()=>{
  for(const rule of rules){
    const facility=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId)),section=facility.sections[0];
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===rule.url);
    section.amenities.classes={available:null};
    const raw=await fetchNordicSource(rule.url,{retries:0});
    applyNordicReviewedArticle(page,section,raw,at);
    assert.equal(section.amenities.classes.available,true);
  }
});

test("Only the named controlled accessibility answer is opened for Volla",()=>{
  const url=rules[0].url;
  const panel=(name,id,proof)=>`<div class="faq"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-controls="${id}">${name}</button></div><div class="divFaqSvar" id="${id}" aria-hidden="true">${proof}</div></div>`;
  const article=(...panels)=>`<html><head><title>Tilrettelagte fritidsaktiviteter</title></head><body><main><article class="artikkel"><h1>Tilrettelagte fritidsaktiviteter</h1><div class="faqWrapper js-faq">${panels.join("")}</div></article></main></body></html>`;
  const named=panel("Livredning for parautøvere","a","Volla exact programme");
  const sibling=panel("Annet program","b","Unrelated hidden sibling evidence");
  const result=reviewedArticleFingerprint(article(named,sibling),url);
  assert.match(result.text,/Volla exact programme/u);
  assert.doesNotMatch(result.text,/Unrelated hidden sibling evidence/u);
  assert.throws(()=>reviewedArticleFingerprint(article(sibling),url));
  assert.throws(()=>reviewedArticleFingerprint(article(named,named),url));
  assert.throws(()=>reviewedArticleFingerprint(article(named.replace('id="a"','id="wrong"'),sibling),url));
});
