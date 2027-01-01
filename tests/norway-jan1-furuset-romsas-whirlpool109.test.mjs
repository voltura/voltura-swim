import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-furuset-bad","no-romsas-bad"],rules=ids.map(id=>norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id));
const at="2027-01-01T17:22:35.536Z",before="2027-01-01T17:21:21.905Z",src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c,live=false){
 applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
 const b=await collectionHealth(c,new Date(at)),prior=Object.fromEntries(ids.map(id=>[id,structuredClone(c.facilities.find(f=>f.id===id).sections[0])]));
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];
  assert.equal(s.amenities.hotTub.available,null,r.sectionId);
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)));
  assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(r)));
  for(const mut of [x=>x.address="Wrong address",x=>x.environment="outdoor",x=>x.reservationOnly=true,x=>x.pools.pop(),x=>x.pools.push({name:"New warm whirlpool",temperature:36}),x=>x.pools[0].lanes=6,x=>x.pools[0].temperatureSource.url="https://invalid.example/",x=>x.pools[0].lanesSource.checkedAt=before,x=>x.sources.poolMeasurements.url="https://invalid.example/"]){
    const x=structuredClone(s);mut(x);assert.equal(recordNordicVisitorFacts(x,r,src(r)),false,r.sectionId);
  }
  assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.until}),false);
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},src(r)),false);
 }
 applyReviewedSections(c,catalogue,at);
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],old=prior[r.sectionId];
  old.amenities.hotTub={available:false,source:src(r),validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,old);
  assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
 }
 assert.equal(prior["no-furuset-bad"].amenities.gym.available,live?true:null);
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(x=>!ak.has(x)).sort(),ids.map(id=>id+"|hotTub").sort());assert.deepEqual([...ak].filter(x=>!bk.has(x)),[]);
 validateMarketCatalogue("no",c,true);
}
test("Furuset and Romsås whole two ordinary basin scope keeps independent lane/temp and gym proof",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact Furuset and Romsås unknowns only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),true));
