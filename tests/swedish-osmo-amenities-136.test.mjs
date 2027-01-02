import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
for(const key of ["hotTub","babysim"]) test("Ösmo exact scoped "+key,async()=>{
 const r=swedishAmenityReviews.find(x=>x.sectionId==="osmo-simhall"&&x.key===key);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Pool"}],visit:{notes:["Current independent note."],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T06:30:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[key].available,key==="babysim");assert.equal(s.amenities[key].validTo,key==="babysim"?"2027-03-31":"2027-06-30");
 delete s.amenities[key];assert.deepEqual(f,prior);
 const expired=key==="babysim"?"2027-04-01":"2027-07-01";await a.refreshSweden([f],new Map(),assert.fail,safe,expired+"T06:30:00Z",expired);assert.deepEqual(f,prior);
 const independent={available:key!=="babysim",source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});
