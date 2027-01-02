import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {ramselePhotoArticle as url,ramselePhotoIndependent as independent,ramselePoolPhoto as photo,ramselePoolAerial as aerial,ramselePhotoReviews as rows,verifyRamselePhotoPages,readRamselePhoto} from "../scripts/swedish-amenity-photo.mjs";
const now="2027-01-02T12:30:00Z";
const page=(attrs="",src=new URL(photo).pathname)=>`<html><head><title>Ramsele Camping | Stugor och camping vid Faxälven</title><link rel="canonical" href="${url}"></head><body><main><h1>Bo naturnära vid Faxälven</h1><p>Här finns ${rows[0].proof}</p><img src="${src}" alt="Poolområdet på Ramsele Camping" ${attrs}><img src="${src}" alt="De två tempererade poolerna på Ramsele Camping"><img src="${new URL(aerial).pathname}" alt="Ramsele Camping vid Faxälven"><img src="${new URL(aerial).pathname}" alt="Flygvy över Ramsele Camping, poolerna och Faxälven"></main></body></html>`;
const dest=`<html><head><title>Ramsele Camping | Höga Kusten</title><link rel="canonical" href="${independent}"></head><body><main><h1>Ramsele Camping</h1><p>Kyrkvägen, 880 40 Ramsele. Vid utomhuspoolen finns en barnpool.</p></main></body></html>`;
test("Ramsele exact linked pool photographs and independent identity",async()=>{
 assert.match(verifyRamselePhotoPages(page(),dest),/två tempererade pooler/);
 assert.throws(()=>verifyRamselePhotoPages(page("hidden"),dest),/binding changed/);
 assert.throws(()=>verifyRamselePhotoPages(page("", "/unrelated.webp"),dest),/binding changed/);
 assert.throws(()=>verifyRamselePhotoPages(page(),dest.replace("Kyrkvägen","Annan anläggning")),/identity changed/);
 const fetchOfficial=async u=>u===url?page():dest, fetchImpl=async u=>{assert.equal(String(u),photo);const wrong=new Response(new Uint8Array(523736),{headers:{"content-type":"application/octet-stream"}});Object.defineProperty(wrong,"url",{value:photo});return wrong;};
 await assert.rejects(readRamselePhoto(url,fetchOfficial,fetchImpl),/photograph changed/);
});
for(const r of rows)test("Ramsele pool photograph changes only "+r.key,async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng"}],visit:{notes:[],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],x=>x,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.equal(s.amenities[r.key].available,r.available);assert.equal(s.amenities[r.key].validTo,"2027-05-31");
 delete s.amenities[r.key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
});
