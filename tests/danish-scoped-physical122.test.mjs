import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {danishScopedPhysical122Reviews as reviews,danishScopedPhysical122Readers as readers,scopedPhysical122Tuples} from "../scripts/danish-scoped-physical122.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T23:00:00Z";
test("Physical source readers reject wrong routes and fabricated matching snippets",async()=>{
 assert.equal(new Set(reviews.map(r=>r.url)).size,reviews.length,"Composite sources must not share a cache key");
 for(const r of reviews){
  const read=readers.get(r.sectionId);
  await assert.rejects(read("https://other.invalid/",()=>assert.fail("Wrong source must not fetch")));
  let calls=0;
  await assert.rejects(read(r.url,async()=>{calls++;return new Response("<main>Pool 25 meters. No gym or tower.</main>",{status:200})}));
  assert.ok(calls>=1&&calls<=2);
 }
});
test("One scoped physical answer only resolve exact section slots and expire",async()=>{
 for(const r of reviews){
  const after=r.danishScopedPhysical122ValidTo==="2027-04-30"?"2027-05-01T12:00:00Z":"2027-07-01T12:00:00Z";
  const retained=seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)),f=structuredClone(retained),s=f.sections.find(s=>s.id===r.sectionId);
  const entry={facility:retained,section:retained.sections.find(s=>s.id===r.sectionId)},source={url:r.url,checkedAt:r.checkedAt};
  for(const key of Object.keys(r.amenities))s.amenities[key]={available:null};
  const baseline=structuredClone(f);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readers.get(r.sectionId));
  assert.deepEqual(page.rules,[r],"Composite source must not replace an independent existing reader");
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  assert.equal(recordNordicVisitorFacts({...s,address:"Other address"},r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,website:"https://other.invalid"},r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,id:"dk-kai-vandkulturhuset-papiroeen-other"},r,source),false);
  const protectedSection=structuredClone(s);
  for(const key of Object.keys(r.amenities))protectedSection.amenities[key]={available:true,source:{url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
  for(const key of Object.keys(r.amenities))protectedSection.amenities[key]={available:null,source:{url:"https://other.invalid",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,pools:[...s.pools,{name:"Other basin"}]},r,source),false);
  const b=Buffer.from(JSON.stringify(scopedPhysical122Tuples[r.sectionId]));
  assert.equal(createHash("sha256").update(b).digest("hex"),r.digest);
  applyNordicReviewedArticle(page,s,b,at);
  for(const key of Object.keys(r.amenities)){
   assert.deepEqual(s.amenities[key],{available:!r.absent.includes(key),source,validTo:r.danishScopedPhysical122ValidTo,guidance:r.amenityGuidance[key]});
   baseline.sections.find(x=>x.id===s.id).amenities[key]=structuredClone(s.amenities[key]);
   assert.equal(documentedAmenity(s,key,r.danishScopedPhysical122ValidTo).available,!r.absent.includes(key));
   assert.equal(documentedAmenity(s,key,after.slice(0,10)).available,null);
  }
  assert.deepEqual(f,baseline);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
  const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
  for(const key of Object.keys(r.amenities)){
   assert.ok(health.queue.some(q=>q.section===s.id&&q.field===key));
   s.amenities[key]={available:null};
  }
  applyNordicVisitorReview("dk",f,s,entry,after);
  for(const key of Object.keys(r.amenities))assert.equal(s.amenities[key].available,null);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after}),false);
 }
});


test("Brædstrup accepts only its established entrance/postal address witness",()=>{
 const r=reviews.find(r=>r.sectionId==="dk-braedstrup-svoemmehal"),s=structuredClone(seed.facilities.find(f=>f.id===r.sectionId).sections[0]);
 s.amenities.hotTub={available:null};s.address="Rådhusgade 1-3, 8740 Brædstrup";const receipt={url:r.url,checkedAt:r.checkedAt};
 assert.equal(recordNordicVisitorFacts({...s,location:[s.location[0]+0.001,s.location[1]]},r,receipt),false);
 assert.equal(recordNordicVisitorFacts(s,r,receipt),true);assert.equal(s.address,"Rådhusgade 1-3, 8740 Brædstrup");
});
