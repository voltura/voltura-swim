import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applySydthyYoga157 as apply,sydthyYoga157 as r} from "../scripts/danish-sydthy-yoga157.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T12:52:00Z";
test("Sydthy Kurbad recurring separately booked yoga day series is not weekly pool class",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 before.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-21",guidance:r.guidance};
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.classes.available,true);
 const other=seed.facilities.find(f=>f.id==="dk-sydthy-svoemmebad"),b=structuredClone(other);assert.equal(apply("dk",b,b.sections[0],{facility:other,section:other.sections[0]},now),false);assert.deepEqual(b,other);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T12:20:00Z"],[()=>{},"2027-05-22T00:00:00Z"]]){
 const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.classes={available:false,source:{url:r.website,checkedAt:now}};assert.equal(apply("dk",n,n.sections[0],entry,now),false);
});