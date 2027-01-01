import test from "node:test";
import assert from "node:assert/strict";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserCollector, swimOrganiserPages } from "../scripts/swim-organisers.mjs";
import { weeklyReviewSlots } from "../scripts/nordic-review-slots.mjs";
import { documentedAmenity } from "../src/model.ts";

const item = swimOrganiserReviews.find(r => r.sectionId === "fi-regatta-spa" && r.key === "classes");
const at="2026-12-31T23:53:04.701Z";
function target(){
  const [name,operator,municipalityCode,pool,address,environment,reservationOnly]=item.destination;
  return {id:item.facilityId,name,operator,municipalityCode,sections:[{
    id:item.sectionId,name:pool,address,environment,reservationOnly,website:item.website,
    amenities:{classes:{available:null}},hours:[{source:"preserved"}],admission:[{source:"preserved"}],
  }]};
}

test("Regatta's municipal courses remain separate from Astrea, school and general spa admissions",async()=>{
  const seed={market:"fi",facilities:[target()]};
  const candidate=structuredClone(seed),f=candidate.facilities[0],s=f.sections[0],old=structuredClone(s);
  assert.deepEqual(swimOrganiserPages(f,s,"2026-12-30"),[]);
  assert.equal(swimOrganiserPages(f,s,"2027-01-01").length,1);
  assert.deepEqual(swimOrganiserPages(f,{...s,address:"Astrea"},"2027-01-01"),[]);
  assert.deepEqual(swimOrganiserPages({...f,name:"Astrean allas"},s,"2027-01-01"),[]);
  const {refreshNordicSwimOrganisers}=swimOrganiserCollector([item]);
  const args={candidate,reviewedSeed:seed,sharedDownload:async()=>assert.fail("Unexpected download"),
    canStartSource:()=>false,report:assert.fail};
  assert.equal(await refreshNordicSwimOrganisers({...args,checkedAt:"2026-12-31T23:53:04.500Z"}),false);
  assert.equal(await refreshNordicSwimOrganisers({...args,checkedAt:at}),true);
  assert.deepEqual(s.amenities.classes,{available:true,source:{url:item.url,checkedAt:item.checkedAt},
    validTo:"2027-03-18",guidance:item.guidance});
  assert.deepEqual(s.hours,old.hours);
  assert.deepEqual(s.admission,old.admission);
  assert.equal(documentedAmenity(s,"classes","2027-03-18").available,true);
  assert.equal(documentedAmenity(s,"classes","2027-03-19").available,null);
  assert.equal(await refreshNordicSwimOrganisers({...args,checkedAt:"2027-03-19T00:00:00Z"}),true);
  assert.deepEqual(s.amenities.classes,{available:null});
});

test("Finnish organiser weekly capacity remains one source per planned slot",()=>{
  const slots=[...weeklyReviewSlots(swimOrganiserReviews.filter(r=>r.market==="fi").map(r=>r.url)).values()];
  assert.equal(new Set(slots).size,slots.length);
});
