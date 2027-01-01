import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {norwegianOrdinaryPoolReviews,recordNorwegianOrdinaryPoolAbsence} from "../scripts/norwegian-ordinary-pool-inventory.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {documentedAmenity} from "../src/model.ts";
const at="2027-01-02T02:30:00Z";
for(const id of ["no-hardangerbadet","no-holmen-svommehall"]){
 const r=norwegianOrdinaryPoolReviews.find(r=>r.sectionId===id),src={url:r.url,checkedAt:r.checkedAt};
 const f=()=>{const x=structuredClone(seed.facilities.find(f=>f.id===id));x.sections[0].amenities.hotTub={available:null};return x;};
 test(id+" exact complete named ordinary current basin inventory excludes separate whirlpool only",()=>{
  const facility=f(),s=facility.sections[0],entry={facility,section:s};assert.ok(isNordicReviewDestination("no",facility,s,entry,r,at));assert.ok(!isNordicReviewDestination("no",facility,s,entry,r,"2027-01-01T23:19:00Z"));
  assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.rules.includes(r)));assert.ok(!nordicReviewedArticles("no",facility,r.until,true).some(p=>p.rules.includes(r)));
  const before=structuredClone(s);assert.ok(recordNorwegianOrdinaryPoolAbsence(s,r,src,at));before.amenities.hotTub={available:false,source:src,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub};assert.deepEqual(s,before);
  assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);assert.match(s.amenities.hotTub.guidance,/vanlige massasjedyser/);
  const updated=f().sections[0];updated.sources.poolMeasurements.checkedAt=at;updated.pools[0].temperatureSource.checkedAt=at;updated.pools[0].lanesSource.checkedAt=at;assert.ok(recordNorwegianOrdinaryPoolAbsence(updated,r,src,at));
  for(const mutate of [s=>s.pools.push({name:"Boblebad",kind:"leisure"}),s=>s.pools[0].length=20,s=>s.pools[0].lanes=5,s=>s.pools[0].temperatureSource.url="https://example.test/other",s=>s.pools[1].quantity=2,s=>s.pools.at(-1).temperatureApproximate=36,s=>s.pools[1].restricted=true,s=>s.sources.poolMeasurements.url="https://example.test/other",s=>s.amenities.hotTub={available:true,source:{url:"https://example.test/independent",checkedAt:at}}]){
   const other=f().sections[0];mutate(other);const exact=structuredClone(other);assert.equal(recordNorwegianOrdinaryPoolAbsence(other,r,src,at),false);assert.deepEqual(other,exact);
  }
 });
}
