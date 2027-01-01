import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { danishVisitorReviews } from "../scripts/danish-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T01:25:00Z",before="2027-01-01T01:00:00Z";
const facility=(c,id)=>c.facilities.find(f=>f.id===id);
const section=(c,id)=>facility(c,id).sections[0];
const entry=id=>({facility:facility(seed,id),section:section(seed,id)});
const source=r=>({url:r.url,checkedAt:r.checkedAt});
const fresh=r=>r.checkedAt>before&&r.checkedAt<at;
const visitors=danishVisitorReviews.filter(fresh),organisers=swimOrganiserReviews.filter(r=>r.market==="dk"&&fresh(r));
function candidate(){
  const c=structuredClone(seed);
  for(const r of visitors)for(const key of Object.keys(r.amenities))section(c,r.sectionId).amenities[key]={available:null};
  for(const r of organisers)section(c,r.sectionId).amenities[r.key]={available:null};
  return c;
}
function assertPin(c,r){
  const f=facility(c,r.sectionId),s=f.sections[0];
  assert.equal(isNordicReviewDestination("dk",f,s,entry(f.id),r,before),false);
  assert.ok(isNordicReviewDestination("dk",f,s,entry(f.id),r,at),r.sectionId);
}
test("new facility-specific cafe, sauna and gym reviews preserve existing hours, independent facts and precise scope",()=>{
  assert.equal(visitors.length,23);assert.equal(visitors.reduce((n,r)=>n+Object.keys(r.amenities).length,0),24);
  const c=candidate(),prior=structuredClone(c);
  for(const r of visitors){
    assertPin(c,r);const f=facility(c,r.sectionId),s=f.sections[0],p=section(prior,r.sectionId);
    assert.ok(recordNordicVisitorFacts(s,r,source(r)),r.sectionId);
    for(const key of Object.keys(r.amenities)){
      assert.deepEqual(s.amenities[key],{available:true,source:source(r),guidance:r.amenityGuidance[key]});
      s.amenities[key]={available:false,source:{url:"https://example.invalid/independent",checkedAt:at}};
    }
    const known=structuredClone(s.amenities);recordNordicVisitorFacts(s,r,source(r));assert.deepEqual(s.amenities,known);
    assert.ok(s.visit?.links?.some(link=>link.url===r.url));
    assert.deepEqual(s.hours,p.hours);assert.deepEqual(s.admission,p.admission);assert.deepEqual(s.pools,p.pools);
    const old=s.address;s.address="Wrong venue";assert.equal(isNordicReviewDestination("dk",f,s,entry(f.id),r,at),false);s.address=old;
  }
  assert.ok(isCatalogue(c));
});
const {refreshNordicSwimOrganisers:refresh}=swimOrganiserCollector(organisers);
const noFetch=()=>assert.fail("Reviewed seeding must not download");
const run=(candidate,checkedAt=at)=>refresh({candidate,reviewedSeed:seed,checkedAt,canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});
test("three exact dated or time-limited parent-child swimming offerings carry ages, scope and expiration",async()=>{
  assert.equal(organisers.length,3); const c=candidate(),prior=structuredClone(c);
  assert.equal(await run(c,before),false);assert.deepEqual(c,prior);assert.equal(await run(c),true);
  for(const r of organisers){const s=section(c,r.sectionId);assert.deepEqual(s.amenities[r.key],{available:true,source:source(r),validTo:r.validTo,guidance:r.guidance});assert.deepEqual(s.hours,section(prior,r.sectionId).hours);}
  assert.ok(isCatalogue(c));await run(c,"2027-06-01T00:00:00Z");
  for(const r of organisers)assert.deepEqual(section(c,r.sectionId).amenities[r.key],{available:null});
});
