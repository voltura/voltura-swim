import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const ids=["vattenhuset-saltskog","vattenhuset-tyreso","vattenhuset-sickla"];
const rows=swedishAmenityReviews.filter(r=>ids.includes(r.sectionId)&&r.key==="cafe"&&r.checkedAt.startsWith("2027-01-02"));
const now="2027-01-02T04:00:00Z",today="2027-01-02",safe=async(_,fn)=>fn();
test("each Vattenhuset café absence belongs only to its documented instructional premises",async()=>{
 assert.equal(rows.length,3);
 const reviewed=reviewedFilterArticles(rows,swedishAmenityArticle,"swedishAmenities");
 for(const r of rows){
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:false}},hours:[],pools:[{name:"Existing pool"}],admission:[],sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},original=structuredClone(f);
  assert.match(r.guidance,/medhavd|egen mat|egen barnmat/);
  await reviewed.refreshSweden([f],new Map(),assert.fail,safe,now,today);
  assert.equal(s.amenities.cafe.available,false);assert.equal(s.amenities.cafe.source.checkedAt,r.checkedAt);assert.equal(s.amenities.cafe.validTo,"2027-06-30");
  delete s.amenities.cafe;assert.deepEqual(f,original);
  const independent={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
  s.amenities.cafe=independent;await reviewed.refreshSweden([f],new Map(),assert.fail,safe,now,today);assert.deepEqual(s.amenities.cafe,independent);
  delete s.amenities.cafe;await reviewed.refreshSweden([f],new Map(),assert.fail,safe,"2027-07-01T04:00:00Z","2027-07-01");assert.equal(s.amenities.cafe,undefined);
 }
});
