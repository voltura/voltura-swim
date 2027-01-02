import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const id="ottenby-vandrarhem-pool",wanted=[["sauna",false]],now="2027-01-02T12:00:00Z";
for(const [key,expected] of wanted)test("Ottenby "+key+" exact ordinary poolhouse scope",async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key===key),[name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{gym:{available:false},hotTub:{available:false}},hours:[],pools:[{name:"Ordinarie bassäng"}],visit:{notes:[],links:[]},sources:{}},f={id,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[key].available,expected);assert.equal(s.amenities[key].validTo,"2027-05-31");
 delete s.amenities[key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const independent={available:!expected,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});
 test("Ottenby owner poolhouse does not confirm day-bather access to dedicated relaxation",()=>{assert.equal(swedishAmenityReviews.some(x=>x.sectionId===id&&x.key==="relaxArea"),false);});
