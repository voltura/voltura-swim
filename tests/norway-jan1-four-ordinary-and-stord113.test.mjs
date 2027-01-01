import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOperationalNotices113} from "../scripts/norwegian-2027-operational-notices.mjs";
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-sunndal-svommehall","no-stord-svommehall","no-tynset-svommehall","no-sor-aurdal-folkebad"],rules=ids.map(id=>norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id));
const notice=norwegianOperationalNotices113[0];
const before="2027-01-01T18:32:53.882Z",at="2027-01-01T18:34:21.894Z";
function target(c,r){return c.facilities.find(f=>f.id===r.sectionId).sections[0];}
function expected(r){return {available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};}
async function verify(c){
  applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
  for(const r of rules){
    const s=target(c,r),source={url:r.url,checkedAt:r.checkedAt};
    assert.deepEqual(s.amenities.hotTub,{available:null});
    for(const mutate of [s=>s.address="Other address",s=>s.environment="outdoor",s=>s.reservationOnly=true,s=>s.pools.push({name:"New pool"}),s=>s.pools[0].length=99,s=>s.pools[0].temperature=[30,30],s=>s.sources.poolMeasurements.url="https://invalid.example/",s=>s.sources.poolMeasurements.checkedAt="2027-01-02T00:00:00Z",
      s=>delete s.sources.poolMeasurements,s=>s.pools[0].name="Other basin",s=>s.pools[0].temperatureSource={url:"https://invalid.example/",checkedAt:at}]){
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
  const targetStord=target(old,rules[1]),noticeSource={url:notice.url,checkedAt:notice.checkedAt};
  for(const mutate of [s=>s.address="Other address",s=>s.environment="outdoor",s=>s.pools.pop(),s=>s.visit.links=[]]){
    const x=structuredClone(targetStord);mutate(x);const prior=structuredClone(x);
    assert.equal(recordNordicVisitorFacts(x,notice,noticeSource,false,at),false);assert.deepEqual(x,prior);
  }
  assert.equal(recordNordicVisitorFacts(structuredClone(targetStord),notice,{url:notice.url,checkedAt:notice.until},true,notice.until),false);
  applyReviewedSections(c,catalogue,at);
  targetStord.visit.notes.push(notice.note);
  for(const r of rules){const prior=target(old,r),s=target(c,r);prior.amenities.hotTub=expected(r);assert.deepEqual(s,prior);assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);}
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),ids.map(id=>id+"|hotTub").sort());assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  validateMarketCatalogue("no",c,true);
}
test("Four exact ordinary pool inventories and dated Stord tower warning preserve all existing evidence",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual109 exact four new ordinary whirlpool-scope answers and note",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
