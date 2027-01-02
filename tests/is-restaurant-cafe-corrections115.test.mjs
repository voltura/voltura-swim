import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandRestaurantCafeCorrections115 as rules} from "../scripts/iceland-restaurant-cafe-corrections115.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {icelandDecemberPages} from "../scripts/iceland-december-amenities.mjs";
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const oldNow="2027-01-01T19:30:00Z";
const seed=r=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
const receipt=(r,date=r.priorFrom)=>({available:true,source:{url:r.priorUrl??r.url,checkedAt:date},...(r.priorGuidance!==undefined?{guidance:r.priorGuidance}:{})});
for(const r of rules){
  const source={url:r.url,checkedAt:r.checkedAt};
  const now=r.sectionId==="is-kria-fargufa"?"2027-01-02T04:00:00Z":["is-gvendarlaug","is-heydalur"].includes(r.sectionId)?"2027-01-02T02:00:00Z":oldNow;
  test(r.sectionId+" retires only exact restaurant-only café receipts, keeps public dining guidance",()=>{
    const f=seed(r),s=f.sections[0],cat={...catalogue,facilities:[f]};
    s.amenities.cafe=receipt(r,r.sectionId==="is-skalakot-spa"?"2027-01-01T03:46:35.644Z":r.priorFrom);
    const before=structuredClone(s);
    assert.ok(recordNordicVisitorFacts(s,r,source));
    assert.deepEqual(s.amenities.cafe,{available:null});
    assert.ok(s.visit.notes.includes(r.note));
    assert.ok(s.visit.links.some(l=>l.url===r.url));
    assert.ok(before.visit.notes.every(n=>s.visit.notes.includes(n)));
    assert.ok(before.visit.links.every(l=>s.visit.links.some(x=>x.url===l.url&&x.title===l.title)));
    const copy=structuredClone(s);copy.amenities.cafe=before.amenities.cafe;copy.visit=before.visit;assert.deepEqual(copy,before);
    assert.ok(!recordNordicVisitorFacts(s,r,source));assert.ok(isCatalogue(cat));
    const actual=seed(r),section=actual.sections[0];section.amenities.cafe=receipt(r);
    applyNordicVisitorReview("is",actual,section,{facility:actual,section},now);
    assert.deepEqual(section.amenities.cafe,{available:null});
    assert.ok(section.visit.notes.includes(r.note));
    assert.ok(!icelandDecemberPages.some(([id,p])=>id===r.sectionId&&p.proof?.cafe));
    assert.ok(!icelandOperatorAmenities.some(p=>p.sectionId===r.sectionId&&p.amenities?.cafe));
    const pages=nordicReviewedArticles("is",actual,now,true).filter(p=>p.rules.includes(r));
    assert.equal(pages.length,1);if(r.sectionId==="is-kria-fargufa"){assert.ok(pages[0].keys.includes("visitor"));assert.ok(!pages[0].keys.includes("cafe"));}else assert.deepEqual(pages[0].keys,["visitor"]);
    assert.ok(pages[0].rules.every(other=>other.digest===r.digest));
  });
  test(r.sectionId+" preserves independent café evidence and rejects wrong destinations",()=>{
    for(const fact of [{available:true,source:{url:"https://example.com/independent",checkedAt:now}},
      {available:false,source:source},{available:true,source:source,guidance:"independent café"},
      receipt(r,r.sectionId==="is-kria-fargufa"?"2027-01-02T03:00:00Z":["is-gvendarlaug","is-heydalur"].includes(r.sectionId)?"2027-01-01T23:00:00Z":"2027-01-01T19:00:00Z")]){
      const s=seed(r).sections[0];s.amenities.cafe=fact;
      recordNordicVisitorFacts(s,r,source);assert.deepEqual(s.amenities.cafe,fact);
    }
    const s=seed(r).sections[0];s.address="Other address";s.amenities.cafe=receipt(r);
    const before=structuredClone(s);assert.ok(!recordNordicVisitorFacts(s,r,source));assert.deepEqual(s,before);
  });
}
