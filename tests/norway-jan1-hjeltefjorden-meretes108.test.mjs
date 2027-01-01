import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {readFileSync} from "node:fs";
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const at="2027-01-01T17:14:00Z",before="2027-01-01T16:43:59Z";
const hin=norwegianOrdinaryPoolReviews.find(r=>r.sectionId==="no-hjeltefjorden-arena-svommehall");
const gin=nordicVisitorReviews.get("no-meretes-garden-badehus").find(r=>r.amenities?.gym);
const source=r=>({url:r.url,checkedAt:r.checkedAt});
async function verify(c){
 applyReviewedSections(c,catalogue,before);
 const b=await collectionHealth(c,new Date(at));
 for(const [r,key] of [[hin,"hotTub"],[gin,"gym"]]){
   const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],old=structuredClone(s);
   assert.equal(s.amenities[key].available,null);
   assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)));
   assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(r)));
   for(const mut of [x=>x.address="Wrong address",x=>x.reservationOnly=!x.reservationOnly,x=>x.website="https://invalid.example/"]){
     const x=structuredClone(s);mut(x);assert.equal(recordNordicVisitorFacts(x,r,source(r)),false);
   }
   assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.until}),false);
   assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source(r)),false);
   if(r===hin){
     assert.deepEqual(s.pools.map(p=>[p.name,p.temperature,p.temperatureSource]),[["Hovudbasseng",undefined,undefined],["Barnebasseng",undefined,undefined]]);
     for(const mut of [x=>x.pools.pop(),x=>x.pools.push({name:"New hot tub",temperature:36}),x=>x.pools[0].length=50,x=>x.pools[0].temperature=27,x=>x.pools[0].temperatureSource={url:r.basinSource,checkedAt:before},x=>x.sources.poolMeasurements.url="https://invalid.example/"]){
       const x=structuredClone(s);mut(x);assert.equal(recordNordicVisitorFacts(x,r,source(r)),false);
     }
   }
   assert.ok(applyNordicVisitorReview("no",f,s,{facility:f,section:s},at));
   old.amenities[key]={available:false,source:source(r),validTo:"2027-06-30",guidance:r.amenityGuidance[key]};
   assert.deepEqual(s,old);
   assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
   assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
   assert.throws(()=>applyNordicReviewedArticle(nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(r)),s,"<main>Changed</main>",at));
   const other=structuredClone(s);other.amenities[key]={available:true,source:{url:"https://other.invalid/",checkedAt:at}};
   assert.equal(recordNordicVisitorFacts(other,r,source(r)),false);
 }
 const a=await collectionHealth(c,new Date(at)),k=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(k)),bk=new Set(b.queue.map(k));
 assert.deepEqual([...bk].filter(x=>!ak.has(x)).sort(),[hin.sectionId+"|hotTub",gin.sectionId+"|gym"].sort());
 assert.deepEqual([...ak].filter(x=>!bk.has(x)),[]);
 validateMarketCatalogue("no",c,true);
}
test("Hjeltefjorden complete two pools, Meretes named standalone bathhouse dry gym scope",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact two unknown fields only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
