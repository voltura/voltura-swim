import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T12:30:00Z";
const cases=[["dafto-resort-poolomrade","divingTower",false],["hafstens-poolomrade","divingTower",false],["slite-strand-resort-pool","divingTower",false],["aminne-bassang","divingTower",false],["aminne-bassang","hotTub",false],["lillpitepoolen","gym",true],["tjornbro-arena-pool","divingTower",false],["gustavsvik-sommarbadet","divingTower",false],["ursands-poolomrade","divingTower",false],["vita-sandars-poolbad","divingTower",false],["vattenlekpark-grodis","sauna",false],["vattenlekpark-grodis","gym",false]];
for(const [id,key,expected] of cases)test(id+" "+key+" exact waterpark scope",async()=>{
 const r=swedishAmenityReviews.find(row=>row.sectionId===id&&row.key===key),[name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 assert.equal(r.available,expected);
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:key==="cafe"?{accessible:{available:true}}:{cafe:{available:true},accessible:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng"}],visit:{notes:[],links:[]},sources:{}},f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),safe=async(_,fn)=>fn();
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[key].available,expected);assert.equal(s.amenities[key].validTo,"2027-05-31");
 delete s.amenities[key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const independent={available:!expected,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
 const wrong=structuredClone(before);wrong.sections[0].address="Annan anläggning";
 await a.refreshSweden([wrong],new Map(),assert.fail,safe,now,"2027-01-02");assert.ok(!(key in wrong.sections[0].amenities));
});

import {grodisPhotoReviews,grodisPhotoArticle,grodisPhotoIndependent,grodisAerial,verifyGrodisPhotoPages,readGrodisPhoto} from "../scripts/swedish-amenity-photo.mjs";
const grodisOwnerHtml=`<html><head><title>Vattenlekpark Grodis i Vimmerby | Lek &amp; bad för hela familjen | Björkbacken</title><link rel="canonical" href="${grodisPhotoArticle}"></head><body><main><p>${grodisPhotoReviews[0].proof}</p><img src="${grodisAerial}" alt="Drönarbild av poolområdet på Björkbacken"></main></body></html>`;
const grodisIndependentHtml=`<html><head><title>Björkbackens Äventyrsgolf och Vattenlekplats - Vimmerby Turistbyrå</title><link rel="canonical" href="${grodisPhotoIndependent}"></head><body><main><p>fyra mindre tempererade bassänger.</p></main></body></html>`;
test("Grodis photo requires precise named current venue and visible linked aerial",async()=>{
 assert.ok(verifyGrodisPhotoPages(grodisOwnerHtml,grodisIndependentHtml).includes(grodisPhotoReviews[0].proof));
 assert.throws(()=>verifyGrodisPhotoPages(grodisOwnerHtml.replace("<img","<img hidden"),grodisIndependentHtml),/binding/);
 assert.throws(()=>verifyGrodisPhotoPages(grodisOwnerHtml.replace("Drönarbild av poolområdet på Björkbacken","Annat bad"),grodisIndependentHtml),/binding/);
 assert.throws(()=>verifyGrodisPhotoPages(grodisOwnerHtml,grodisIndependentHtml.replace("fyra mindre","två mindre")),/identity/);
 const fetchPage=async u=>u===grodisPhotoArticle?grodisOwnerHtml:grodisIndependentHtml;
 const changed=async()=>{const r=new Response(new Uint8Array(164214),{status:200,headers:{"content-type":"image/webp","content-length":"164214"}});Object.defineProperty(r,"url",{value:grodisAerial});return r;};
 await assert.rejects(readGrodisPhoto(grodisPhotoArticle,fetchPage,changed),/photograph changed/);
 await assert.rejects(readGrodisPhoto("https://example.test",fetchPage,changed),/Wrong Grodis/);
});
for(const r of grodisPhotoReviews)test("Grodis photo " + r.key + " remains exact scope",async()=>{
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id:r.sectionId,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[{name:"Lekbassäng"}],visit:{notes:[],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],()=>{throw Error("no fetch")}, "swedishAmenities"),safe=async()=>undefined;
 await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");
 assert.equal(s.amenities[r.key].available,r.available);delete s.amenities[r.key];assert.deepEqual(f,before);
 await a.refreshSweden([f],new Map(),assert.fail,safe,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
 const conflicting={available:!r.available,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[r.key]=conflicting;await a.refreshSweden([f],new Map(),assert.fail,safe,now,"2027-01-02");assert.deepEqual(s.amenities[r.key],conflicting);
 const wrong=structuredClone(before);wrong.sections[0].address="Annan anläggning";
 await a.refreshSweden([wrong],new Map(),assert.fail,safe,now,"2027-01-02");assert.ok(!(r.key in wrong.sections[0].amenities));
});
