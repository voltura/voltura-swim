import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyVesterbro158 as apply,vesterbro158 as r} from "../scripts/danish-vesterbro158.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T13:15:00Z";
test("Vesterbro post-renovation single pool room, boards not fixed tower, only reviewed old flag retired",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 for(const [field,a] of Object.entries(r.fields))before.amenities[field]={available:a.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:a.guidance};
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.divingTower.available,false);assert.equal(a.sections[0].amenities.hotTub.available,false);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T12:52:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
 const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.divingTower={available:true,source:{url:r.website,checkedAt:now}};assert.equal(apply("dk",n,n.sections[0],entry,now),true);assert.equal(n.sections[0].amenities.divingTower.available,true);
 const w=structuredClone(f);w.sections[0].amenities.divingTower={available:null,source:{url:r.url,checkedAt:"2026-12-30T08:40:10.287Z"}};assert.equal(apply("dk",w,w.sections[0],entry,now),true);assert.equal(w.sections[0].amenities.divingTower.available,false);
});
