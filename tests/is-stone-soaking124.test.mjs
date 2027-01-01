import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandStoneSoaking124Reviews as rules} from "../scripts/iceland-stone-soaking124.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-02T00:00:00Z";
function site(r){const f=structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];
 if(r.sectionId==="is-hellulaug")Object.assign(s.pools[0],{length:4,width:3,depthApproximate:0.6});
 return f;
}
for(const r of rules){
 const source={url:r.url,checkedAt:r.checkedAt};
 test(r.sectionId+" reconstructed small stone soaking bath establishes only hotTub",async()=>{
  const f=site(r),s=f.sections[0],b=structuredClone(s),cat={...catalogue,facilities:[f]};
  const before=await collectionHealth(cat,new Date(now));assert.ok(before.queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  assert.ok(recordNordicVisitorFacts(s,r,source,false,now));
  assert.deepEqual(s.amenities.hotTub,{available:true,source,validTo:r.validTo,guidance:r.amenityGuidance.hotTub});
  const copy=structuredClone(s);copy.amenities.hotTub=b.amenities.hotTub;assert.deepEqual(copy,b);assert.ok(isCatalogue(cat));
  const after=await collectionHealth(cat,new Date(now)),later=await collectionHealth(cat,new Date(r.until));
  assert.ok(!after.queue.some(q=>q.section===s.id&&q.field==="hotTub"));assert.ok(later.queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  const f2=site(r),s2=f2.sections[0];assert.ok(applyNordicVisitorReview("is",f2,s2,{facility:f2,section:s2},now));assert.deepEqual(s2.amenities.hotTub,s.amenities.hotTub);
  const page=nordicReviewedArticles("is",f2,now,true).find(p=>p.rules.includes(r));assert.ok(page.keys.includes("hotTub"));
 });
 test(r.sectionId+" rejects mismatches, wrong clocks and independent evidence",()=>{
  for(const alter of [s=>s.address="Other address",s=>s.name="Other venue",s=>s.website="https://example.com/",s=>s.reservationOnly=true,s=>s.poolCount=99,s=>s.pools.push({name:"Other basin"}),s=>s.environment="indoor",s=>s.pools[0].kind="training",s=>s.amenities.hotTub={available:false,source:{url:"https://example.com/",checkedAt:now}},...(r.sectionId==="is-hellulaug"?[s=>s.pools[0].length=5]:[])]){
   const s=site(r).sections[0];alter(s);const b=structuredClone(s);assert.ok(!recordNordicVisitorFacts(s,r,source,false,now));assert.deepEqual(s,b);
  }
  const s=site(r).sections[0],b=structuredClone(s);
  for(const [review,proof,when] of [[{...r,digest:"0".repeat(64)},source,now],[r,{url:"https://example.com/",checkedAt:r.checkedAt},now],[r,{url:r.url,checkedAt:r.until},now],[r,source,r.until],[r,source,"2027-01-01T20:00:00Z"]]){
   assert.ok(!recordNordicVisitorFacts(s,review,proof,false,when));assert.deepEqual(s,b);
  }
 });
}
