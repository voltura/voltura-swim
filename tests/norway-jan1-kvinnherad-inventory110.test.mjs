import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {kvinnheradPhysicalReviews} from "../scripts/norwegian-kvinnherad-pool-inventory.mjs";
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const before="2027-01-01T17:33:20.836Z",at="2027-01-01T17:33:20.838Z";
const ids=kvinnheradPhysicalReviews.map(r=>r.sectionId);
const pool={name:"Opplæringsbasseng",kind:"teaching"};
async function verify(c){
  applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(at));
  for(const geo of kvinnheradPhysicalReviews){
    const f=c.facilities.find(f=>f.id===geo.sectionId),s=f.sections.find(s=>s.id===geo.sectionId);
    const r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===geo.sectionId),source={url:geo.url,checkedAt:geo.checkedAt};
    assert.deepEqual(s.pools,[]);assert.equal(s.sources.poolMeasurements,undefined);
    assert.deepEqual(s.amenities.hotTub,{available:null});
    assert.equal(Boolean(s.reservationOnly),s.id==="no-hatlestrand-svommehall");
    const plan=nordicReviewedArticles("no",f,at,true).filter(p=>p.url===geo.url);
    assert.equal(plan.length,1);assert.deepEqual(plan[0].rules,[geo,r]);assert.equal(typeof plan[0].readDocument,"function");
    assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(geo)||p.rules.includes(r)));
    for(const mutate of [s=>s.address="Other address",s=>s.website="https://invalid.example/",s=>s.environment="outdoor",s=>s.reservationOnly=!s.reservationOnly,s=>s.pools=[{name:"Other pool"}],s=>s.sources.poolMeasurements={url:"https://invalid.example/",checkedAt:before}]){
      const x=structuredClone(s);mutate(x);const prior=structuredClone(x);
      assert.equal(recordNordicPoolReview(x,geo,source),false);assert.equal(recordNordicVisitorFacts(x,r,source),false);assert.deepEqual(x,prior);
    }
    const x=structuredClone(s);assert.equal(recordNordicPoolReview(x,geo,{...source,checkedAt:before}),false);
    assert.equal(recordNordicPoolReview(x,geo,source),true);assert.deepEqual(x.pools,[pool]);
    assert.deepEqual(x.sources.poolMeasurements,source);
    assert.equal(recordNordicPoolReview(x,geo,source,true),false);
    for(const mutate of [s=>s.pools.push({name:"New pool"}),s=>s.pools[0].temperature=[33,34],s=>s.pools[0].width=10,s=>s.sources.poolMeasurements.url="https://invalid.example/"]){
      const v=structuredClone(x);mutate(v);assert.equal(recordNordicVisitorFacts(v,r,source),false);
    }
    x.amenities.hotTub={available:true,source:{url:"https://example.com/independent",checkedAt:at}};
    assert.equal(recordNordicVisitorFacts(x,r,source),false);assert.equal(x.amenities.hotTub.available,true);
  }
  applyReviewedSections(c,catalogue,at);
  for(const geo of kvinnheradPhysicalReviews){
    const s=c.facilities.find(f=>f.id===geo.sectionId).sections.find(s=>s.id===geo.sectionId);
    const p=old.facilities.find(f=>f.id===geo.sectionId).sections.find(s=>s.id===geo.sectionId);
    const r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===geo.sectionId),source={url:r.url,checkedAt:r.checkedAt};
    p.pools=[pool];p.sources.poolMeasurements=source;
    p.amenities.hotTub={available:false,source,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};
    assert.deepEqual(s,p);assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  }
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),ids.map(id=>id+"|hotTub").sort());assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  const once=structuredClone(c);applyReviewedSections(c,catalogue,at);assert.deepEqual(c,once);
  validateMarketCatalogue("no",c,true);
}
test("Three exact existing Kvinnherad school pools and separately scoped ordinary absence only",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Kvinnherad three named pools and only three previously unknown amenities",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));

test("Live municipal census shared PDF proves physical-first, then scoped visitor fact without restamping",{skip:!process.env.VOLTURA_LIVE_NORDIC},async()=>{
  let bytes;
  const liveAt=new Date().toISOString();
  for(const geo of kvinnheradPhysicalReviews){
    const f=structuredClone(catalogue.facilities.find(f=>f.id===geo.sectionId)),s=f.sections.find(s=>s.id===geo.sectionId);
    const page=nordicReviewedArticles("no",f,liveAt,true).find(p=>p.url===geo.url);
    const rule=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===geo.sectionId);
    assert.deepEqual(page.rules,[geo,rule]);
    bytes??=await page.readDocument(page.url);
    for(const mutate of [s=>s.address="Other address",s=>s.reservationOnly=!s.reservationOnly]){
      const other=structuredClone(s);mutate(other);const prior=structuredClone(other);
      applyNordicReviewedArticle(page,other,bytes,liveAt);assert.deepEqual(other,prior);
    }
    const before=structuredClone(s);
    assert.throws(()=>applyNordicReviewedArticle(page,s,new Uint8Array([0]),liveAt),/changed/);
    assert.deepEqual(s,before);
    applyNordicReviewedArticle(page,s,bytes,liveAt);
    const src={url:geo.url,checkedAt:geo.checkedAt};
    before.pools=[pool];before.sources.poolMeasurements=src;before.amenities.hotTub={available:false,source:src,validTo:"2027-06-30",guidance:rule.amenityGuidance.hotTub};
    assert.deepEqual(s,before);
    applyNordicReviewedArticle(page,s,bytes,liveAt);assert.deepEqual(s,before);
  }
});
