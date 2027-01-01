import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews,recordNorwegianOrdinaryPoolAbsence} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {norwegianTicketReviews} from "../scripts/norwegian-ticket-reviews.mjs";
import {recordNordicTicket} from "../scripts/nordic-reviewed-tickets.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-stinta-svommehall","no-undarheim-svommehall"];
const rules=ids.map(id=>norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id));
const tariff=norwegianTicketReviews.find(r=>r.sectionId==="no-kragero-resort-spa");
// Historical 115 scope after its latest verified source but before the
// independent 116 observations. Current actual115/116 replay is separate.
const before="2027-01-01T18:52:30.000Z",at="2027-01-01T19:07:50.000Z";
const target=(c,id)=>c.facilities.find(f=>f.id===id).sections[0];
function source(r){return {url:r.url,checkedAt:r.checkedAt};}
async function verify(c){
  applyReviewedSections(c,catalogue,before);
  applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
  for(const r of rules){
    const s=target(c,r.sectionId);
    assert.deepEqual(s.amenities.hotTub,{available:null});
    for(const mutate of [
      x=>x.address="Wrong facility",x=>x.website="https://invalid.example/",x=>x.reservationOnly=true,
      x=>x.pools.push({name:"Extra warm basin"}),x=>x.pools[0].length=99,
      x=>x.pools[0].temperature=[30,30],x=>x.pools[0].name="Other named pool",
      x=>x.sources.poolMeasurements={url:"https://invalid.example/",checkedAt:at},
      x=>x.sources.poolMeasurements={url:r.basinSource??r.url,checkedAt:"2027-01-02T00:00:00Z"},
      ...(r.sectionId==="no-undarheim-svommehall"?[x=>delete x.sources.poolMeasurements]:[])
    ]){
      const x=structuredClone(s);mutate(x);const prev=structuredClone(x);
      assert.equal(recordNorwegianOrdinaryPoolAbsence(x,r,source(r),at),false);
      assert.deepEqual(x,prev);
    }
    const p=structuredClone(s);
    assert.equal(recordNorwegianOrdinaryPoolAbsence(p,r,source(r),r.until),false);
    assert.deepEqual(p,s);
  }
  const kragero=target(c,tariff.sectionId);
  assert.ok(kragero.admission.length===1);
  assert.equal(kragero.admission[0].title,"Priser og billetter");
  for(const mutate of [s=>s.admission[0].prices=["Independent offer 100 kr"],s=>s.admission.push({url:"https://invalid.example/",checkedAt:at,title:"Independent offer",scope:"Different product",prices:["100 kr"],terms:[]})]){
    const s=structuredClone(kragero);mutate(s);const p=structuredClone(s);
    assert.equal(recordNordicTicket(s,tariff,source(tariff)),false);
    assert.deepEqual(s,p);
  }
  assert.equal(recordNordicTicket(structuredClone(kragero),tariff,{...source(tariff),url:"https://invalid.example/"}),false);
  assert.equal(recordNordicTicket(structuredClone(kragero),tariff,{...source(tariff),checkedAt:tariff.until},true),false);
  applyReviewedSections(c,catalogue,at);
  for(const r of rules){
    const p=target(old,r.sectionId),s=target(c,r.sectionId);
    p.amenities.hotTub={available:false,source:source(r),validTo:r.norwegianOrdinaryPoolValidTo,guidance:r.amenityGuidance.hotTub};
    assert.deepEqual(s,p);
    const expires=r.sectionId==="no-undarheim-svommehall"?"2027-05-31":"2027-07-01";
    assert.equal(documentedAmenity(s,"hotTub",expires).available,null);
  }
  const pk=target(old,tariff.sectionId);
  pk.admission=[{...source(tariff),...tariff.offer}];
  assert.deepEqual(target(c,tariff.sectionId),pk);
  assert.deepEqual(c.facilities,old.facilities);
  applyReviewedSections(c,catalogue,at);
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),[...ids.map(id=>id+"|hotTub"),tariff.sectionId+"|admission"].sort());
  assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  validateMarketCatalogue("no",c,true);
}
test("Current Kragerø advertised from-prices and two exact ordinary single pool scope answers preserve all independent evidence",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual110 three precise queue closures: two ordinary separate whirlpool answers and one current tariff restoration",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
