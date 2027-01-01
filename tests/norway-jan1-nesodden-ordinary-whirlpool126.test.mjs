import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews,recordNorwegianOrdinaryPoolAbsence} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {documentedAmenity} from "../src/model.ts";
const r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId==="no-nesodden-folkebad");
const f=()=>structuredClone(seed.facilities.find(f=>f.id===r.sectionId));
const at="2027-01-02T01:00:00Z",src={url:r.url,checkedAt:r.checkedAt};
test("Explicit hospital total two basins, separate patient teaching pool and ordinary 25m/27°C public basin exclude only separate public warm tub",()=>{
 const facility=f(),s=facility.sections[0],entry={facility,section:s};s.amenities.hotTub={available:null};
 assert.ok(isNordicReviewDestination("no",facility,s,entry,r,at));assert.ok(!isNordicReviewDestination("no",facility,s,entry,r,"2027-01-01T22:40:00Z"));
 assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.rules.includes(r)));assert.ok(!nordicReviewedArticles("no",facility,r.until,true).some(p=>p.rules.includes(r)));
 const before=structuredClone(s);
 assert.ok(recordNorwegianOrdinaryPoolAbsence(s,r,src,at));
 before.amenities.hotTub={available:false,source:src,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,before);
 assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
 assert.match(s.amenities.hotTub.guidance,/for pasienter/u);
 assert.equal(recordNorwegianOrdinaryPoolAbsence(s,r,src,at),false);
 const current=f().sections[0];current.amenities.hotTub={available:null};current.sources.poolMeasurements.checkedAt=at;current.pools[0].temperatureSource.checkedAt=at;
 assert.ok(recordNorwegianOrdinaryPoolAbsence(current,r,src,at));assert.equal(current.amenities.hotTub.source.checkedAt,r.checkedAt);
 for(const mutate of [s=>s.pools.push({name:"Varmtvannsbasseng",temperature:34}),s=>s.pools[0].temperature=[33,33],s=>s.pools[0].temperatureSource.url="https://example.test/other",s=>s.pools[0].length=12.5,s=>s.pools[0].quantity=2,s=>s.pools[0].restricted=true,s=>s.sources.poolMeasurements.url="https://example.test/wrong",s=>s.address="Other address",s=>s.amenities.hotTub={available:true,source:{url:"https://example.test/independent",checkedAt:at}}]){
  const other=f().sections[0];other.amenities.hotTub={available:null};mutate(other);const exact=structuredClone(other);assert.equal(recordNorwegianOrdinaryPoolAbsence(other,r,src,at),false);assert.deepEqual(other,exact);
 }
 const expired=f().sections[0];expired.amenities.hotTub={available:null};assert.equal(recordNorwegianOrdinaryPoolAbsence(expired,r,src,r.until),false);
});
