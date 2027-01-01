import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {laugarfellConstructedSoaking124 as r} from "../scripts/iceland-laugarfell-constructed-soaking124.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-02T00:00:00Z",source={url:r.url,checkedAt:r.checkedAt};
const site=()=>{const f=structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];
 s.pools=r.poolNames.map((name,i)=>({name,kind:"leisure",temperature:i?[42,44]:[37,39],
   temperatureSource:{url:r.website,checkedAt:"2027-01-01T20:46:40.300Z"}}));
 return f;};
test("Licensed reconstructed Laugarfell's exact stone soaking pots establish only hotTub",async()=>{
 const f=site(),s=f.sections[0],b=structuredClone(s),cat={...catalogue,facilities:[f]};
 const before=await collectionHealth(cat,new Date(now));assert.ok(before.queue.some(q=>q.section===s.id&&q.field==="hotTub"));
 assert.ok(recordNordicVisitorFacts(s,r,source,false,now));
 assert.deepEqual(s.amenities.hotTub,{available:true,source,validTo:r.validTo,guidance:r.amenityGuidance.hotTub});
 const copy=structuredClone(s);copy.amenities.hotTub=b.amenities.hotTub;assert.deepEqual(copy,b);assert.ok(isCatalogue(cat));
 const after=await collectionHealth(cat,new Date(now)),later=await collectionHealth(cat,new Date(r.until));
 assert.ok(!after.queue.some(q=>q.section===s.id&&q.field==="hotTub"));assert.ok(later.queue.some(q=>q.section===s.id&&q.field==="hotTub"));
 const f2=site(),s2=f2.sections[0];assert.ok(applyNordicVisitorReview("is",f2,s2,{facility:f2,section:s2},now));assert.deepEqual(s2.amenities.hotTub,s.amenities.hotTub);
 const page=nordicReviewedArticles("is",f2,now,true).find(p=>p.rules.includes(r));assert.ok(page.keys.includes("hotTub"));
});
test("Missing exact owner receipt, changed physical extent, wrong destination or independent evidence fails closed",()=>{
 for(const alter of [s=>s.address="Other address",s=>s.name="Other venue",s=>s.website="https://example.com/",s=>s.reservationOnly=true,s=>s.poolCount=99,s=>s.pools.push({name:"Other basin"}),s=>s.environment="indoor",s=>s.pools[0].temperatureSource.checkedAt="2026-12-30T00:00:00Z",s=>s.pools[0].temperature=[38,40],s=>s.pools[1].temperatureSource.url="https://example.com/",s=>s.amenities.hotTub={available:false,source:{url:"https://example.com/",checkedAt:now}}]){
  const s=site().sections[0];alter(s);const b=structuredClone(s);assert.ok(!recordNordicVisitorFacts(s,r,source,false,now));assert.deepEqual(s,b);
 }
 const s=site().sections[0],b=structuredClone(s);
 for(const [review,proof,when] of [[{...r,digest:"0".repeat(64)},source,now],[r,{url:"https://example.com/",checkedAt:r.checkedAt},now],[r,{url:r.url,checkedAt:r.until},now],[r,source,r.until],[r,source,"2027-01-01T20:00:00Z"]]){
  assert.ok(!recordNordicVisitorFacts(s,review,proof,false,when));assert.deepEqual(s,b);
 }
});
