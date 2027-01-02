import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyThy157 as apply,thy157 as r} from "../scripts/danish-thy157.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T12:52:00Z";
test("Thyhallen current six-basin inventory distinguishes springboards and integrated bubbles",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 for(const [field,guidance]of Object.entries(r.fields))before.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.divingTower.available,false);assert.equal(a.sections[0].amenities.hotTub.available,false);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T12:20:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
 const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.divingTower={available:true,source:{url:r.website,checkedAt:now}};apply("dk",n,n.sections[0],entry,now);assert.equal(n.sections[0].amenities.divingTower.available,true);
 const old=structuredClone(f);old.sections[0].amenities.divingTower={available:null,source:{url:r.website,checkedAt:"2026-12-30T04:22:01.648Z"}};assert.equal(apply("dk",old,old.sections[0],entry,now),true);assert.equal(old.sections[0].amenities.divingTower.available,false);
});