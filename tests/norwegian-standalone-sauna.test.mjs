import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianStandaloneSaunaReviews,recordNorwegianStandaloneSaunaAbsence} from "../scripts/norwegian-standalone-sauna-inventory.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
for(const review of norwegianStandaloneSaunaReviews)test(review.sectionId+" scoped complete standalone sauna, not hotel",()=>{
  const owner=seed.facilities.find(f=>f.id===review.sectionId);
  const old=owner.sections.find(s=>s.id===review.sectionId);
  const fresh=()=>{const s=structuredClone(old);for(const k of review.absent)s.amenities[k]={available:null};return s};
  const source={url:review.url,checkedAt:review.checkedAt};
  const s=fresh(),expected=fresh();
  assert.ok(recordNorwegianStandaloneSaunaAbsence(s,review,source));
  for(const key of review.absent)expected.amenities[key]={available:false,source,validTo:"2027-06-30",guidance:review.amenityGuidance[key]};
  assert.deepEqual(s,expected);
  assert.equal(recordNorwegianStandaloneSaunaAbsence(s,review,source),false);
  for(const mutate of [s=>s.reservationOnly=false,s=>s.pools=[{name:"New basin"}],s=>s.address="Other address",s=>s.amenities.sauna={available:null}]){
    const changed=fresh();mutate(changed);assert.equal(recordNorwegianStandaloneSaunaAbsence(changed,review,source),false);
  }
  assert.equal(recordNorwegianStandaloneSaunaAbsence(fresh(),{...review,digest:"different"},source),false);
  assert.equal(recordNorwegianStandaloneSaunaAbsence(fresh(),review,{...source,checkedAt:review.until}),false);
  const independent=fresh();independent.amenities.hotTub={available:true,source:{url:"https://example.org/independent",checkedAt:source.checkedAt}};
  const prior=structuredClone(independent.amenities.hotTub);
  assert.equal(recordNorwegianStandaloneSaunaAbsence(independent,review,source),review.absent.includes("gym"));
  assert.deepEqual(independent.amenities.hotTub,prior);
  const candidate=structuredClone(owner),atEnd=fresh();candidate.sections=candidate.sections.map(s=>s.id===review.sectionId?atEnd:s);
  applyNordicVisitorReview("no",candidate,atEnd,{facility:owner,section:old},review.until);
  for(const key of review.absent)assert.equal(atEnd.amenities[key].available,null);
  if(review.sectionId==="no-fryserie-badehus"){assert.deepEqual(review.absent,["hotTub"]);assert.equal(s.amenities.gym.available,true);assert.deepEqual(s.amenities.gym,old.amenities.gym);assert.deepEqual(atEnd.amenities.gym,old.amenities.gym);assert.deepEqual(independent.amenities.gym,old.amenities.gym);}
});
