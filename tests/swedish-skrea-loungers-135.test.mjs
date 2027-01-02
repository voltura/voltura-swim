import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
test("Skrea current pool host documents poolside sun loungers, not season or seat availability",async()=>{
 const r=swedishAmenityReviews.find(x=>x.sectionId==="skrea-camping-pool"&&x.key==="relaxArea");
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Pool"}],visit:{notes:["Kontrollera säsong."],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T06:00:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-05-31");assert.match(r.guidance,/garanterar inte ledig solstol/);
 delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T06:00:00Z","2027-06-01");assert.deepEqual(f,prior);
 const independent={available:false,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.relaxArea=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities.relaxArea,independent);
});