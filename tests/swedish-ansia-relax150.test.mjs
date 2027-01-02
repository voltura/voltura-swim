import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {ansiaRelaxArticle as url,ansiaRelaxIndependent as independent,ansiaRelaxMap as map,ansiaRelaxReview as r,verifyAnsiaRelaxPages,readAnsiaRelax} from "../scripts/swedish-amenity-photo.mjs";
const now="2027-01-02T12:30:00Z";
const page=(attrs="",src=new URL(map).pathname,alt="Ansia Badpark Karta")=>`<html><head><title>Start</title></head><body><main><p>${r.proof} På Ansia Badpark finns många spännande attraktioner och bassänger.</p><img src="${src}" alt="${alt}" ${attrs}></main></body></html>`;
const dest=`<html><head><title>Ansia Badpark – Visit Lycksele</title><link rel="canonical" href="${independent}"></head><body><main><h1>Ansia Badpark</h1><p>Sorselevägen 1, Lycksele. Badparken ligger inom gångavstånd från såväl First camp Ansia som Hotell Lappland.</p></main></body></html>`;
test("Ansia Badpark exact current linked soldäck map and independent identity",async()=>{
 assert.match(verifyAnsiaRelaxPages(page(),dest),/Välkommen till Ansia Badpark/);
 assert.throws(()=>verifyAnsiaRelaxPages(page('hidden'),dest),/binding changed/);
 assert.throws(()=>verifyAnsiaRelaxPages(page('',"/unrelated.jpg"),dest),/binding changed/);
 assert.throws(()=>verifyAnsiaRelaxPages(page('',new URL(map).pathname,"Another map"),dest),/binding changed/);
 assert.throws(()=>verifyAnsiaRelaxPages(page(),dest.replace("Sorselevägen 1","Annan anläggning")),/identity changed/);
 const fetchOfficial=async u=>u===url?page():dest,fetchImpl=async u=>{assert.equal(String(u),map);const wrong=new Response(new Uint8Array(130372),{headers:{"content-type":"image/jpeg"}});Object.defineProperty(wrong,"url",{value:map});return wrong;};
 await assert.rejects(readAnsiaRelax(url,fetchOfficial,fetchImpl),/map changed/);
});
test("Ansia Badpark map review changes only relax deck and expires precisely",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng"}],visit:{notes:[],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],x=>x,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-05-31");
 delete s.amenities.relaxArea;assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
});
