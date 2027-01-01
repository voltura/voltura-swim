import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-kongstenbadet","no-moheia-bad"],rules=ids.map(id=>norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id));
const before="2027-01-01T18:04:49.038Z",at="2027-01-01T18:07:32.211Z";
function target(c,r){return c.facilities.find(f=>f.id===r.sectionId).sections[0];}
function expected(r){return {available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};}
async function verify(c){
  applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
  for(const r of rules){
    const s=target(c,r),source={url:r.url,checkedAt:r.checkedAt};
    assert.deepEqual(s.amenities.hotTub,{available:null});
    for(const mutate of [s=>s.address="Other address",s=>s.environment="outdoor",s=>s.reservationOnly=!s.reservationOnly,s=>s.pools.push({name:"New pool"}),s=>s.pools[0].width=10,s=>s.pools[0].temperature=[30,30],s=>s.sources.poolMeasurements.url="https://invalid.example/",s=>s.sources.poolMeasurements.checkedAt="2027-01-02T00:00:00Z",
      s=>delete s.pools[0][s.pools[0].temperatureSource?"temperatureSource":"temperatureMinimumSource"],
      s=>{const p=s.pools[0];(p.temperatureSource??p.temperatureMinimumSource).url="https://invalid.example/";},
      s=>{const p=s.pools[0];(p.temperatureSource??p.temperatureMinimumSource).checkedAt="2027-01-02T00:00:00Z";}]){
      const x=structuredClone(s);mutate(x);const p=structuredClone(x);
      assert.equal(recordNordicVisitorFacts(x,r,source,false,at),false);assert.deepEqual(x,p);
    }
    const renewed=structuredClone(s),clock="2027-01-02T10:01:00Z",stamp="2027-01-02T10:00:00Z";
    renewed.sources.poolMeasurements.checkedAt=stamp;
    for(const p of renewed.pools)for(const k of ["temperatureSource","temperatureMinimumSource","lanesSource"])if(p[k])p[k].checkedAt=stamp;
    const p=structuredClone(renewed);
    assert.equal(recordNordicVisitorFacts(renewed,r,source,false,clock),true);
    p.amenities.hotTub=expected(r);assert.deepEqual(renewed,p);
    const expired=structuredClone(s);assert.equal(recordNordicVisitorFacts(expired,r,source,false,r.until),false);
  }
  applyReviewedSections(c,catalogue,at);
  for(const r of rules){const prior=target(old,r),s=target(c,r);prior.amenities.hotTub=expected(r);assert.deepEqual(s,prior);assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);}
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),ids.map(id=>id+"|hotTub").sort());assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  validateMarketCatalogue("no",c,true);
}
test("Kongsten indoor and Moheia exact ordinary pool inventory scopes preserve all existing evidence",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual108 exact two new ordinary whirlpool-scope answers",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
test("Native completed indoor installer and municipal inventory source apply exact independent proofs",{skip:!process.env.VOLTURA_LIVE_NORDIC},async()=>{
  for(const r of rules){
    const c=structuredClone(catalogue);applyReviewedSections(c,catalogue,before);
    const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],prior=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===r.url),{fetchNordicSource}=await import("../scripts/nordic-source-resilience.mjs");
    const html=await fetchNordicSource(r.url,{retries:0});
    assert.throws(()=>applyNordicReviewedArticle(page,s,"<html></html>",at));assert.deepEqual(s,prior);
    applyNordicReviewedArticle(page,s,html,at);
    prior.amenities.hotTub=expected(r);
    // Moheia reuses its existing operator read. Only its already-published
    // exact current admission, four amenities and visitor proof are also
    // independently reverified by the same native response.
    if(r.sectionId==="no-moheia-bad"){
      for(const field of ["sauna","cafe","divingTower","babysim"]) {
        assert.equal(prior.amenities[field].source.url,r.url);
        prior.amenities[field].source.checkedAt=at;
      }
      assert.equal(prior.admission[0].url,r.url);
      prior.admission[0].checkedAt=at;
      assert.equal(prior.sources.visit.url,r.url);prior.sources.visit.checkedAt=at;
    }
    assert.deepEqual(s,prior);
  }
});
