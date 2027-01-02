import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const id="solviken-gamleby",r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key==="hotTub"),now="2027-01-02T04:30:00Z";
test("covered single ordinary Solviken pool is separate from adjacent natural water",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{relaxArea:{available:true}},hours:[],pools:[{name:"Utomhusbassäng",length:25,width:10}],visit:{notes:["Havsbad och hopptorn intill"],links:[]},sources:{}},f={id,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-05-31");assert.match(r.guidance,/Havsbadet och hopptornet intill är separata/);
 delete s.amenities.hotTub;assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const independent={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.hotTub=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities.hotTub,independent);
});
