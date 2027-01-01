import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {documentedAmenity} from "../src/model.ts";
const ids=["no-elverum-svommehall","no-hokksund-svommehall"],at="2027-01-01T16:55:16.849Z",before="2027-01-01T16:54:40Z";
const rules=ids.map(id=>norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id));
const expansion=nordicPoolReviews.get(ids[0]).find(r=>r.elverumChildExpansion);
const source=r=>({url:r.url,checkedAt:r.checkedAt});
function synthetic(){const c=structuredClone(catalogue);applyReviewedSections(c,catalogue,before);
 const h=c.facilities.find(f=>f.id===ids[1]).sections[0],r=rules[1],facts={url:r.basinSource,checkedAt:"2026-12-11T12:46:54.660Z"};
 h.sources.facts=facts;h.pools[0].temperature=[27,27];h.pools[0].temperatureSource=facts;
 h.pools.push({name:"Opplæringsbasseng",kind:"teaching",temperature:[32,32],temperatureSource:facts});return c;}
async function verify(c){
 applyReviewedSections(c,catalogue,before);
 const b=await collectionHealth(c,new Date(at)),prior=ids.map(id=>structuredClone(c.facilities.find(f=>f.id===id).sections[0]));
 assert.equal(prior[0].pools.length,1);assert.equal(prior[1].pools.length,2);
 for(const [i,r] of rules.entries()){
  assert.equal(prior[i].amenities.hotTub.available,null);
  assert.ok(!nordicReviewedArticles("no",c.facilities.find(f=>f.id===r.sectionId),before,true).some(p=>p.rules.includes(r)));
 }
 assert.equal(recordNordicVisitorFacts(prior[0],rules[0],source(rules[0])),false);
 const e=structuredClone(prior[0]);assert.ok(recordNordicPoolReview(e,expansion,source(expansion)));
 assert.deepEqual(e.pools,[...prior[0].pools,{name:"Barnebasseng",kind:"leisure"}]);
 assert.deepEqual(e.pools[0],prior[0].pools[0]);
 assert.equal(recordNordicPoolReview(e,expansion,source(expansion)),false);
 for(const mutate of [s=>s.pools[0].width=15,s=>s.pools[0].temperatureApproximate=34,s=>s.sources.poolMeasurements.url="https://invalid.example/",s=>s.address="Other address"]){
  const x=structuredClone(prior[0]);mutate(x);assert.equal(recordNordicPoolReview(x,expansion,source(expansion)),false);
 }
 applyReviewedSections(c,catalogue,at);
 for(const [i,r] of rules.entries()){
  const f=c.facilities.find(f=>f.id===r.sectionId),s=f.sections[0],old=prior[i];
  old.amenities.hotTub={available:false,source:source(r),validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};
  if(i===0){old.pools.push({name:"Barnebasseng",kind:"leisure"});old.sources.poolMeasurements=source(expansion);}
  assert.deepEqual(s,old);
  assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(r)));
  assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
  for(const mut of [x=>x.address="Wrong address",x=>x.pools.pop(),x=>x.pools.push({name:"New hotTub",temperature:36}),x=>x.pools[0].length=50,x=>x.pools[0].temperatureSource.url="https://invalid.example/"]){
    const x=structuredClone(s);x.amenities.hotTub={available:null};mut(x);assert.equal(recordNordicVisitorFacts(x,r,source(r)),false);
  }
  if(i===1){const x=structuredClone(s);x.amenities.hotTub={available:null};x.pools[0].lanesSource.checkedAt=before;assert.equal(recordNordicVisitorFacts(x,r,source(r)),false);}
 }
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
 assert.deepEqual([...bk].filter(x=>!ak.has(x)).sort(),ids.map(id=>id+"|hotTub").sort());assert.deepEqual([...ak].filter(x=>!bk.has(x)),[]);
 validateMarketCatalogue("no",c,true);
}
test("Exact current Elverum child basin and Hokksund warm teaching basin preserve prior physical receipts",()=>verify(synthetic()));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Elverum and Hokksund unknowns only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
