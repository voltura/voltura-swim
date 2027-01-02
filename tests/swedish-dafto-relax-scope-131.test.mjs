
import test from "node:test";import assert from "node:assert/strict";import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const id="dafto-resort-poolomrade",r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key==="relaxArea"),at="2027-01-02T04:00:00Z",today="2027-01-02";
test("Daftö replaces only exact archived separate-wellness source with actual outdoor pool loungers",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{relaxArea:structuredClone(r.reviewedPredecessor),sauna:{available:true}},hours:[],pools:[{name:"Existing pool"}],admission:[],sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 assert.equal(r.available,true);assert.match(r.guidance,/bokas separat/);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map([[id,structuredClone(s)]]),assert.fail,safe,at,today);
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.source.url,r.url);assert.equal(s.amenities.relaxArea.source.checkedAt,r.checkedAt);
 s.amenities.relaxArea=structuredClone(r.reviewedPredecessor);assert.deepEqual(f,before);
 const independent={available:true,source:{url:"https://example.test/independent",checkedAt:at}};
 s.amenities.relaxArea=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,at,today);assert.deepEqual(s.amenities.relaxArea,independent);
 const newer={...structuredClone(r.reviewedPredecessor),source:{...r.reviewedPredecessor.source,checkedAt:at}};
 s.amenities.relaxArea=newer;await a.refreshSweden([f],new Map(),assert.fail,safe,at,today);assert.deepEqual(s.amenities.relaxArea,newer);
});
