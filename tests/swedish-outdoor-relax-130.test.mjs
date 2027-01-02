
import test from "node:test";import assert from "node:assert/strict";import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
const ids=["storsjobadet-sommarbad","hargebadets-utomhuspool","lundegards-beachpool","sydpoolen-saxnas","solviken-gamleby","tosselilla-vattenlandet","sunne-sommarland","barnens-gard-vattenland","gustavsvik-sommarbadet","toftagarden-pool","kneippbyn-vattenland","tjornbro-arena-pool","tofta-beach-club","ratansbadet","slite-strand-resort-pool"];
for(const id of ids)test(id+" exact reviewed seasonal furnished relaxation only",async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key==="relaxArea");assert.equal(r.available,true);assert.equal(r.validTo,"2027-05-31");
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true}},hours:[],pools:[{name:"existing"}],admission:[],sources:{}};
 const sibling={...structuredClone(s),id:"different"},f={id:r.facilityId,name,operator,municipalityCode,sections:[s,sibling]},old=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 assert.equal(a.pages(f,s,"2027-01-02").length,1);
 assert.deepEqual(a.pages(f,{...s,address:"wrong"},"2027-01-02"),[]);
 assert.deepEqual(a.pages(f,{...s,environment:"indoor"},"2027-01-02"),[]);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-01-02T03:30:00Z","2027-01-02");
 assert.deepEqual(s.amenities.relaxArea,{available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance});
 delete s.amenities.relaxArea;assert.deepEqual(f,old);
 s.amenities.relaxArea={available:false,source:{url:"https://example.test/independent",checkedAt:"2027-01-02T03:30:00Z"}};
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-01-02T03:30:00Z","2027-01-02");
 assert.equal(s.amenities.relaxArea.available,false);
 delete s.amenities.relaxArea;await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T03:30:00Z","2027-06-01");assert.deepEqual(f,old);
});
