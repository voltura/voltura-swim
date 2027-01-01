import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { nordicPoolReviews } from "../scripts/nordic-reviewed-pools.mjs";
import { applyNordicVisitorReview,recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { documentedAmenity } from "../src/model.ts";
const at="2027-01-01T13:48:00Z",expiry="2027-03-31T22:00:00Z";
const kr=nordicPoolReviews.get("no-kragero-svommehall").find(r=>r.url.includes("visittelemark"));
const ba=norwegianVisitorReviews.find(r=>r.sectionId==="no-baerum-idrettspark-svommehall" && r.amenities?.gym!==undefined);
const bath= norwegianVisitorReviews.find(r=>r.sectionId===ba.sectionId && r.amenities?.hotTub!==undefined);
const get=(c,id)=>{const f=c.facilities.find(f=>f.id===id);return {facility:f,section:f.sections.find(s=>s.id===id)};};
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c,hydrate){
  assert.equal(bath.url,"https://nunoarkitektur.no/prosjekter/bad/rud-sv%C3%B8mmehall");
  assert.equal(bath.checkedAt,"2027-01-01T14:29:21.678Z");assert.deepEqual(bath.absent,["hotTub"]);
  const k=get(c,kr.sectionId),b=get(c,ba.sectionId);
  if(hydrate)applyNordicVisitorReview("no",k.facility,k.section,k,"2027-01-01T13:05:00Z");
  const oldK=structuredClone(k.section),oldB=structuredClone(b.section),before=await collectionHealth(c,new Date(at));
  assert.equal(k.section.pools.length,1);assert.equal(k.section.pools[0].length,25);
  assert.equal(k.section.pools[0].temperature,undefined);
  assert.deepEqual(b.section.amenities.gym,{available:null});
  assert.equal(applyNordicVisitorReview("no",k.facility,k.section,k,at),true);
  assert.equal(applyNordicVisitorReview("no",b.facility,b.section,b,at),true);
  oldK.pools[0].temperatureRangeApproximate=[27,32];oldK.pools[0].temperatureSource=src(kr);
  oldB.amenities.gym={available:false,source:src(ba),validTo:"2027-03-31",guidance:ba.amenityGuidance.gym};
  assert.deepEqual(k.section,oldK);assert.deepEqual(b.section,oldB);
  assert.equal(documentedAmenity(b.section,"gym","2027-03-31").available,false);
  assert.equal(documentedAmenity(b.section,"gym","2027-04-01").available,null);
  const changed=structuredClone(b.section);changed.amenities.gym={available:true,source:{url:"https://example.invalid/",checkedAt:at}};
  assert.equal(recordNordicVisitorFacts(changed,ba,src(ba)),false);
  assert.equal(changed.amenities.gym.available,true);
  changed.amenities.gym={available:null};assert.equal(recordNordicVisitorFacts(changed,ba,{url:ba.url,checkedAt:expiry},true),false);
  for(const [object,review] of [[k,kr],[b,ba]]){
    assert.ok(nordicReviewedArticles("no",object.facility,at,true).some(p=>p.rules.includes(review)));
    const wrong=structuredClone(object.facility);wrong.sections[0].address+=" Other";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(review)));
  }
  validateMarketCatalogue("no",c,true);
  const after=await collectionHealth(c,new Date(at));
  for(const [id,key] of [[kr.sectionId,"temperature"],[ba.sectionId,"gym"]]){
    assert.ok(before.queue.some(q=>q.section===id&&q.field===key));
    assert.ok(!after.queue.some(q=>q.section===id&&q.field===key));
  }
  assert.ok((await collectionHealth(c,new Date("2027-04-01T12:00:00Z"))).queue.some(q=>q.section===ba.sectionId&&q.field==="gym"));
}
test("Kragerø variable nominal only and Bærum organized-only strength room independent of public swim",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual two distinct question answers",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
test("Bærum venue projection rejects changed title, identity, hidden or contradictory policy",()=>{
  const title="Bærum idrettspark, Hauger skolevei 36, 1351 RUD";
  const html=`<html><head><title>${title} | Bærum kommune</title><title>${title}</title><link rel="canonical" href="${ba.url}"></head><body><main><h1>Bærum idrettspark</h1><p>treningspark er åpne for alle, hele døgnet. Svømmehallen er også åpen for alle</p><p>${ba.amenities.gym}</p></main></body></html>`;
  assert.ok(reviewedArticleFingerprint(html,ba.url).text.includes(ba.amenities.gym));
  for(const changed of [html.replace("1351","1352"),html.replace("Bærum idrettspark</h1>","Another park</h1>"),html.replace("<p>"+ba.amenities.gym,"<p hidden>"+ba.amenities.gym),html.replace("forbehold","åpne")])assert.throws(()=>reviewedArticleFingerprint(changed,ba.url));
  assert.throws(()=>reviewedArticleFingerprint(html,"https://example.invalid/"));
});
