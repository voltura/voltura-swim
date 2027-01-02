import test from "node:test";import assert from "node:assert/strict";
import seed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {applyGodbyTower150 as apply,godbyTower150 as r} from "../scripts/aland-godby-tower150.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const time="2027-01-02T09:41:00Z",f=seed.facilities.find(f=>f.id===r.sectionId);
function draft(){const v=structuredClone(f),s=v.sections[0];return {v,s,entry:{facility:f,section:f.sections[0]}};}
test("three-basin shallow facility and current main-pool imagery pin fixed tower absence",()=>{
 const {v,s,entry}=draft(),before=structuredClone(s);
 assert.equal(apply("ax",v,s,entry,time),true);assert.equal(s.amenities.divingTower.available,false);
 before.amenities.divingTower=s.amenities.divingTower;assert.deepEqual(before,s);assert.equal(apply("ax",v,s,entry,time),false);
});
test("rejects foreign destination, new basin, changed depth, stronger evidence and expiry",()=>{
 for(const [mut,at,m] of [[(v,s)=>s.pools.push({kind:"leisure"}),time,"ax"],[(v,s)=>s.address="Other",time,"ax"],[(v,s)=>s.pools[0].depth=[1.2,3.8],time,"ax"],[(v,s)=>s.amenities.divingTower={available:true},time,"ax"],[()=>{},"2027-01-02T09:35:00Z","ax"],[()=>{},"2027-07-01T00:00:00Z","ax"],[()=>{},time,"dk"]]){
  const {v,s,entry}=draft();mut(v,s);const before=structuredClone(s);assert.equal(apply(m,v,s,entry,at),false);assert.deepEqual(before,s);
 }
});
test("visitor review calls exact function",()=>{const {v,s,entry}=draft();applyNordicVisitorReview("ax",v,s,entry,time);assert.equal(s.amenities.divingTower.available,false);});
