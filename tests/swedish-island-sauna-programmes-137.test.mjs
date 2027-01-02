import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
for(const id of ["finnhamns-bastu","norra-svartso-bastu","arholma-osterhamn-bastu","aktiv-skargard-uto-bastu-badtunna"]) for(const key of ["classes","babysim"]) test(id+" exact scoped "+key,async()=>{
 const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key===key);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true},gym:{available:false}},hours:[],pools:[{name:"Pool"}],visit:{notes:["Current independent note."],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T07:00:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,"2027-05-31");
 delete s.amenities[key];assert.deepEqual(f,prior);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T07:00:00Z","2027-06-01");assert.deepEqual(f,prior);
 const independent={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});
