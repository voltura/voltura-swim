import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyGrettislaug156 as apply,grettislaug156 as r} from "../scripts/iceland-grettislaug156.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T12:25:00Z";
test("Grettislaug Reykhólum distinguishes recent barrel sauna and actual fixed tower scope from namesake",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("is",v,s,entry,now),true);assert.equal(apply("is",v,s,entry,now),false);
 for(const [field,a]of Object.entries(r.fields))before.amenities[field]={available:a.available,source:{url:a.url,checkedAt:a.checkedAt},validTo:"2027-06-30",guidance:a.guidance};
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("is",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.divingTower.available,false);assert.equal(a.sections[0].amenities.sauna.available,true);
 const other=seed.facilities.find(f=>f.id==="is-grettislaug-reykjastrond"),b=structuredClone(other);assert.equal(apply("is",b,b.sections[0],{facility:other,section:other.sections[0]},now),false);assert.deepEqual(b,other);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T11:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
  const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("is",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.sauna={available:false,source:{url:r.website,checkedAt:now}};apply("is",n,n.sections[0],entry,now);assert.equal(n.sections[0].amenities.sauna.available,false);
});
