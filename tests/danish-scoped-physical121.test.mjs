import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {danishScopedPhysical121Reviews as reviews,danishScopedPhysical121Readers as readers,scopedPhysical121Tuples} from "../scripts/danish-scoped-physical121.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T22:30:00Z";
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
  const after="2027-07-01T12:00:00Z";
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
  const b=Buffer.from(JSON.stringify(scopedPhysical121Tuples[r.sectionId]));
  assert.equal(createHash("sha256").update(b).digest("hex"),r.digest);
  applyNordicReviewedArticle(page,s,b,at);
  for(const key of Object.keys(r.amenities)){
   assert.deepEqual(s.amenities[key],{available:!r.absent.includes(key),source,validTo:r.danishScopedPhysical121ValidTo,guidance:r.amenityGuidance[key]});
   baseline.sections.find(x=>x.id===s.id).amenities[key]=structuredClone(s.amenities[key]);
   assert.equal(documentedAmenity(s,key,r.danishScopedPhysical121ValidTo).available,!r.absent.includes(key));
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

test("Valhal bridge guidance only adds exact dated note and link without changing accessibility",async()=>{
 const {danishValhalBridge121Review:r,readValhalBridge121:read,valhal121Tuple:tuple}=await import("../scripts/danish-valhal-bridge121.mjs");
 const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections.find(s=>s.id===r.sectionId);
 s.visit.notes=[...r.supplementalVisit.priorNotes];delete s.sources.visit;
 const before=structuredClone(s);
 const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
 assert.equal(page.readDocument,read);
 await assert.rejects(read("https://other.invalid",()=>assert.fail("Wrong source must not fetch")));
 await assert.rejects(read(r.url,async()=>new Response("<main>Changed</main>")));
 applyNordicReviewedArticle(page,s,Buffer.from(JSON.stringify(tuple)),at);
 assert.deepEqual(s.visit.notes,[...before.visit.notes,r.supplementalVisit.note]);
 assert.deepEqual(s.visit.links,[...before.visit.links,{title:r.visitLinkTitle,url:r.url}]);
 before.visit=s.visit;assert.deepEqual(s,before);
 assert.ok(!nordicReviewedArticles("dk",f,"2027-07-01T12:00:00Z",true).some(p=>p.rules.includes(r)));
});
