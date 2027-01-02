import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {alandPoolVisitorReviews} from "../scripts/aland-pool-reviews.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const rule=alandPoolVisitorReviews.find(r=>r.sectionId==="ax-saunax"&&r.supplementalVisit);
const at="2027-01-02T10:00:00Z";
const fixture=()=>{const f=structuredClone(catalogue.facilities.find(f=>f.id==="ax-saunax")),s=f.sections[0];return {f,s,cat:{...catalogue,facilities:[f]},entry:{facility:structuredClone(f),section:structuredClone(s)}}};
test("SaunaX operator jump ledge is supplemental note only, not a fixed tower",()=>{
  const {f,s,cat,entry}=fixture(),before=structuredClone(s);
  applyNordicVisitorReview("ax",f,s,entry,at);
  assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));
  assert.ok(s.visit.links.some(x=>x.url===rule.url));
  assert.deepEqual(s.amenities.divingTower,before.amenities.divingTower);
  assert.deepEqual(s.sources.visit,before.sources.visit);
  assert.ok(isCatalogue(cat));
  applyNordicVisitorReview("ax",f,s,entry,at);
  assert.equal(s.visit.notes.filter(x=>x===rule.supplementalVisit.note).length,1);
  const pages=nordicReviewedArticles("ax",f,at,true).filter(p=>p.rules.includes(rule));
  assert.equal(pages.length,1);assert.ok(pages[0].keys.includes("visitor"));assert.ok(!pages[0].keys.includes("divingTower"));
});
test("SaunaX supplemental ledge note does not overwrite independently changed guidance",()=>{
  for(const mutate of [s=>s.address="Other address",s=>s.sources.visit.checkedAt=at,s=>s.visit.notes.push("Independent guidance")]){
    const {f,s,entry}=fixture();mutate(s);applyNordicVisitorReview("ax",f,s,entry,at);
    assert.ok(!s.visit.notes.includes(rule.supplementalVisit.note));
  }
});
