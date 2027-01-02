import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyHladir158 as apply,hladir158 as r} from "../scripts/iceland-hladir158.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},now="2027-01-02T13:15:00Z";
test("Hlaðir exact durable outdoor footprint, unresolved management and refreshments, preserve everything else",()=>{
 const v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("is",v,s,entry,now),true);assert.equal(apply("is",v,s,entry,now),false);
 for(const [field,a] of Object.entries(r.fields))before.amenities[field]={available:a.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:a.guidance};
 before.visit.notes.push(r.note);before.visit.links.push({title:r.noteTitle,url:r.councilDeferred.url});
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("is",a,a.sections[0],entry,now);assert.notEqual(a.sections[0].amenities.cafe?.available,true);assert.equal(a.sections[0].amenities.divingTower.available,false);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T12:52:00Z"],[()=>{},"2027-07-01T00:00:00Z"]]){
 const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("is",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.cafe={available:false,source:{url:r.website,checkedAt:now}};assert.equal(apply("is",n,n.sections[0],entry,now),true);assert.equal(n.sections[0].amenities.cafe.available,false);
});
