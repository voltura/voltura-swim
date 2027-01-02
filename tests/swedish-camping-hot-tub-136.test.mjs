import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const ids=["vita-sandars-poolbad","sydpoolen-saxnas","kalls-badhus"];
for(const id of ids)test(id+" exact complete ordinary pool inventory, no separate warm whirlpool",async()=>{
 const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key==="hotTub");
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Pool"}],visit:{notes:["Kontrollera säsong."],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T06:00:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,id==="kalls-badhus"?"2027-06-30":"2027-05-31");
 assert.match(r.guidance,/Ingen separat varm bubbelpool/);
 delete s.amenities.hotTub;assert.deepEqual(f,prior);
 const expired=id==="kalls-badhus"?"2027-07-01":"2027-06-01";await a.refreshSweden([f],new Map(),assert.fail,safe,expired+"T06:00:00Z",expired);assert.deepEqual(f,prior);
 const independent={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.hotTub=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities.hotTub,independent);
});