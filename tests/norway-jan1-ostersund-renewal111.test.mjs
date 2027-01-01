import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-ostersund-svommehall",r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id);
const src={url:r.url,checkedAt:r.checkedAt},at="2027-01-01T18:08:00Z",priorAt="2027-01-01T05:15:29.202Z",laterAt="2027-01-01T17:16:55.076Z";
function target(c){return c.facilities.find(f=>f.id===id).sections[0];}
function expect(){return {available:false,source:src,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};}
test("Østersund same later independently renewed exact geometry keeps original separate absence proof",()=>{
  const c=structuredClone(catalogue);applyReviewedSections(c,catalogue,"2027-01-01T16:59:36.853Z");
  const s=target(c);assert.deepEqual(s.pools,[{name:"Svømmebasseng",kind:"lap",length:16+2/3,depth:[1.3,2.5]}]);
  for(const stamp of [priorAt,laterAt,"2027-01-02T10:00:00Z"]){
    const x=structuredClone(s),clock=stamp===laterAt?at:stamp===priorAt?r.checkedAt:"2027-01-02T10:01:00Z";
    x.sources.poolMeasurements={url:r.basinSource,checkedAt:stamp};
    const old=structuredClone(x);
    assert.equal(recordNordicVisitorFacts(x,r,src,false,clock),true);
    old.amenities.hotTub=expect();assert.deepEqual(x,old);
  }
  for(const mutate of [s=>s.sources.poolMeasurements.url="https://invalid.example/",s=>s.sources.poolMeasurements.checkedAt="invalid",s=>s.sources.poolMeasurements.checkedAt="2027-01-02T00:00:00Z",
    s=>s.pools[0].length=16.7,s=>s.pools[0].width=11,s=>s.pools[0].depth=[1,2],s=>s.pools[0].temperature=[30,30],s=>s.pools.push({name:"New pool"})]){
    const x=structuredClone(s);x.sources.poolMeasurements={url:r.basinSource,checkedAt:laterAt};mutate(x);
    const old=structuredClone(x);assert.equal(recordNordicVisitorFacts(x,r,src,false,at),false);assert.deepEqual(x,old);
  }
  const expired=structuredClone(s);expired.sources.poolMeasurements={url:r.basinSource,checkedAt:laterAt};
  assert.equal(recordNordicVisitorFacts(expired,r,src,false,r.until),false);
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual108 renewed Østersund geometry recovers only missing scoped hotTub answer",async()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  const s=target(c);assert.deepEqual(s.sources.poolMeasurements,{url:r.basinSource,checkedAt:laterAt});
  assert.deepEqual(s.amenities.hotTub,{available:null});
  const old=structuredClone(s);
  // All other current rules are already applied at the same clock in the
  // exact base; this direct review must affect just this one scope.
  const b=await collectionHealth(c,new Date(at));
  assert.equal(recordNordicVisitorFacts(s,r,src,false,at),true);
  old.amenities.hotTub=expect();assert.deepEqual(s,old);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)),[id+"|hotTub"]);assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  validateMarketCatalogue("no",c,true);
});
