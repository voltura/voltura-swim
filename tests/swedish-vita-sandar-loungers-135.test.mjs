import test from "node:test";
import assert from "node:assert/strict";
import {vitaSandarRelaxReview as r,vitaSandarRelaxArticle as url,vitaSandarRelaxIndependent as independent,vitaSandarRelaxPhoto as photo,verifyVitaSandarRelaxPages,readVitaSandarRelax} from "../scripts/swedish-amenity-photo.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
const own=`<html><head><title>Poolområde</title><link rel="canonical" href="${url}"></head><body><main><h1>Poolområde</h1><p>På Vita Sandars Camping finns ett poolområde där gäster kan bada, leka eller koppla av i solen.</p><img src="${photo}" alt="Camping med pool - vita sandars"></main></body></html>`;
const other=`<html><head><title>Vita Sandar</title><link rel="canonical" href="${independent}"></head><body><main><h1>Vita Sandar</h1><p>Vill du besöka campingens poolområde? Vita Sannar 46493 Mellerud</p></main></body></html>`;
test("Vita Sandar exact pool photo binding and independent identity required",async()=>{
 assert.match(verifyVitaSandarRelaxPages(own,other),/koppla av i solen/);
 assert.throws(()=>verifyVitaSandarRelaxPages(own.replace("<img","<img hidden"),other),/photo attribution/);
 assert.throws(()=>verifyVitaSandarRelaxPages(own.replace("Camping med pool - vita sandars","Other pool"),other),/photo attribution/);
 assert.throws(()=>verifyVitaSandarRelaxPages(own,other.replace("46493 Mellerud","Other location")),/identity/);
 await assert.rejects(readVitaSandarRelax("https://example.test",assert.fail),/Wrong Vita Sandar/);
});
test("Vita Sandar outdoor rest only; no unrelated mutation and finite review",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Pool"}],visit:{notes:["Kontrollera säsong."],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},prior=structuredClone(f);
 const a=reviewedFilterArticles([r],x=>x,"swedishAmenities"),safe=async(_,fn)=>fn(),now="2027-01-02T06:00:00Z";
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-05-31");
 assert.match(r.guidance,/inte sandstranden/);
 delete s.amenities.relaxArea;assert.deepEqual(f,prior);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T06:00:00Z","2027-06-01");assert.deepEqual(f,prior);
});