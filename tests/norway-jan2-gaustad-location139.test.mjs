import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import test from "node:test";
import {applyGaustadLocation139,correctedGaustadDestination} from "../scripts/norwegian-reviewed-location.mjs";
import {matchesNordicReviewPin,isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
const seed=JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8")),owner=seed.facilities.find(f=>f.id==="no-gaustadbadet"),entry={facility:owner,section:owner.sections[0]};
const at="2027-01-02T08:00:00Z",priorAddress=entry.section.address;
const proof={sectionId:owner.id,destination:[owner.name,owner.operator,owner.municipalityCode,entry.section.name,priorAddress,entry.section.environment,false],website:entry.section.website,checkedAt:"2026-12-25T06:45:52.337Z"};
test("Gaustadbadet exact corrected civic pin retains historic owner proof",()=>{
 const f=structuredClone(owner),s=f.sections[0],before=structuredClone(s);
 assert.equal(applyGaustadLocation139(f,s,entry,at),true);
 assert.equal(s.address,"Lervikveien 9, 1626 Manstad");assert.deepEqual(s.location,[59.26612205849393,10.773155623684769]);
 assert.equal(correctedGaustadDestination(f,s,priorAddress),true);
 assert.equal(matchesNordicReviewPin(f,s,proof.destination),true);
 assert.equal(isNordicReviewDestination("no",f,s,entry,proof,at),true);
 assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.admission,before.admission);assert.deepEqual(s.pools,before.pools);
 assert.deepEqual(s.amenities,before.amenities);for(const k of Object.keys(before.sources))assert.deepEqual(s.sources[k],before.sources[k]);
 assert.equal(applyGaustadLocation139(f,s,entry,at),false);
 s.sources.location.checkedAt="2027-01-02T04:27:43Z";assert.equal(correctedGaustadDestination(f,s,priorAddress),false);
});
test("Gaustadbadet never replaces an independent point, wrong identity or early date",()=>{
 for(const patch of [s=>s.location=[0,0],s=>s.sources.location={url:"https://other.invalid",checkedAt:at},s=>s.address="Other address",s=>s.website="https://other.invalid"]){
  const f=structuredClone(owner),s=f.sections[0];patch(s);const saved=structuredClone(s);
  assert.equal(applyGaustadLocation139(f,s,entry,at),false);assert.deepEqual(s,saved);
 }
 const f=structuredClone(owner),s=f.sections[0];assert.equal(applyGaustadLocation139(f,s,entry,"2027-01-02T04:28:00Z"),false);
});
