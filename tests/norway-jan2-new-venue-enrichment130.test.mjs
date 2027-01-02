import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianNewVenue130Reviews as reviews,norwegianNewVenue130Readers as readers,newVenue130Tuples} from "../scripts/norwegian-new-venue-physical130.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
const at="2027-01-02T03:30:00Z";
const f=r=>structuredClone(seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)));
const hash=b=>createHash("sha256").update(b).digest("hex");
test("Exact Breivikbotn dimensions and separate boblebasseng plus Kyrksæterøra standing infant programme",async()=>{
 for(const r of reviews.filter(r=>!r.from)){
  const venue=f(r),s=venue.sections.find(s=>s.id===r.sectionId),key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  s.amenities[key]={available:null};
  const before=structuredClone(venue),p=nordicReviewedArticles("no",venue,at,true).find(p=>p.rules.includes(r)),read=readers.get(r.sectionId);
  assert.equal(p.readDocument,read);
  await assert.rejects(read("https://other.invalid",()=>assert.fail("wrong route")));
  await assert.rejects(read(r.url,async()=>new Response("<main>New pool</main>",{status:200})));
  assert.equal(recordNordicVisitorFacts({...s,address:"Another site"},r,source),false);
  assert.equal(recordNordicVisitorFacts(s,r,source,false,r.until),false);
  const bytes=Buffer.from(JSON.stringify(newVenue130Tuples[r.sectionId]));assert.equal(hash(bytes),r.digest);
  assert.throws(()=>applyNordicReviewedArticle(p,s,Buffer.from("changed"),at));
  applyNordicReviewedArticle(p,s,bytes,at);
  const b=before.sections.find(x=>x.id===s.id);
  b.amenities[key]={available:true,source,validTo:r.norwegianNewVenue130ValidTo,guidance:r.amenityGuidance[key]};
  if(s.id==="no-breivikbotn-folkebad"){b.pools=[{name:"Basseng",kind:"leisure",length:12.5,width:8.5},{name:"Boblebasseng",kind:"leisure"}];b.sources.poolMeasurements=source;}
  assert.deepEqual(venue,before);assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.equal(recordNordicVisitorFacts(s,r,source),false);
  assert.ok(!nordicReviewedArticles("no",venue,r.until,true).some(p=>p.rules.includes(r)));
 }
});
test("Skuret dated movement sessions cannot activate before local Jan5, expire Jan13, preserve separate sea bath and exact booking",()=>{
 const r=reviews.find(r=>r.sectionId==="no-skuret-sauna"),venue=f(r),s=venue.sections[1],entry={facility:seed.facilities.find(x=>x.id===venue.id),section:seed.facilities.find(x=>x.id===venue.id).sections[1]},source={url:r.url,checkedAt:r.checkedAt};
 s.amenities.classes={available:null};const before=structuredClone(venue);
 assert.equal(recordNordicVisitorFacts(s,r,source,false,at),false);
 assert.equal(applyNordicVisitorReview("no",venue,s,entry,at),false);
 assert.ok(!nordicReviewedArticles("no",venue,at,true).some(p=>p.rules.includes(r)));
 assert.equal(recordNordicVisitorFacts(s,r,source,false,r.from),true);
 before.sections[1].amenities.classes={available:true,source,validTo:"2027-01-12",guidance:r.amenityGuidance.classes};
 assert.deepEqual(venue,before);
 assert.ok(nordicReviewedArticles("no",venue,r.from,true).some(p=>p.rules.includes(r)));
 assert.equal(documentedAmenity(s,"classes","2027-01-13").available,null);
 assert.equal(recordNordicVisitorFacts(s,r,source,false,r.until),false);
});
