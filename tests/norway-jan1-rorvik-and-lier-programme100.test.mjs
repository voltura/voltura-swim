import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts,applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { documentedAmenity } from "../src/model.ts";
const at="2027-01-01T13:18:00Z";
const rows=[["no-rorvikhallen","classes","2027-01-31","2027-02-01T12:00:00Z"],["no-lier-svommehall","sauna","2027-04-10","2027-04-11T12:00:00Z"]];
const rule=id=>norwegianVisitorReviews.find(r=>r.sectionId===id&&(r.courseValidTo||r.physicalReviewValidTo));
const get=(c,id)=>{const f=c.facilities.find(f=>f.id===id);return {facility:f,section:f.sections.find(s=>s.id===id)};};
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c,hydrate=false){
  if(hydrate)for(const [id] of rows){
    const o=get(c,id);
    applyNordicVisitorReview("no",o.facility,o.section,o,"2027-01-01T12:53:00Z");
  }
  const before=await collectionHealth(c,new Date(at));
  for(const [id,key,end,next] of rows){
    const r=rule(id),o=get(c,id),s=o.section,prior=structuredClone(s);
    assert.deepEqual(s.amenities[key],{available:null});
    assert.ok(isNordicReviewDestination("no",o.facility,s,o,r,at));
    assert.ok(!isNordicReviewDestination("no",o.facility,s,o,r,new Date(Date.parse(r.checkedAt)-1).toISOString()));
    const p=nordicReviewedArticles("no",o.facility,at,true).find(p=>p.rules.includes(r));assert.ok(p);
    assert.ok(applyNordicVisitorReview("no",o.facility,s,o,at));
    const exact={available:true,source:src(r),validTo:end,guidance:r.amenityGuidance[key]};
    prior.amenities[key]=exact;assert.deepEqual(s,prior);
    assert.deepEqual(documentedAmenity(s,key,end),exact);
    assert.equal(documentedAmenity(s,key,next.slice(0,10)).available,null);
    assert.ok(!nordicReviewedArticles("no",o.facility,r.until,true).some(p=>p.rules.includes(r)));
    assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
    const blank=structuredClone(s);blank.amenities[key]={available:null};
    assert.equal(recordNordicVisitorFacts(blank,r,{url:r.url,checkedAt:r.until},true),false);
    assert.deepEqual(blank.amenities[key],{available:null});
    assert.equal(recordNordicVisitorFacts(blank,{...r,digest:"0".repeat(64)},src(r)),false);
    const wrong=structuredClone(o.facility);wrong.sections[0].address+=" other";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(r)));
    blank.amenities[key]={available:true,source:{url:"https://example.invalid/",checkedAt:at}};
    const independent=structuredClone(blank);
    assert.equal(recordNordicVisitorFacts(blank,r,src(r)),false);assert.deepEqual(blank,independent);
    const after=await collectionHealth(c,new Date(at)),expired=await collectionHealth(c,new Date(next));
    assert.ok(before.queue.some(q=>q.section===id&&q.field===key));
    assert.ok(!after.queue.some(q=>q.section===id&&q.field===key));
    assert.ok(expired.queue.some(q=>q.section===id&&q.field===key));
  }
  validateMarketCatalogue("no",c,true);
}
test("Finite venue-scoped Rørvik organizer groups and Lier documented physical sauna only",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual two programme amenity answers, no unrelated field",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Native organizer pages and distinct municipal destination match",async()=>{
  for(const [id,key] of rows){
    const r=rule(id),response=await fetch(r.url,{redirect:"error",signal:AbortSignal.timeout(15000)});
    assert.equal(response.status,200);const f=reviewedArticleFingerprint(await response.text(),r.url);
    assert.equal(f.digest,r.digest);assert.ok(f.text.includes(r.amenities[key]));
  }
  for(const [u,digest,proof] of [
    ["https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/","3ae69f752de49f9149c9f41c59d68d4e508d8efe3a904c9a82fdc283aba1c1eb","Nærøysund kommune har svømmehaller i Rørvik og Kolvereid. Svømmehallen i Rørvik ligger i Rørvikhallen."],
    ["https://www.naroysund.kommune.no/tjenester/kultur-og-fritid/idrett-og-idrettsbygg/svommehaller/rorvik-svommehall/","0bff6733b3b69bacc88ef19b7587bad2a8d4dde78a02a33f5330b73d057d8d6d","Et 25-metersbasseng og et varmtvannsbasseng med vannsklie."],
    ["https://www.lier.kommune.no/aktuelt/vinterferieapent-lierhallen-svommehall/","03982705e288bf25d339342e66c1c0831645bf1a8158e84635b58465728d82cd","varme badstuer"]
  ]){
    const response=await fetch(u,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
    const f=reviewedArticleFingerprint(await response.text(),u);assert.equal(f.digest,digest);assert.ok(f.text.includes(proof));
  }
});
