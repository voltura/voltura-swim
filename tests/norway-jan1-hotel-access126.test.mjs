import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianHotelAccess126Reviews as reviews,verifyNorwegianHotelObservation,recordNorwegianHotelAccess126} from "../scripts/norwegian-hotel-access126.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const at="2027-01-02T01:00:00Z",expired="2027-07-01T00:00:00Z";
function entry(r){const facility=seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId));return {facility,section:facility.sections.find(s=>s.id===r.sectionId)};}
test("Two exact ordinary visible hotel declarations apply only to shared public day building scope, finite original receipt",()=>{
 assert.equal(reviews.length,2);
 for(const r of reviews){
  assert.ok(verifyNorwegianHotelObservation(r));
  const mutated=structuredClone(r);mutated.observation.lines[0]="wrong hotel";assert.equal(verifyNorwegianHotelObservation(mutated),false);
  const e=entry(r),f=structuredClone(e.facility),s=f.sections.find(s=>s.id===r.sectionId),before=structuredClone(s);
  const receipt={url:r.url,checkedAt:r.checkedAt};
  assert.ok(isNordicReviewDestination("no",f,s,e,r,at));
  assert.equal(isNordicReviewDestination("no",f,s,e,r,"2026-12-31T23:00:00Z"),false);
  assert.equal(isNordicReviewDestination("no",{...f,municipalityCode:"9999"},s,e,r,at),false);
  assert.ok(recordNorwegianHotelAccess126(s,r,receipt,at));
  assert.deepEqual(s.amenities.accessible,{available:true,source:{url:r.observation.url,checkedAt:r.observation.checkedAt},validTo:"2027-06-30",guidance:r.guidance});
  before.amenities.accessible=s.amenities.accessible;before.visit=structuredClone(s.visit);assert.deepEqual(s,before);
  assert.match(r.guidance,/ikke bekreftet|ikke bekreftet adkomst/u);assert.ok(s.visit.notes.includes(r.guidance));
  assert.equal(recordNorwegianHotelAccess126(s,r,{url:r.url,checkedAt:"2027-01-05T00:00:00Z"},"2027-01-05T00:00:00Z"),false);
  assert.equal(s.amenities.accessible.source.checkedAt,r.observation.checkedAt);
  const independent={available:false,source:{url:"https://example.org/current",checkedAt:at}};
  const s2=structuredClone(e.section);s2.amenities.accessible=independent;
  assert.equal(recordNorwegianHotelAccess126(s2,r,receipt,at),false);assert.deepEqual(s2.amenities.accessible,independent);
  assert.ok(recordNorwegianHotelAccess126(s,r,receipt,expired));assert.deepEqual(s.amenities.accessible,{available:null});assert.ok(!s.visit.notes.includes(r.guidance));assert.ok(!s.visit.links.some(l=>l.url===r.observation.url&&l.title===r.visitLinkTitle));
  validateMarketCatalogue("no",{...seed,cardThumbnails:undefined,facilities:[f]});
 }
});
test("Actual static visitor route and finite direct-owner article guard, separate main spa untouched",()=>{
 for(const r of reviews){const e=entry(r),f=structuredClone(e.facility),s=f.sections.find(s=>s.id===r.sectionId);
  const other=f.sections.filter(x=>x.id!==s.id).map(x=>structuredClone(x));
  applyNordicVisitorReview("no",f,s,e,at);assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(f.sections.filter(x=>x.id!==s.id),other);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===r.url&&p.rules.includes(r));assert.ok(page);assert.ok(page.keys.includes("accessible"));
  const old=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"<head><title>Wrong Hotel</title></head><main><h1>Wrong Hotel</h1><p>Pool entry</p></main>",at));
  assert.deepEqual(s,old);
  assert.ok(!nordicReviewedArticles("no",f,expired,true).some(p=>p.rules.includes(r)));
  applyNordicVisitorReview("no",f,s,e,expired);assert.deepEqual(s.amenities.accessible,{available:null});
 }
});
