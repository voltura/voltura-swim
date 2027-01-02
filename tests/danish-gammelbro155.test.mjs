import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applyGammelbro155 as apply,gammelbro155 as r} from "../scripts/danish-gammelbro155.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T12:00:00Z";
test("Gammelbro separately priced camping sauna and currently documented season closure do not set swimming hours or inclusion",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 assert.deepEqual(s.amenities,{...before.amenities,sauna:{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance}});
 assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.closure,before.closure);assert.deepEqual(s.admission,before.admission);
 assert.deepEqual(s.visit.notes,[...before.visit.notes,r.note]);
 const later=structuredClone(f);apply("dk",later,later.sections[0],entry,"2027-02-01T00:00:00Z");assert.ok(!later.sections[0].visit.notes.includes(r.note));
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.sauna.available,true);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T09:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
  const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.sauna={available:false,source:{url:r.website,checkedAt:now}};apply("dk",n,n.sections[0],entry,now);assert.equal(n.sections[0].amenities.sauna.available,false);
});
