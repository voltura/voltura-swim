import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId==="no-ostersund-svommehall"),src={url:r.url,checkedAt:r.checkedAt},at="2027-01-01T17:14:00Z",before="2027-01-01T16:59:36.853Z";
async function verify(c){
 applyReviewedSections(c,catalogue,before);
 applyReviewedSections(c,catalogue,before);
 const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],old=structuredClone(s),b=await collectionHealth(c,new Date(at));
 assert.deepEqual(s.pools,[{name:"Svømmebasseng",kind:"lap",length:16+2/3,depth:[1.3,2.5]}]);
 assert.equal(s.amenities.hotTub.available,null);
 assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)));
 assert.ok(!nordicReviewedArticles("no",f,before,true).some(p=>p.rules.includes(r)));
 for(const mutate of [s=>s.address="Other address",s=>s.pools[0].length=16.7,s=>s.pools[0].depth=[1,2],s=>s.pools[0].temperature=30,s=>s.pools.push({name:"New hotTub",temperature:36}),s=>s.sources.poolMeasurements.url="https://invalid.example/"]){
  const x=structuredClone(s);mutate(x);assert.equal(recordNordicVisitorFacts(x,r,src),false);
 }
 applyReviewedSections(c,catalogue,at);
 old.amenities.hotTub={available:false,source:src,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,old);
 assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
 assert.ok(!nordicReviewedArticles("no",f,r.until,true).some(p=>p.rules.includes(r)));
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(x=>!ak.has(x)),[r.sectionId+"|hotTub"]);assert.deepEqual([...ak].filter(x=>!bk.has(x)),[]);validateMarketCatalogue("no",c,true);
}
test("Østersund complete owner pool list leaves conflicting temperature unknown",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual exact Østersund one unknown resolved",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
