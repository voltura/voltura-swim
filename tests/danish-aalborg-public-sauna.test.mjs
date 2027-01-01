import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {aalborgPublicSaunaUrl,aalborgPublicHallUrl,aalborgPublicSaunaDigest,aalborgPublicSaunaIds,inspectAalborgPublicHalls,inspectAalborgSaunaMinutes,readAalborgPublicSauna} from "../scripts/danish-aalborg-public-sauna.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T17:14:00Z",after="2027-07-01T12:00:00Z";
// Digest tuple only, no source PDF or raw pages in the fixture.
const reviewedTuple=Buffer.from(JSON.stringify(["c585ac7cc9935ed8f2e2ff28cc89ed9029ff4e807b1657277cf984880140fa34","c970521fa6949c80c75d58d852a9175f7490fd142740c50835acdf5b2b9505a0","52712cfa1f21e7dbf00f38fbb0e3bbfcef5f1e8de16ffc60808825541d1493ff"]));
test("Aalborg exact current named hall list and complete decision pages must agree",async()=>{
 assert.equal(createHash("sha256").update(reviewedTuple).digest("hex"),aalborgPublicSaunaDigest);
 const fake=`<title>Svømmehaller med offentlig åbningstid - Aalborg Kommune</title><link rel="canonical" href="${aalborgPublicHallUrl}"><main>Gigantium Haraldslund Vand- og Kulturhus Nibe Svømmebad Skansen Vadum Svømmehal</main>`;
 assert.throws(()=>inspectAalborgPublicHalls(fake));
 assert.throws(()=>inspectAalborgPublicHalls(fake.replace("Vadum Svømmehal","Other bath")));
 for(const pages of [[],["Drøftedes.","alle kommunale svømmehaller på nær Gl. Lindholm; undlade lukning af saunaer i de offentligt åbne svømmehaller"],["Changed","Changed"]]){
  assert.throws(()=>inspectAalborgSaunaMinutes(pages,30));
  assert.throws(()=>inspectAalborgSaunaMinutes(pages,27));
 }
 let calls=0;
 await assert.rejects(readAalborgPublicSauna(aalborgPublicSaunaUrl,async()=>{calls++;return new Response(fake,{status:200})}));
 assert.equal(calls,1);
 await assert.rejects(readAalborgPublicSauna(aalborgPublicHallUrl,()=>assert.fail("Wrong source must not fetch")));
});
test("Aalborg public sauna review only answers two exact physical venues and expires",async()=>{
 for(const id of aalborgPublicSaunaIds){
  const retained=seed.facilities.find(f=>f.id===id),f=structuredClone(retained),s=f.sections.find(s=>s.id===id);
  const entry={facility:retained,section:retained.sections.find(s=>s.id===id)},r=nordicVisitorReviews.get(id).find(r=>r.aalborgPublicSauna);
  s.amenities.sauna={available:null};const prior=structuredClone(f);
  const source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readAalborgPublicSauna);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual reviewed evidence"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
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
