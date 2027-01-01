import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandScopedCorrections116 as rules} from "../scripts/iceland-scoped-corrections116.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T20:00:00Z";
const seed=r=>structuredClone(catalogue.facilities.find(f=>f.id===(r.facilityId??r.sectionId)));
const sectionOf=(r,f)=>f.sections.find(s=>s.id===r.sectionId);
const receipt=(r,date=r.priorAt)=>({available:true,source:{url:r.url,checkedAt:date},...(r.priorGuidance!==undefined?{guidance:r.priorGuidance}:{})});
for(const r of rules){
  const source={url:r.url,checkedAt:r.checkedAt};
  test(r.sectionId+" retires exact overly broad "+r.field+" receipt and retains dated guidance",()=>{
    const f=seed(r),s=sectionOf(r,f),cat={...catalogue,facilities:[f]};
    s.amenities[r.field]=receipt(r);
    const before=structuredClone(s);
    assert.ok(recordNordicVisitorFacts(s,r,source));
    assert.deepEqual(s.amenities[r.field],{available:null});
    assert.ok(s.visit.notes.includes(r.note));
    assert.ok(s.visit.links.some(l=>l.url===r.url));
    assert.ok(before.visit.notes.every(n=>s.visit.notes.includes(n)));
    assert.ok(before.visit.links.every(l=>s.visit.links.some(x=>x.url===l.url&&x.title===l.title)));
    const copy=structuredClone(s);copy.amenities[r.field]=before.amenities[r.field];copy.visit=before.visit;assert.deepEqual(copy,before);
    assert.ok(!recordNordicVisitorFacts(s,r,source));assert.ok(isCatalogue(cat));
    const actual=seed(r),section=sectionOf(r,actual);section.amenities[r.field]=receipt(r);
    applyNordicVisitorReview("is",actual,section,{facility:actual,section},now);
    assert.deepEqual(section.amenities[r.field],{available:null});
    assert.ok(section.visit.notes.includes(r.note));
    assert.ok(!icelandOperatorAmenities.some(p=>p.sectionId===r.sectionId&&p.amenities?.[r.field]));
    const pages=nordicReviewedArticles("is",actual,now,true).filter(p=>p.rules.includes(r));
    assert.equal(pages.length,1);assert.ok(pages[0].keys.includes("visitor"));
    assert.ok(!pages[0].keys.includes(r.field));
    assert.ok(pages[0].rules.every(other=>other.digest===r.digest));
  });
  test(r.sectionId+" preserves newer independent evidence and rejects wrong destinations",()=>{
    for(const fact of [{available:true,source:{url:"https://example.com/independent",checkedAt:now}},
      {available:false,source:source},{available:true,source:source,guidance:"independent exact evidence"},
      receipt(r,"2027-01-01T19:30:00Z")]){
      const f=seed(r),s=sectionOf(r,f);s.amenities[r.field]=fact;
      recordNordicVisitorFacts(s,r,source);assert.deepEqual(s.amenities[r.field],fact);
    }
    const s=sectionOf(r,seed(r));s.address="Other address";s.amenities[r.field]=receipt(r);
    const before=structuredClone(s);assert.ok(!recordNordicVisitorFacts(s,r,source));assert.deepEqual(s,before);
  });
}

test("Selárlaug immutable old school seed cannot reassert after exact runtime correction",async()=>{
  const {applyReviewedSections}=await import("../scripts/nordic-reviewed-sections.mjs");
  const rule=rules.find(r=>r.sectionId==="is-selarlaug"),f=seed(rule),s=sectionOf(rule,f);
  const old=structuredClone(s.amenities.classes);
  assert.deepEqual(old,receipt(rule));
  const candidate={...catalogue,facilities:[f]};
  const reviewed={...catalogue,facilities:[seed(rule)]};
  applyReviewedSections(candidate,reviewed,now);
  assert.deepEqual(s.amenities.classes,{available:null});
  const newFact={available:true,source:{url:"https://example.com/public-lesson",checkedAt:now}};
  s.amenities.classes=newFact;
  applyReviewedSections(candidate,reviewed,now);
  assert.deepEqual(s.amenities.classes,newFact);
  assert.deepEqual(reviewed.facilities[0].sections[0].amenities.classes,old);
});
