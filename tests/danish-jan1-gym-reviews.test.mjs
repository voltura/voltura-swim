import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { danishVisitorReviews } from "../scripts/danish-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const at = "2027-01-01T00:25:00Z";
const ids = [
  "dk-svoemmehallen-i-gudenaacenteret","dk-haderslev-svoemmehal","dk-dronning-ingrid-hallerne",
  "dk-hvide-sande-svoemmehal","dk-hobro-svoemmehal","dk-skals-idraetscenter","dk-brande-svoemmecenter",
  "dk-oestervraa-svoemmehal","dk-svoemmecenter-terndrup","dk-oelstykke-svoemmehal",
  "dk-kongeaabadet","dk-skagen-kultur-og-fritidscenter","dk-vadum-svoemmehal","dk-vig-svoemmehal",
  "dk-maribo-svoemmehal","dk-bramming-svoemmehal",
];
const reviews=ids.map(id=>danishVisitorReviews.find(r=>r.sectionId===id && r.amenities?.gym && r.checkedAt.startsWith("2027-01-01T00:")));
assert.ok(reviews.every(Boolean));
function facility(c,id){return c.facilities.find(f=>f.id===id);}
function entry(id){let f=facility(seed,id);return {facility:f,section:f.sections[0]};}
function source(r){return {url:r.url,checkedAt:r.checkedAt};}

test("new operator or membership sources establish fitness at the exact pinned venue, not swimming-ticket access",()=>{
  const candidate=structuredClone(seed);
  for(const id of ids)facility(candidate,id).sections[0].amenities.gym={available:null};
  const prior=structuredClone(candidate);
  for(const r of reviews){
    const f=facility(candidate,r.sectionId),s=f.sections[0],p=facility(prior,r.sectionId).sections[0];
    assert.equal(isNordicReviewDestination("dk",f,s,entry(f.id),r,"2026-12-31T23:59:59Z"),false);
    assert.ok(isNordicReviewDestination("dk",f,s,entry(f.id),r,at));
    assert.ok(recordNordicVisitorFacts(s,r,source(r)));
    assert.deepEqual(s.amenities.gym,{available:true,source:source(r),guidance:r.amenityGuidance.gym});
    assert.ok(s.visit.links.some(l=>l.url===r.url));
    assert.match(r.amenityGuidance.gym,/særskilt|særskilte|separat|klubbens egne|aktuelle offentlige|egne medlems|egen indmelding/iu);
    assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);
  }
  assert.ok(isCatalogue(candidate));
  for(const r of reviews){
    const s=facility(candidate,r.sectionId).sections[0],p=facility(prior,r.sectionId).sections[0];
    s.amenities.gym=p.amenities.gym;
    s.visit=p.visit;
  }
  assert.deepEqual(candidate,prior);
});

test("wrong venue and independently reviewed positive or negative gym information are not overwritten",()=>{
  for(const [i,r] of reviews.entries()){
    const f=structuredClone(facility(seed,r.sectionId)),s=f.sections[0];
    const current={available:i%2===0,source:{url:"https://example.invalid/independent",checkedAt:at}};
    s.amenities.gym=current;
    const valid=isNordicReviewDestination("dk",f,s,entry(f.id),r,at);
    assert.ok(valid);
    recordNordicVisitorFacts(s,r,source(r));
    assert.deepEqual(s.amenities.gym,current);
    s.address="Wrong facility";
    assert.equal(isNordicReviewDestination("dk",f,s,entry(f.id),r,at),false);
  }
});

test("Hvide Sande kiosk evidence is distinct from the guest gym ticket",()=>{
  const id="dk-hvide-sande-svoemmehal",candidate=structuredClone(seed),f=facility(candidate,id),s=f.sections[0];
  const r=danishVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.cafe&&r.checkedAt.startsWith("2027-01-01T00:"));
  assert.ok(r);
  s.amenities.cafe={available:null};const prior=structuredClone(candidate);
  assert.ok(isNordicReviewDestination("dk",f,s,entry(id),r,at));
  assert.ok(recordNordicVisitorFacts(s,r,source(r)));
  assert.deepEqual(s.amenities.cafe,{available:true,source:source(r),guidance:r.amenityGuidance.cafe});
  assert.ok(isCatalogue(candidate));
  s.amenities.cafe=facility(prior,id).sections[0].amenities.cafe;
  s.visit=facility(prior,id).sections[0].visit;
  assert.deepEqual(candidate,prior);
});
