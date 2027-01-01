import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {naestvedPublicGymUrl,naestvedFacilitiesUrl,inspectNaestvedFacilities,inspectNaestvedEngineer,inspectNaestvedPlan,readNaestvedPublicGym} from "../scripts/danish-naestved-public-gym.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T17:35:00Z",after="2027-07-01T12:00:00Z";
test("Næstved plan reader requires current exact owner, completed engineering and full original drawing",async()=>{
 const fake="<main>Næstved Svømmehal har 7 bassiner Hele kælderen under Næstved Svømmehal rummer store mængder teknik</main>";
 assert.throws(()=>inspectNaestvedFacilities(fake));
 assert.throws(()=>inspectNaestvedEngineer("<main>a basement level housing technical rooms and a technical upper floor accommodating the large ventilation systems</main>"));
 assert.throws(()=>inspectNaestvedPlan(Buffer.alloc(944129)));
 assert.throws(()=>inspectNaestvedPlan(Buffer.from("%PDF-changed")));
 let calls=0;
 await assert.rejects(readNaestvedPublicGym(naestvedPublicGymUrl,async()=>{calls++;return new Response(fake,{status:200})}));
 assert.equal(calls,1);
 await assert.rejects(readNaestvedPublicGym(naestvedFacilitiesUrl,()=>assert.fail("Wrong source must not fetch")));
});
test("Næstved ordinary public gym absence is precise, independent and finite",async()=>{
 for(const id of ["dk-naestved-svoemmehal"]){
  const retained=seed.facilities.find(f=>f.id===id),f=structuredClone(retained),s=f.sections.find(s=>s.id===id);
  const entry={facility:retained,section:retained.sections.find(s=>s.id===id)},r=nordicVisitorReviews.get(id).find(r=>r.naestvedPublicGym);
  s.amenities.gym={available:null};const prior=structuredClone(f);
  const source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readNaestvedPublicGym);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual reviewed evidence"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  const wrongPrior=structuredClone(s);
  wrongPrior.amenities.gym.source={url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"};
  assert.equal(recordNordicVisitorFacts(wrongPrior,r,source),false);
  const positive=structuredClone(s);
  positive.amenities.gym={available:true,source:{url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"}};
  assert.equal(recordNordicVisitorFacts(positive,r,source),false);
  assert.equal(recordNordicVisitorFacts({...s,address:"Other address"},r,source),false);
  assert.equal(recordNordicVisitorFacts(s,{...r,pdfPage:2},source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities.gym,{available:false,source,validTo:"2027-06-30",guidance:r.amenityGuidance.gym});
  prior.sections.find(s=>s.id===id).amenities.gym=structuredClone(s.amenities.gym);
  assert.deepEqual(f,prior);
  assert.equal(documentedAmenity(s,"gym","2027-06-30").available,false);
  assert.equal(documentedAmenity(s,"gym","2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
  const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
  assert.ok(health.queue.some(q=>q.section===s.id&&q.field==="gym"));
  s.amenities.gym={available:null};applyNordicVisitorReview("dk",f,s,entry,after);
  assert.equal(s.amenities.gym.available,null);
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);
  s.address="Incorrect facility";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(r)));
 }
});
