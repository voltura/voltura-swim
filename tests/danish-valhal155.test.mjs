import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applyValhal155 as apply,valhal155} from "../scripts/danish-valhal155.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===valhal155.sectionId),entry={facility:f,section:f.sections[0]};
const now="2027-01-02T12:00:00Z";
test("Valhal club-specific hours, age and handrail guidance never sets a public timetable or exercise class",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);
 assert.equal(apply("dk",v,s,entry,now),false);
 assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.hours,before.hours);
 assert.deepEqual(s.visit.notes,[...before.visit.notes,valhal155.note]);assert.equal(s.visit.links.length,before.visit.links.length+4);
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.ok(a.sections[0].visit.notes.includes(valhal155.note));
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T09:00:00Z"],[()=>{},"2027-06-21T00:00:00Z"]]){
  const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
});
