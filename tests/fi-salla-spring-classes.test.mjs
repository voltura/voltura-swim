import test from "node:test";
import assert from "node:assert/strict";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserCollector, swimOrganiserPages } from "../scripts/swim-organisers.mjs";
import { weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { documentedAmenity } from "../src/model.ts";

const item = swimOrganiserReviews.find(r => r.sectionId === "fi-holiday-club-salla" && r.key === "classes");
const at = "2026-12-31T23:50:08.320Z";
function target(){
  const [name,operator,municipalityCode,pool,address,environment,reservationOnly]=item.destination;
  return {id:item.facilityId,name,operator,municipalityCode,sections:[{
    id:item.sectionId,name:pool,address,environment,reservationOnly,website:item.website,
    amenities:{classes:{available:null}},hours:[{source:"preserved"}],admission:[{source:"preserved"}],
  }]};
}

test("Visit Salla's spring classes have exact pool identity, real observation and expiry",async()=>{
  const seed={market:"fi",facilities:[target()]};
  const candidate=structuredClone(seed),f=candidate.facilities[0],s=f.sections[0];
  const old=structuredClone(s);
  assert.deepEqual(swimOrganiserPages(f,s,"2026-12-30"),[]);
  assert.equal(swimOrganiserPages(f,s,"2027-01-01").length,1);
  assert.deepEqual(swimOrganiserPages(f,{...s,address:"Another street"},"2027-01-01"),[]);
  assert.deepEqual(swimOrganiserPages({...f,operator:"Another operator"},s,"2027-01-01"),[]);
  const {refreshNordicSwimOrganisers}=swimOrganiserCollector([item]);
  const args={candidate,reviewedSeed:seed,sharedDownload:async()=>assert.fail("Unexpected download"),
    canStartSource:()=>false,report:assert.fail};
  assert.equal(await refreshNordicSwimOrganisers({...args,checkedAt:"2026-12-31T23:49:58Z"}),false);
  assert.equal(await refreshNordicSwimOrganisers({...args,checkedAt:at}),true);
  assert.deepEqual(s.amenities.classes,{available:true,source:{url:item.url,checkedAt:item.checkedAt},
    validTo:"2027-04-28",guidance:item.guidance});
  assert.deepEqual(s.hours,old.hours);
  assert.deepEqual(s.admission,old.admission);
  assert.equal(documentedAmenity(s,"classes","2027-04-28").available,true);
  assert.equal(documentedAmenity(s,"classes","2027-04-29").available,null);
  assert.equal(await refreshNordicSwimOrganisers({...args,checkedAt:"2027-04-29T00:00:00Z"}),true);
  assert.deepEqual(s.amenities.classes,{available:null});
});

test("adding the municipal tourism source does not move existing Finnish organiser slots",()=>{
  const urls=swimOrganiserReviews.filter(r=>r.market==="fi").map(r=>r.url);
  const old=weeklyReviewSlots(urls.filter(u=>u!==item.url)),now=weeklyReviewSlots(urls);
  for(const [url,slot] of old)assert.equal(now.get(url),slot);
  assert.ok(!new Set(old.values()).has(now.get(item.url)));
});
