import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {applyRiversidePhysical150 as apply,riversidePhysical150 as r} from "../scripts/iceland-riverside-physical150.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T09:37:00Z",f=seed.facilities.find(f=>f.id===r.sectionId);
function draft(){const v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
test("complete compact booked spa inventory and current photos pin ordinary physical scope",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(apply("is",v,s,entry,time),true);
 for(const field of ["gym","divingTower"]){assert.equal(s.amenities[field].available,false);before.amenities[field]=s.amenities[field];}
 assert.deepEqual(before,s);assert.equal(apply("is",v,s,entry,time),false);
});
test("rejects foreign destination, new basin, changed or conflicting physical evidence and expiry",()=>{
 for(const [mut,at,m] of [[(v,s)=>s.pools.push({kind:"leisure"}),time,"is"],[(v,s)=>s.address="Other",time,"is"],[(v,s)=>s.amenities.hotTub.available=false,time,"is"],[()=>{},"2027-01-02T09:30:00Z","is"],[()=>{},"2027-07-01T00:00:00Z","is"],[()=>{},time,"dk"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(apply(m,v,s,entry,at),false);assert.deepEqual(before,s);
 }
});
test("preserves stronger live facts and visitor review entrypoint",()=>{
 const {v,s,entry}=draft(),known={available:true,source:{url:r.url,checkedAt:time}};s.amenities.gym=known;
 assert.equal(apply("is",v,s,entry,time),true);assert.deepEqual(s.amenities.gym,known);
 const a=draft();applyNordicVisitorReview("is",a.v,a.s,a.entry,time);assert.equal(a.s.amenities.gym.available,false);assert.equal(a.s.amenities.divingTower.available,false);
});
