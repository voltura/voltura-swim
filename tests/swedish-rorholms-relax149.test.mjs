import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {rorholmsRelaxArticle as url,rorholmsRelaxMunicipal as municipal,rorholmsRelaxPhoto as photo,rorholmsRelaxReview as r,verifyRorholmsRelaxPages,readRorholmsRelax} from "../scripts/swedish-amenity-photo.mjs";
const now="2027-01-02T12:30:00Z";
const page=(attrs="",src=new URL(photo).pathname)=>`<html><head><title>Rörholmsbadet Camping</title><link rel="canonical" href="${url}"></head><body><main><h1>Simbassäng</h1><p>På Rörholmsbadet Camping hittar du en badanläggning för hela familjen. ${r.proof}</p><img src="${src}" ${attrs}></main></body></html>`;
const town=`<html><head><title>Rörholmsbadet i Söderfors - tierp.se</title><link rel="canonical" href="${municipal}"></head><body><main><h1>Rörholmsbadet i Söderfors</h1><p>Badet ligger i anslutning till Rörholmsbadets camping. Rörholmsbadet är privatägt. Ängsbacksvägen 1, 815 76 Söderfors</p></main></body></html>`;
test("Rörholmsbadet exact current linked pool photo with municipality context",async()=>{
 assert.match(verifyRorholmsRelaxPages(page(),town),/svalkande dopp/);
 assert.throws(()=>verifyRorholmsRelaxPages(page('hidden'),town),/photo attribution changed/);
 assert.throws(()=>verifyRorholmsRelaxPages(page("", "/unrelated.webp"),town),/photo attribution changed/);
 assert.throws(()=>verifyRorholmsRelaxPages(page(),town.replace("Ängsbacksvägen 1","Annan anläggning")),/identity changed/);
 const fetchOfficial=async u=>u===url?page():town,fetchImpl=async u=>{assert.equal(String(u),photo);const wrong=new Response(new Uint8Array(304780),{headers:{"content-type":"image/webp"}});Object.defineProperty(wrong,"url",{value:photo});return wrong;};
 await assert.rejects(readRorholmsRelax(url,fetchOfficial,fetchImpl),/photograph changed/);
});
test("Rörholmsbadet photo review changes only pool relax and expires precisely",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng"}],visit:{notes:[],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],x=>x,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.equal(s.amenities.relaxArea.available,true);assert.equal(s.amenities.relaxArea.validTo,"2027-05-31");
 delete s.amenities.relaxArea;assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
});
