import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const ids=["korpilombolo-utebad","kangos-utebad"],now="2027-01-02T04:30:00Z";
for(const id of ids) test(id+" documented ordinary pool scope excludes separate warm whirlpool",async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key==="hotTub");
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true},cafe:{available:true}},hours:[],pools:[{name:"Ordinarie utomhusbassäng",length:25}],visit:{notes:["Kontrollera aktuell säsong."],links:[]},sources:{}},f={id,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-05-31");
 assert.match(r.guidance,/Ingen separat varm bubbelpool/);
 delete s.amenities.hotTub;assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const independent={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities.hotTub=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities.hotTub,independent);
});
