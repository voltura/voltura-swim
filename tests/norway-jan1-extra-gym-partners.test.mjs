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
const rules=norwegianVisitorReviews.filter(r=>r.checkedAt.startsWith("2027-01-01T00:17:")&&r.amenities?.gym);
const expected=["no-karmoyhallen","no-atlanterhavsbadet","no-kongstenbadet","no-ringeriksbadet","no-osbadet","no-badeparken-i-langesund"];
const at="2027-01-01T00:19:00Z";
test("alternate Norwegian gym partners establish only pinned standing gym",()=>{
  assert.deepEqual(rules.map(r=>r.sectionId).sort(),expected.sort());
  for(const rule of rules){
    const facility=seed.facilities.find(f=>f.id===rule.sectionId), section=facility.sections[0];
    const entry={facility,section};
    assert.ok(isNordicReviewDestination("no",facility,section,entry,rule,at),rule.sectionId);
    assert.ok(!isNordicReviewDestination("no",facility,section,entry,rule,"2027-01-01T00:16:00Z"));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,entry,rule,at));
    assert.deepEqual(Object.keys(rule.amenities),["gym"]);
    const pages=nordicReviewedArticles("no",facility,at,true);
    assert.ok(pages.some(p=>p.url===rule.url&&p.rules.includes(rule)),rule.sectionId);
    const original=structuredClone(section);
    const draft=structuredClone(section);draft.amenities.gym={available:null};
    const before=structuredClone(draft);
    const source={url:rule.url,checkedAt:rule.checkedAt};
    assert.ok(recordNordicVisitorFacts(draft,rule,source));
    assert.deepEqual(draft.amenities.gym,{available:true,source,guidance:rule.amenityGuidance.gym});
    before.amenities.gym=draft.amenities.gym;
    assert.deepEqual(draft,before);
    assert.ok(!recordNordicVisitorFacts(draft,rule,source));
    const independent={available:true,source:{url:section.website,checkedAt:at}};
    draft.amenities.gym=independent;
    assert.ok(!recordNordicVisitorFacts(draft,rule,source));
    assert.deepEqual(draft.amenities.gym,independent);
    assert.deepEqual(section,original);
  }
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("alternate Norwegian gym partners fill exact actual unknown questions only",()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const facility=catalogue.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0];
    const reference=seed.facilities.find(f=>f.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,{facility:reference,section:reference.sections[0]},rule,at));
    assert.equal(section.amenities.gym.available,null);
    assert.ok(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    assert.equal(section.amenities.gym.available,true);
  }
  validateMarketCatalogue("no",catalogue,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("current direct gym partner pages match the reviewed fingerprints",async()=>{
  for(const rule of rules){
    const facility=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId)),section=facility.sections[0];
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===rule.url);
    section.amenities.gym={available:null};
    const raw=await fetchNordicSource(rule.url,{retries:0});
    applyNordicReviewedArticle(page,section,raw,at);
    assert.equal(section.amenities.gym.available,true);
  }
});
