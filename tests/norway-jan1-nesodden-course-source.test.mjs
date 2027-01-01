import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const rule=norwegianVisitorReviews.find(r=>r.sectionId==="no-nesodden-folkebad"&&r.url==="https://www.sjostjerna.com/svommeskolen/");
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const reference=seed.facilities.find(f=>f.id===rule.sectionId),at="2026-12-31T23:55:00Z";
test("Sunnaas course evidence belongs to the exact Nesodden folkebad only",()=>{
  const facility=structuredClone(reference),section=facility.sections[0],entry={facility:reference,section:reference.sections[0]};
  assert.ok(isNordicReviewDestination("no",facility,section,entry,rule,at));
  assert.ok(!isNordicReviewDestination("no",facility,section,entry,rule,"2026-12-31T23:53:00Z"));
  assert.ok(!isNordicReviewDestination("no",{...facility,name:"Myklerud"},section,entry,rule,at));
  assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.url===rule.url&&p.rules.includes(rule)));
  const before=structuredClone(section),source={url:rule.url,checkedAt:rule.checkedAt};
  assert.ok(recordNordicVisitorFacts(section,rule,source));
  assert.deepEqual(section.amenities.classes,{available:true,source,guidance:rule.amenityGuidance.classes});
  before.amenities.classes=section.amenities.classes;assert.deepEqual(section,before);
  assert.ok(!recordNordicVisitorFacts(section,rule,source));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Sunnaas exact actual published question was unknown",()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  const facility=catalogue.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0];
  assert.ok(isNordicReviewDestination("no",facility,section,{facility:reference,section:reference.sections[0]},rule,at));
  assert.equal(section.amenities.classes.available,null);
  assert.ok(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt}));
  validateMarketCatalogue("no",catalogue,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("current provider source confirms Sunnaas course fingerprint",async()=>{
  const facility=structuredClone(reference),section=facility.sections[0];
  const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===rule.url);
  applyNordicReviewedArticle(page,section,await fetchNordicSource(rule.url,{retries:0}),at);
  assert.equal(section.amenities.classes.available,true);
});
