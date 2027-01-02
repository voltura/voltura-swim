import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyFaarup156 as apply,faarup156 as r} from "../scripts/danish-faarup156.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T12:25:00Z";
test("Fårup exact current waterpark aerial and map distinguish waterslide structures from fixed diving tower",()=>{
 for(const projected of [false,true]){const v=structuredClone(f),s=v.sections[0];if(projected)s.pools=[{name:"Bølgebassinet",kind:"leisure"}];
 const before=structuredClone(s);assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 before.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);}
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.divingTower.available,false);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T11:00:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
  const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.divingTower={available:true,source:{url:r.website,checkedAt:now}};assert.equal(apply("dk",n,n.sections[0],entry,now),false);
});
