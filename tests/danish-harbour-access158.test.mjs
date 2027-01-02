import assert from "node:assert/strict";import test from "node:test";
import seed from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {isCatalogue} from "../src/catalogue-schema.mjs";
import {applyHarbourAccess158 as apply,harbourAccess158 as rules} from "../scripts/danish-harbour-access158.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const now="2027-01-02T13:15:00Z";
for(const r of rules)test(r.sectionId+" scoped mobility access verified from current sources and named on-site audit, no future bath",()=>{
 const f=seed.facilities.find(f=>f.id===r.sectionId),entry={facility:f,section:f.sections[0]},v=structuredClone(f),s=v.sections[0],before=structuredClone(s);
 assert.equal(apply("dk",v,s,entry,now),true);assert.equal(apply("dk",v,s,entry,now),false);
 before.amenities.accessible={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance};
 if(r.note){before.visit.notes.push(r.note);before.visit.links.push({url:r.noteUrl,title:r.noteTitle});}
 assert.deepEqual(s,before);assert.equal(isCatalogue({...seed,facilities:[v]}),true);
 const a=structuredClone(f);applyNordicVisitorReview("dk",a,a.sections[0],entry,now);assert.equal(a.sections[0].amenities.accessible.available,false);
 for(const [mut,time] of [[v=>{v.name="Other";},now],[v=>{v.sections[0].pools.push({kind:"leisure"});},now],[()=>{},"2027-01-02T12:52:00Z"],[()=>{},"2027-04-01T00:00:00Z"]]){
 const n=structuredClone(f);mut(n);const original=structuredClone(n);assert.equal(apply("dk",n,n.sections[0],entry,time),false);assert.deepEqual(n,original);
 }
 const n=structuredClone(f);n.sections[0].amenities.accessible={available:true,source:{url:r.website,checkedAt:now}};apply("dk",n,n.sections[0],entry,now);assert.equal(n.sections[0].amenities.accessible.available,true);
});
