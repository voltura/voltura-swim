import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishPartialAccessNotes} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T05:00:00Z";
for(const id of ["gustavsvik-sommarbadet","lillhagsbadet"])test(id+" exact scoped visitor note does not answer ordinary price or pool temperature",async()=>{
 const r=swedishPartialAccessNotes.find(r=>r.sectionId===id&&r.checkedAt.startsWith("2027-01-02T02:10:"));
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true}},admission:[],hours:[],pools:[{name:"Bassäng"}],visit:{notes:["Annan uppgift"],links:[]},sources:{visit:{url:r.website,checkedAt:now}}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.ok(s.visit.notes.includes(r.guidance));assert.ok(s.visit.links.some(l=>l.url===r.url));
 s.visit=before.sections[0].visit;assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-07-01T05:00:00Z","2027-07-01");assert.deepEqual(f,before);
});
