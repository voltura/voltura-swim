import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const wanted=[["arctic-camp-utebad","gym","2027-05-31"],["hotel-1622-spa","gym","2027-06-30"],["kalk-spa-face-fairy","gym","2027-06-30"],["delsbo-simhall","hotTub","2027-06-30"]],now="2027-01-02T05:00:00Z";
for(const [id,key,valid] of wanted) test(id+" documented ordinary exact amenity scope",async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key===key);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true},cafe:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng",length:25}],visit:{notes:["Kontrollera aktuell säsong."],links:[]},sources:{}},f={id,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,valid);
 delete s.amenities[key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-07-01T04:30:00Z","2027-07-01");assert.deepEqual(f,before);
 const independent={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});
