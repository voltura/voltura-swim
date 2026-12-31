import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";

test("Vadsø's baby family sessions stay distinct from organised lessons and unknown end times",async()=>{
  const id="no-vadso-svommehall",review=swimOrganiserReviews.find(r=>r.sectionId===id&&r.key==="babysim");
  const {refreshNordicSwimOrganisers,swimOrganiserPages}=swimOrganiserCollector([review]);
  const facility=structuredClone(catalogue.facilities.find(f=>f.id===id)),section=facility.sections[0];
  const candidate={market:"no",facilities:[facility]},reviewedSeed=structuredClone(candidate),old=structuredClone(section);
  const args={candidate,reviewedSeed,checkedAt:"2026-12-31T12:48:20Z",report:assert.fail,canStartSource:()=>false,sharedDownload:async()=>assert.fail("Unexpected download")};
  assert.ok(swimOrganiserPages(facility,section,"2027-01-16").some(p=>p.keys.includes("babysim")));
  assert.equal(await refreshNordicSwimOrganisers(args),true);
  assert.equal(section.amenities.babysim.available,true);
  assert.match(section.amenities.babysim.guidance,/ikke bekreftet instruktørkurs/u);
  for(const key of ["hours","exceptions","pools","booking"])assert.deepEqual(section[key],old[key]);
  assert.deepEqual(section.amenities.classes,old.amenities.classes);
  assert.deepEqual(swimOrganiserPages(facility,section,"2027-02-01"),[]);
  const wrong=structuredClone(facility);wrong.operator="Different municipality";
  assert.deepEqual(swimOrganiserPages(wrong,wrong.sections[0],"2027-01-16"),[]);
});
