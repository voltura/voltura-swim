import test from "node:test";
import assert from "node:assert/strict";
import {campingMapTargets155,campingMapReviews155,verifyCampingMapLink155,verifyCampingMapArticles155,verifyCampingMapBytes155,refreshCampingMap155} from "../scripts/swedish-camping-map155.mjs";
const stamp="2027-01-02T12:30:00Z",today=stamp.slice(0,10),safe=async()=>undefined;
for(const r of campingMapTargets155){
 test(r.id+" exact pool link, servicehouse receipts and independent context",()=>{
  const link='<a href="'+r.mapLink+'">Områdeskarta</a>',html=r.mapMime==="application/pdf"?'<section id="Map">'+link+'</section>':'<div class="ln-tomtbeskrivning-content">'+link+'</div>';
  verifyCampingMapLink155(r,html);
  assert.throws(()=>verifyCampingMapLink155(r,html.replace("<a ","<a hidden ")),/visible/);
  assert.throws(()=>verifyCampingMapLink155(r,html.replace(r.mapLink,"https://wrong.test/map.pdf")),/visible/);
  const pool={canonical:r.poolCanonical,title:r.poolTitle,digest:r.poolDigest,text:r.poolProof+" "+(r.poolIdentity??r.identity)},service={canonical:r.canonical,title:r.title,digest:r.digest,text:[r.proof,r.extraProof,r.serviceIdentity??r.identity].join(" ")},independent={canonical:r.independent,title:r.independentTitle,text:r.independentProof+" "+r.independentIdentity};
  assert.equal(verifyCampingMapArticles155(r,pool,service,independent),service);
  assert.throws(()=>verifyCampingMapArticles155(r,{...pool,digest:"0".repeat(64)},service,independent),/Changed/);
  assert.throws(()=>verifyCampingMapArticles155(r,pool,{...service,text:r.identity},independent),/Changed/);
  assert.throws(()=>verifyCampingMapArticles155(r,pool,service,{...independent,text:"Wrong site"}),/Changed/);
  assert.throws(()=>verifyCampingMapBytes155(r,new Uint8Array(r.mapBytes)),/Changed/);
 });
 test(r.id+" scoped RWC evidence only, preserves unrelated and known answers",async()=>{
  const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
  const f={id:r.id,name,operator,municipalityCode,sections:[{id:r.id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{babysim:{available:true}},pools:[{name:"Bad"}],visit:{notes:[],links:[]},sources:{}}]},prior=structuredClone(f),s=f.sections[0];
  await refreshCampingMap155([f],new Map(),assert.fail,safe,stamp,today);
  assert.equal(s.amenities.accessible.available,true);assert.ok(s.amenities.accessible.guidance.includes("dagsgäster"));assert.ok(s.amenities.accessible.guidance.includes("inte verifierade"));
  assert.equal(s.amenities.accessible.source.url,r.url);assert.equal(campingMapReviews155.find(x=>x.facilityId===r.id).digest,r.digest);delete s.amenities.accessible;
  assert.deepEqual(f,prior);
  await refreshCampingMap155([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,prior);
  s.amenities.accessible={available:false,source:{url:"https://other.test",checkedAt:stamp}};const conflict=structuredClone(f);
  await refreshCampingMap155([f],new Map(),assert.fail,safe,stamp,today);assert.deepEqual(f,conflict);
  const wrong=structuredClone(prior);wrong.sections[0].address="Annan plats";await refreshCampingMap155([wrong],new Map(),assert.fail,safe,stamp,today);assert.equal(wrong.sections[0].amenities.accessible,undefined);
 });
}
