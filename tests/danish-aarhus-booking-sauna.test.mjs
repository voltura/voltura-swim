import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {aarhusBookingSauna,aarhusBookingSaunaUrl,aarhusBookingSaunaDigest} from "../scripts/danish-aarhus-booking-sauna.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {readNordicVisitorDocument} from "../scripts/nordic-visitor-document.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T17:14:00Z",after="2027-07-01T12:00:00Z";
test("Aarhus January 2026 association handbook has exactly three finite physical sauna observations",async()=>{
 assert.equal(aarhusBookingSauna.length,3);
 for(const {id,page:pdfPage,proof} of aarhusBookingSauna){
  const retained=seed.facilities.find(f=>f.id===id),f=structuredClone(retained),s=f.sections.find(s=>s.id===id);
  const entry={facility:retained,section:retained.sections.find(s=>s.id===id)},r=nordicVisitorReviews.get(id).find(r=>r.aarhusBookingSauna);
  s.amenities.sauna={available:null};const prior=structuredClone(f);
  const source={url:r.url,checkedAt:r.checkedAt};
  assert.equal(r.pdfPage,pdfPage);assert.equal(r.amenities.sauna,proof);
  assert.equal(r.url,aarhusBookingSaunaUrl);assert.equal(r.digest,aarhusBookingSaunaDigest);
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readNordicVisitorDocument);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual reviewed PDF"),at));
  for(const changed of [{...r,digest:"0".repeat(64)},{...r,pdfPage:1},{...r,amenities:{sauna:"Other venue"}}])
   assert.equal(recordNordicVisitorFacts(s,changed,source),false);
  const wrongPrior=structuredClone(s);
  wrongPrior.amenities.sauna.source={url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"};
  assert.equal(recordNordicVisitorFacts(wrongPrior,r,source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities.sauna,{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance.sauna});
  prior.sections.find(s=>s.id===id).amenities.sauna=structuredClone(s.amenities.sauna);
  assert.deepEqual(f,prior);
  assert.equal(documentedAmenity(s,"sauna","2027-06-30").available,true);
  assert.equal(documentedAmenity(s,"sauna","2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
  const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
  assert.ok(health.queue.some(q=>q.section===s.id&&q.field==="sauna"));
  s.amenities.sauna={available:null};applyNordicVisitorReview("dk",f,s,entry,after);
  assert.equal(s.amenities.sauna.available,null);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);
  s.address="Incorrect facility";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(r)));
 }
});
