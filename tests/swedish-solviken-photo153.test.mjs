import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {solvikenPhotoReviews,solvikenPhotoArticle,solvikenPhotoIndependent,solvikenAerial,verifySolvikenPhotoPages,readSolvikenPhoto,verifiedSolvikenAerialBytes} from "../scripts/swedish-amenity-photo.mjs";
const now="2027-01-02T12:30:00Z";
const fakeMunicipal=`<html><head><title>Här kan du bada – Höganäs kommun</title><link rel="canonical" href="${solvikenPhotoArticle.split("#")[0]}"></head><body><main><div id="SolvikeniMolle"></div><p>${solvikenPhotoReviews[0].proof}</p></main></body></html>`;
const fakeNature=`<html><head><title>Solviken — Naturkartan</title></head><body><div class="slideshow"><div class="slideshow--media"><img src="${solvikenAerial}" alt=""></div></div><main><p>Solviken beach is a lovely rocky beach right at the foot of Kullaberg</p><p>for the little ones there is an outdoor pool (open 10-20) to play in</p><p>Address Norra Strandvägen</p></main></body></html>`;
test("Solviken whole-bay image must remain linked and exact",async()=>{
 assert.throws(()=>verifySolvikenPhotoPages(fakeMunicipal,fakeNature),/identity changed/); // fabricated municipality cannot satisfy digest
 assert.throws(()=>verifySolvikenPhotoPages(fakeMunicipal,fakeNature.replace("<img","<img hidden")),/attribution/);
 assert.throws(()=>verifySolvikenPhotoPages(fakeMunicipal,fakeNature.replace(solvikenAerial,"https://wrong.test"+new URL(solvikenAerial).pathname)),/attribution/);
 assert.throws(()=>verifiedSolvikenAerialBytes(new Uint8Array(2282062)),/aerial changed/);
 await assert.rejects(readSolvikenPhoto(solvikenPhotoIndependent,assert.fail),/Wrong Solviken/);
});
for(const r of solvikenPhotoReviews)test("Solviken child-only scope "+r.key,async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true},accessible:{available:true}},hours:[],pools:[{name:"Barnbassängen"}],visit:{notes:[],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],()=>{throw Error("unexpected fetch")}, "swedishAmenities"),safe=async()=>undefined;
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[r.key].available,false);
 delete s.amenities[r.key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const conflicting={available:true,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[r.key]=conflicting;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[r.key],conflicting);
 const wrong=structuredClone(before);wrong.sections[0].address="Annan anläggning";
 await a.refreshSweden([wrong],new Map(),assert.fail,safe,now,"2027-01-02");assert.ok(!(r.key in wrong.sections[0].amenities));
});
