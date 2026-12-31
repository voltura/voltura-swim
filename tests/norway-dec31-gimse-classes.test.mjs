import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";

test("Gimse named course waitlist is not a guaranteed class date or a public swim session",async()=>{
  const id="no-gimse-svommehall",review=swimOrganiserReviews.find(r=>r.sectionId===id&&r.key==="classes");
  const {refreshNordicSwimOrganisers,swimOrganiserPages}=swimOrganiserCollector([review]);
  const facility=structuredClone(catalogue.facilities.find(f=>f.id===id)),section=facility.sections[0];
  const candidate={market:"no",facilities:[facility]},reviewedSeed=structuredClone(candidate);
  const old=structuredClone(section);
  const checkedAt="2026-12-31T12:38:00Z";
  const args={candidate,reviewedSeed,checkedAt,report:assert.fail,canStartSource:()=>false,sharedDownload:async()=>assert.fail("Unexpected download")};
  assert.ok(swimOrganiserPages(facility,section,"2027-01-05").some(p=>p.keys.includes("classes")));
  assert.equal(await refreshNordicSwimOrganisers(args),true);
  assert.equal(section.amenities.classes.available,true);
  assert.match(section.amenities.classes.guidance,/ikke en bekreftet kursstart/u);
  for(const key of ["hours","exceptions","pools","booking"])assert.deepEqual(section[key],old[key]);
  assert.deepEqual(section.amenities.babysim,old.amenities.babysim);
  assert.deepEqual(swimOrganiserPages(facility,section,"2027-02-01"),[]);
  const wrong=structuredClone(facility);wrong.operator="Different municipality";
  assert.deepEqual(swimOrganiserPages(wrong,wrong.sections[0],"2027-01-05"),[]);
});
