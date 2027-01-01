import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {swimOrganiserPages,refreshNordicSwimOrganisers} from "../scripts/swim-organisers.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

test("Frederikssund official venue crosswalk preserves the catalogue address and dates club-only baby classes",async()=>{
  const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
  const f=seed.facilities.find(f=>f.id==="dk-frederikssund-svoemmehal");
  const candidate={...seed,facilities:[structuredClone(f)]};
  const actual=candidate.facilities[0],section=actual.sections[0];
  // SvømDanmark venue map 281 [longitude,latitude] and catalogue [latitude,longitude].
  assert.deepEqual(section.location,[55.8296093,12.0923267]);
  assert.equal(section.address,"Kornvænget 2c, 3600 Frederikssund");
  const pages=day=>swimOrganiserPages(actual,section,day).filter(p=>p.keys.includes("babysim"));
  const run=checkedAt=>refreshNordicSwimOrganisers({candidate,reviewedSeed:seed,checkedAt,
    canStartSource:()=>false,sharedDownload:()=>assert.fail("unscheduled download"),report:()=>{}});
  assert.deepEqual(pages("2027-01-03"),[]);
  assert.equal(pages("2027-01-04").length,1);
  assert.deepEqual(swimOrganiserPages(actual,{...section,address:"Bonderupvej 2, 3600 Frederikssund"},"2027-01-04"),[]);
  await run("2027-01-03T22:59:00Z");assert.notEqual(section.amenities.babysim?.available,true);
  await run("2027-01-03T23:00:00Z");assert.equal(section.amenities.babysim.available,true);
  assert.match(section.amenities.babysim.guidance,/wellnessbassinet/u);
  assert.match(section.amenities.babysim.guidance,/Dette er ikke offentlig åbningstid/u);
  assert.deepEqual(section.hours,f.sections[0].hours);
  assert.equal(section.address,f.sections[0].address);
  assert.equal(isCatalogue(candidate),true);
  await run("2027-02-01T10:00:00Z");assert.equal(section.amenities.babysim.available,true);
  assert.equal(section.amenities.babysim.source.url,"https://www.frederikssundswim.dk/team/276");
  assert.equal(section.amenities.babysim.validTo,"2027-03-08");
  assert.match(section.amenities.babysim.guidance,/2–6 måneder/u);
  await run("2027-03-09T10:00:00Z");assert.deepEqual(section.amenities.babysim,{available:null});
  await run("2027-03-17T10:00:00Z");assert.equal(section.amenities.babysim.available,true);
  assert.equal(section.amenities.babysim.source.url,"https://www.frederikssundswim.dk/team/237");
  assert.equal(section.amenities.babysim.validTo,"2027-06-16");
  assert.match(section.amenities.babysim.guidance,/6–12 måneder/u);
  await run("2027-06-17T10:00:00Z");assert.deepEqual(section.amenities.babysim,{available:null});
});
