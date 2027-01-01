import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const at="2027-01-01T15:17:00Z",expiry="2027-06-30T22:00:00Z",beforeAt="2027-01-01T14:55:48.638Z";
const rules=norwegianOrdinaryPoolReviews.filter(r=>["no-mjosbadet","no-naeroysund-arena-svommehall","no-smia-svommehall","no-vossabadet"].includes(r.sectionId));
assert.deepEqual(rules.map(r=>r.sectionId).sort(),["no-mjosbadet","no-naeroysund-arena-svommehall","no-smia-svommehall","no-vossabadet"]);
const src=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c){
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0];
  applyNordicVisitorReview("no",f,s,{facility:f,section:s},beforeAt);
  assert.deepEqual(s.amenities.hotTub,{available:null},r.sectionId);
  if(r.sectionId==="no-naeroysund-arena-svommehall"&&s.pools.length===1){
    const archived=structuredClone(s);
    assert.equal(recordNordicVisitorFacts(s,r,src(r)),false);
    assert.deepEqual(s,archived);
    // Exact prior municipality-handler record in the actual snapshot, not
    // an inferred or changed seed field.
    s.pools.push({name:"Varmtvanns- og opplæringsbasseng",kind:"teaching",length:12.5});
  }
 }
 const beforeHealth=await collectionHealth(c,new Date(at));
 for(const r of rules){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],entry={facility:f,section:s},old=structuredClone(s);
  const p=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r));assert.ok(p,r.sectionId);
  assert.ok(applyNordicVisitorReview("no",f,s,entry,at),r.sectionId);
  old.amenities.hotTub={available:false,source:src(r),validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,old);
  assert.equal(applyNordicVisitorReview("no",f,s,entry,at),false);
  assert.equal(recordNordicVisitorFacts(s,r,src(r)),false);
  assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>Changed</main>",at));
  const other=structuredClone(f);other.sections[0].address+=" wrong";assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.rules.includes(r)));
  assert.equal(documentedAmenity(s,"hotTub","2027-06-30").available,false);
  assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("no",f,expiry,true).some(p=>p.rules.includes(r)));
  for(const mutate of [
   x=>x.pools.push({name:"New hot tub",temperature:36}),
   x=>x.pools[0].name="Other basin",
   x=>{if(r.sectionId!=="no-naeroysund-arena-svommehall")delete x.pools[0].temperatureSource;else x.pools[0].temperature=35;},
   x=>x.pools[0].temperatureSource={url:"https://invalid.example/",checkedAt:at},
   x=>x.pools.pop(),
   x=>x.address="Other address",
   x=>x.environment="outdoor",
   x=>x.poolCount=99,
   x=>x.reservationOnly=true,
   x=>x.sources.poolMeasurements={url:"https://invalid.example/",checkedAt:at},
  ]){
   const t=structuredClone(s);t.amenities.hotTub={available:null};mutate(t);
   const saved=structuredClone(t);assert.equal(recordNordicVisitorFacts(t,r,src(r)),false);assert.deepEqual(t,saved);
  }
  if(r.sectionId==="no-naeroysund-arena-svommehall"){
   assert.equal(s.sources.poolMeasurements,undefined);
   for(const pool of s.pools){assert.equal(pool.temperature,undefined);assert.equal(pool.temperatureSource,undefined);}
   const t=structuredClone(s);t.amenities.hotTub={available:null};
   t.pools[0].lanesSource.url="https://invalid.example/";
   assert.equal(recordNordicVisitorFacts(t,r,src(r)),false);
  }
  if(r.sectionId==="no-vossabadet"){
    const pool=s.pools.find(x=>x.name==="Opplæringsbasseng");
    assert.equal(pool.temperature,undefined);assert.equal(pool.temperatureSource,undefined);
    const t=structuredClone(s);t.amenities.hotTub={available:null};
    t.pools.find(x=>x.name==="Opplæringsbasseng").temperature=34;
    assert.equal(recordNordicVisitorFacts(t,r,src(r)),false);
  }
  const blank=structuredClone(s);blank.amenities.hotTub={available:null};
  assert.equal(recordNordicVisitorFacts(blank,r,{url:r.url,checkedAt:expiry},true),false);
  assert.equal(recordNordicVisitorFacts(blank,{...r,digest:"0".repeat(64)},src(r)),false);
  const independent={available:true,source:{url:"https://other.invalid",checkedAt:at}};
  blank.amenities.hotTub=independent;
  assert.equal(recordNordicVisitorFacts(blank,r,src(r)),false);assert.deepEqual(blank.amenities.hotTub,independent);
 }
 const afterHealth=await collectionHealth(c,new Date(at)),atExpiry=await collectionHealth(c,new Date("2027-07-01T12:00:00Z"));
 const key=q=>q.section+"|"+q.field;
 const beforeKeys=new Set(beforeHealth.queue.map(key)),afterKeys=new Set(afterHealth.queue.map(key));
 assert.deepEqual([...beforeKeys].filter(k=>!afterKeys.has(k)).sort(),rules.map(r=>r.sectionId+"|hotTub").sort());
 assert.deepEqual([...afterKeys].filter(k=>!beforeKeys.has(k)),[]);
 for(const r of rules){
  assert.ok(atExpiry.queue.some(q=>q.section===r.sectionId&&q.field==="hotTub"));
  const p=beforeHealth.registry.find(row=>row.section===r.sectionId),q=afterHealth.registry.find(row=>row.section===r.sectionId);
  assert.equal(p.status,q.status);assert.deepEqual(p.sources.filter(s=>s.field==="venue"),q.sources.filter(s=>s.field==="venue"));
 }
 validateMarketCatalogue("no",c,true);
}
test("Mjøsbadet, Nærøysund, Smia and Vossabadet complete ordinary indoor inventories preserve all prior pools and unknowns",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Mjøsbadet, Nærøysund, Smia and Vossabadet ordinary pool hotTub fields",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
