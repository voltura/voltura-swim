import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {applySandersvig155 as apply,sandersvig155 as r} from "../scripts/danish-sandersvig155.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T12:00:00Z";
test("Sandersvig documented low pool and dedicated seating answer only tower and rest",()=>{
 for(const projected of [false,true]){const v=structuredClone(f),s=v.sections[0];if(projected)s.pools=[{name:"Stort bassin",kind:"leisure",depth:[0,1.5]},{name:"Boblebad",kind:"leisure"}];
 const before=structuredClone(s);assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 for(const [field,a] of Object.entries(r.fields))before.amenities[field]={available:a.available,source:{url:a.url,checkedAt:a.checkedAt},validTo:"2027-06-30",guidance:a.guidance};
 assert.deepEqual(s,before);}
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.divingTower.available,false);assert.equal(a.sections[0].amenities.relaxArea.available,true);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T09:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
  const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.divingTower={available:true,source:{url:r.website,checkedAt:now}};apply("dk",n,n.sections[0],entry,now);assert.equal(n.sections[0].amenities.divingTower.available,true);
});
