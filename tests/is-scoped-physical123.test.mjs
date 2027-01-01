import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandScopedPhysical123Reviews as rules} from "../scripts/iceland-scoped-physical123.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T23:30:00Z",r=rules[0];
const site=()=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
const source={url:r.url,checkedAt:r.checkedAt};
const fields=["sauna","cafe"];
test("Stöðvarfjörður exact pool and changing building excludes only its own dedicated sauna and café",async()=>{
  const f=site(),[s]=f.sections,b=structuredClone(s),cat={...catalogue,facilities:[f]};
  const before=await collectionHealth(cat,new Date(now));
  for(const field of fields)assert.ok(before.queue.some(q=>q.section===s.id&&q.field===field));
  assert.ok(recordNordicVisitorFacts(s,r,source));
  for(const field of fields)assert.deepEqual(s.amenities[field],{available:false,source,validTo:r.validTo,guidance:r.amenityGuidance[field]});
  const unchanged=structuredClone(s);for(const field of fields){if(Object.hasOwn(b.amenities,field))unchanged.amenities[field]=b.amenities[field];else delete unchanged.amenities[field];};
  assert.deepEqual(unchanged,b);assert.ok(isCatalogue(cat));
  const after=await collectionHealth(cat,new Date(now)),later=await collectionHealth(cat,new Date(r.until));
  for(const field of fields){assert.ok(!after.queue.some(q=>q.section===s.id&&q.field===field));assert.ok(later.queue.some(q=>q.section===s.id&&q.field===field));}
  const f2=site(),s2=f2.sections[0];assert.ok(applyNordicVisitorReview("is",f2,s2,{facility:f2,section:s2},now));
  for(const field of fields)assert.deepEqual(s2.amenities[field],s.amenities[field]);
  const page=nordicReviewedArticles("is",f2,now,true).find(p=>p.rules.includes(r));assert.ok(page);
  for(const field of fields)assert.ok(page.keys.includes(field));
  assert.ok(page.rules.every(other=>other.digest===r.digest));
  assert.ok(!nordicReviewedArticles("is",f2,r.until,true).some(p=>p.rules.includes(r)));
});
test("Stöðvarfjörður scope rejects different physical identities, receipt, source clocks and protects independent fields",()=>{
  for(const alter of [s=>s.address="Other address",s=>s.name="Other venue",s=>s.website="https://example.com/",s=>s.reservationOnly=true,s=>s.poolCount=99,s=>s.pools.push({name:"Other basin"}),s=>s.environment="indoor"]){
    const s=site().sections[0];alter(s);const b=structuredClone(s);
    assert.ok(!recordNordicVisitorFacts(s,r,source));assert.deepEqual(s,b);
  }
  const s=site().sections[0],b=structuredClone(s);
  for(const [review,proof] of [[{...r,digest:"0".repeat(64)},source],[r,{url:"https://example.com/other",checkedAt:r.checkedAt}],[r,{url:r.url,checkedAt:r.until}],[r,{url:r.url,checkedAt:"2026-12-31T00:00:00Z"}]]){
    assert.ok(!recordNordicVisitorFacts(s,review,proof));assert.deepEqual(s,b);
  }
  const independent={available:true,source:{url:"https://example.com/independent",checkedAt:now}};
  s.amenities.cafe=structuredClone(independent);assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities.cafe,independent);assert.equal(s.amenities.sauna.available,false);
});
