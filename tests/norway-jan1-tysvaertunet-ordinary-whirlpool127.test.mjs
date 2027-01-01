import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews,recordNorwegianOrdinaryPoolAbsence} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {documentedAmenity} from "../src/model.ts";
const r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId==="no-tysvaertunet-badeanlegg");
const at="2027-01-02T02:00:00Z",src={url:r.url,checkedAt:r.checkedAt};
const f=()=>{
 const x=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=x.sections[0],tempSource={url:r.basinSource,checkedAt:"2026-12-11T12:16:38.131Z"};
 s.pools=[{name:"Hovedbasseng",kind:"lap",length:25,temperature:[30,30],temperatureSource:tempSource},{name:"Barnebasseng",kind:"leisure",temperature:[34,34],temperatureSource:tempSource}];s.amenities.hotTub={available:null};return x;
};
test("Whole ordinary current two pools leave separate therapy rental and integrated massage untouched",()=>{
 const facility=f(),s=facility.sections[0],entry={facility,section:s};assert.ok(isNordicReviewDestination("no",facility,s,entry,r,at));assert.ok(!isNordicReviewDestination("no",facility,s,entry,r,"2027-01-01T23:16:00Z"));
 assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.rules.includes(r)));assert.ok(!nordicReviewedArticles("no",facility,r.until,true).some(p=>p.rules.includes(r)));
 const before=structuredClone(s);assert.ok(recordNorwegianOrdinaryPoolAbsence(s,r,src,at));before.amenities.hotTub={available:false,source:src,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,before);
 assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);assert.match(s.amenities.hotTub.guidance,/terapibassenget.*ikke inkludert/);assert.match(s.amenities.hotTub.guidance,/massasjedusj/);
 assert.equal(recordNorwegianOrdinaryPoolAbsence(s,r,src,at),false);
 for(const mutate of [s=>s.pools.push({name:"Terapibasseng",kind:"leisure",temperature:[34,34]}),s=>s.pools[0].length=20,s=>s.pools[1].temperature=[33,33],s=>s.pools[1].temperatureSource.url="https://example.test/other",s=>s.pools[1].quantity=2,s=>s.pools[1].restricted=true,s=>s.sources.poolMeasurements={url:r.basinSource,checkedAt:at},s=>s.reservationOnly=false,s=>s.amenities.hotTub={available:true,source:{url:"https://example.test/independent",checkedAt:at}}]){
  const other=f().sections[0];mutate(other);const exact=structuredClone(other);assert.equal(recordNorwegianOrdinaryPoolAbsence(other,r,src,at),false);assert.deepEqual(other,exact);
 }
});
