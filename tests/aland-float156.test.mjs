import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyAxFloat156 as apply,axFloat156 as rows} from "../scripts/aland-float156.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T12:25:00Z";
test("Grelsby tower scope and Saunax safety notes preserve separate visitor facilities and public-booking uncertainty",()=>{
 for(const r of rows){const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("ax",v,s,entry,now),true,r.sectionId);assert.equal(apply("ax",v,s,entry,now),false);
 if(r.guidance)before.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(r.note){before.visit.notes.push(r.note);before.visit.links.push({title:r.noteTitle,url:r.url});}
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("ax",a,a.sections[0],entry,now);if(r.guidance)assert.equal(a.sections[0].amenities.divingTower.available,false);if(r.note)assert.ok(a.sections[0].visit.notes.includes(r.note));
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T11:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
  const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("ax",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }}
});
