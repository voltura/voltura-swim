import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts,applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles,applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const at="2027-01-01T13:18:00Z",id="no-gulset-svommehall";
const r=norwegianVisitorReviews.find(r=>r.sectionId===id&&r.url==="https://myotrening.no/senter/gulsethallen/");
const src={url:r.url,checkedAt:r.checkedAt};
async function verify(c,hydrate=false){
  const facility=c.facilities.find(f=>f.id===id),s=facility.sections.find(s=>s.id===id),o={facility,section:s};
  if(hydrate)applyNordicVisitorReview("no",facility,s,o,"2027-01-01T13:05:00Z");
  const prior=structuredClone(s),before=await collectionHealth(c,new Date(at));
  const p=nordicReviewedArticles("no",facility,at,true).find(p=>p.rules.includes(r));assert.ok(p);
  for(const key of ["gym","sauna"])assert.deepEqual(s.amenities[key],{available:null});
  assert.ok(applyNordicVisitorReview("no",facility,s,o,at));
  for(const key of ["gym","sauna"])prior.amenities[key]={available:true,source:src,guidance:r.amenityGuidance[key]};
  assert.deepEqual(s,prior);
  assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Other facility</main>",at));
  const wrong=structuredClone(facility);wrong.sections[0].address+=" other";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(r)));
  const independent=structuredClone(s);independent.amenities.gym={available:false,source:{url:"https://example.invalid/",checkedAt:at}};
  const previous=structuredClone(independent);recordNordicVisitorFacts(independent,r,src);assert.deepEqual(independent,previous);
  validateMarketCatalogue("no",c,true);
  const after=await collectionHealth(c,new Date(at));
  for(const key of ["gym","sauna"]){
    assert.ok(before.queue.some(q=>q.section===id&&q.field===key));
    assert.ok(!after.queue.some(q=>q.section===id&&q.field===key));
  }
}
test("Gulsethallen separately operated gym and its documented pool sauna only",()=>verify(structuredClone(catalogue),true));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual two new Gulsethallen amenity answers",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Exact separate operator and current municipal named pool",async()=>{
  for(const [u,digest,proofs] of [
    [r.url,r.digest,Object.values(r.amenities)],
    ["https://myotrening.no/ofte-stilte-sporsmal/","33e40c3e39e3cc0628c583580e1e6269fa177b3936dbbca5beb1cca646044281",["bytter navn til MYO Trening"]],
    [r.website,"3f83faf91b91d7ad17d98f83c5262d31f40c953f0f4bba56b0a433cd68f4357c",["Gulsethallen basseng"]]
  ]){
    const response=await fetch(u,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
    const f=reviewedArticleFingerprint(await response.text(),u);assert.equal(f.digest,digest);
    for(const text of proofs)assert.ok(f.text.includes(text));
  }
});
