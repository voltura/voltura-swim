import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-froya-svommehall",r=nordicPoolReviews.get(id).find(r=>r.froyaTherapyExpansion),
 src={url:r.url,checkedAt:r.checkedAt},at="2027-01-01T17:04:59Z",before="2027-01-01T17:03:00.694Z";
async function verify(c){
 applyReviewedSections(c,catalogue,before);applyReviewedSections(c,catalogue,before);
 const s=c.facilities.find(f=>f.id===id).sections[0],old=structuredClone(s),b=await collectionHealth(c,new Date(at));
 assert.deepEqual(s.pools,[{name:"Hovedbasseng",kind:"lap",length:25}]);
 assert.ok(s.visit.notes.some(n=>n.includes("terapibadet er stengt på ubestemt tid")));
 for(const mut of [x=>x.address="Other address",x=>x.pools[0].length=50,x=>x.pools.push({name:"Other child basin",kind:"leisure"}),x=>x.sources.poolMeasurements.url="https://invalid.example/"]){
   const x=structuredClone(s);mut(x);assert.equal(recordNordicPoolReview(x,r,src),false);
 }
 applyReviewedSections(c,catalogue,at);
 old.pools.push({name:"Terapibasseng",kind:"leisure"});assert.deepEqual(s,old);
 assert.equal(recordNordicPoolReview(s,r,src),false);
 assert.equal(s.amenities.hotTub.available,null);
 const a=await collectionHealth(c,new Date(at)),key=q=>q.section+"|"+q.field;
 assert.deepEqual(a.queue.map(key).sort(),b.queue.map(key).sort());
 validateMarketCatalogue("no",c,true);
}
test("Frøya names existing currently closed therapy basin, no availability inference",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Frøya therapy basin only physical new name",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
