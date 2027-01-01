import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews,recordNorwegianOrdinaryPoolAbsence} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {norwegianVisitorReviews} from "../scripts/norwegian-visitor-reviews.mjs";
import {norwegianPoolReviews} from "../scripts/norwegian-pool-reviews.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const hotIds=["no-stavanger-svommehall","no-fjord-line-hallen"],gymIds=["no-jessheimbadet","no-lustrabadet"];
const hot=hotIds.map(id=>norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id));
const gym=gymIds.map(id=>norwegianVisitorReviews.find(r=>r.sectionId===id&&r.publicGymValidTo));
const forde=norwegianPoolReviews.find(r=>r.fordehusetNamedExpansion116);
const before="2027-01-01T19:07:50.000Z",at="2027-01-01T20:00:00.000Z";
const target=(c,id)=>c.facilities.find(f=>f.id===id).sections[0],source=r=>({url:r.url,checkedAt:r.checkedAt});
function expected(r,key){return {available:false,source:source(r),validTo:"2027-06-30",guidance:r.amenityGuidance[key]};}
async function verify(c){
  applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
  for(const r of hot){
    const s=target(c,r.sectionId);assert.deepEqual(s.amenities.hotTub,{available:null});
    for(const mutate of [x=>x.address="Wrong facility",x=>x.website="https://invalid.example/",
      x=>x.reservationOnly=true,x=>x.pools.push({name:"Extra warm basin"}),x=>x.pools[0].length=99,
      x=>x.pools[0].temperature=[99,99],x=>x.pools[1].name="Other named pool",
      x=>x.sources.poolMeasurements={url:"https://invalid.example/",checkedAt:at},
      x=>x.sources.poolMeasurements={url:r.basinSource,checkedAt:"2027-01-02T00:00:00Z"},
      x=>delete x.sources.poolMeasurements]){
      const x=structuredClone(s);mutate(x);const prev=structuredClone(x);
      assert.equal(recordNorwegianOrdinaryPoolAbsence(x,r,source(r),at),false);
      assert.deepEqual(x,prev);
    }
    const p=structuredClone(s);assert.equal(recordNorwegianOrdinaryPoolAbsence(p,r,source(r),r.until),false);
    assert.deepEqual(p,s);
  }
  for(const r of gym){
    const s=target(c,r.sectionId);assert.deepEqual(s.amenities.gym,{available:null});
    for(const mutate of [x=>x.address="Wrong facility",x=>x.website="https://invalid.example/",
      x=>x.reservationOnly=true,x=>x.environment="outdoor",x=>x.amenities.gym={available:true,source:{url:"https://example.com/independent",checkedAt:at}}]){
      const x=structuredClone(s);mutate(x);const prev=structuredClone(x);
      assert.equal(recordNordicVisitorFacts(x,r,source(r)),false);
      assert.deepEqual(x,prev);
    }
    const p=structuredClone(s);assert.equal(recordNordicVisitorFacts(p,r,{url:r.url,checkedAt:r.until},true),false);
    assert.deepEqual(p,s);
  }
  const main=target(c,forde.sectionId);
  assert.equal(main.pools.length,1);assert.equal(main.pools[0].name,"Svømmebasseng");
  assert.deepEqual(main.amenities.hotTub,{available:null});
  for(const mutate of [x=>x.address="Wrong facility",x=>x.pools[0].length=99,x=>x.pools.push({name:"Future new pool",kind:"lap"}),x=>delete x.sources.poolMeasurements]){
    const x=structuredClone(main);mutate(x);const prev=structuredClone(x);
    assert.equal(recordNordicPoolReview(x,forde,source(forde)),false);
    assert.deepEqual(x,prev);
  }
  applyReviewedSections(c,catalogue,at);
  for(const [rules,key] of [[hot,"hotTub"],[gym,"gym"]])for(const r of rules){
    const p=target(old,r.sectionId),s=target(c,r.sectionId);p.amenities[key]=expected(r,key);
    assert.deepEqual(s,p);assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  }
  target(old,forde.sectionId).pools.push({name:"Stupebasseng",kind:"diving"},{name:"Barnebasseng",kind:"leisure"});
  assert.deepEqual(target(c,forde.sectionId),target(old,forde.sectionId));
  assert.deepEqual(c.facilities,old.facilities);
  applyReviewedSections(c,catalogue,at);assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),[...hotIds.map(id=>id+"|hotTub"),...gymIds.map(id=>id+"|gym")].sort());
  assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  validateMarketCatalogue("no",c,true);
}
test("Four current scoped amenities and two exact named Førde existing basins preserve all prior evidence",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual110 same clock exact four new scoped KPI plus two named-only physical basins",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
