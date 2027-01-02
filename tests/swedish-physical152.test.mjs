import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T13:00:00Z";
const exact=[["gaddede-simhall","sauna"],["hammerdals-simhall","sauna"],["hotings-simhall","sauna"],["skonviks-varmbad","hotTub"],["skonviks-varmbad","gym"],["skonviks-varmbad","divingTower"],["skonviks-varmbad","cafe"],["skonviks-varmbad","babysim"],["skonvikshallen","babysim"]];
for(const [id,key] of exact)test(id+" exact named aquatic section "+key,async()=>{
 const r=swedishAmenityReviews.find(r=>r.sectionId===id&&r.key===key);
 const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
 const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{[key==="cafe"?"gym":"cafe"]:{available:true}},hours:[],pools:[{name:"Ordinarie bassäng",length:25}],visit:{notes:["Kontrollera aktuellt utbud."],links:[]},sources:{}};
 const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
 const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),skip=async()=>undefined;
 await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");
 assert.equal(s.amenities[key].available,r.available);assert.equal(s.amenities[key].validTo,r.validTo);
 delete s.amenities[key];assert.deepEqual(f,before);
 for(const [prop,value] of [["id","sibling"],["address","other"],["environment",environment==="outdoor"?"indoor":"outdoor"],["website","https://example.test/other"]]){
  const altered={...structuredClone(s),[prop]:value},other={...f,sections:[altered]};
  await a.refreshSweden([other],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(altered.amenities[key],undefined);
 }
 await a.refreshSweden([f],new Map(),assert.fail,skip,"2027-07-01T04:30:00Z","2027-07-01");assert.deepEqual(f,before);
 const independent={available:!r.available,source:{url:"https://example.test/independent",checkedAt:now}};
 s.amenities[key]=independent;await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.deepEqual(s.amenities[key],independent);
});


test("Säter expands only exact public accordion sections with verified article and direct controls",()=>{
 const url="https://sater.se/gora-uppleva/idrott-motion-bad-och-fritid/sim-och-sporthall-skonvikshallen/skonviks-varmbad/";
 const names=["Vattenträning","Babybad","Badkalas","Trivsel- och säkerhetsreglar","Hyra Skönviks varmbad"];
 const proof="Babybad är vanligt bad för föräldrar med barn upp till två års ålder. En badvärd finns på plats men ingen instruktör.";
 const sections=names.map((n,i)=>`<div class="sater-miaf-accordion__section c-accordion__section"><button class="c-accordion__button" aria-controls="p${i}" aria-expanded="false">${n}</button><div class="c-accordion__content" id="p${i}" aria-hidden="true"><p>${i===1?proof:n}</p></div></div>`).join("");
 const page=`<!DOCTYPE html><html><head><title>Njut av Skönviks varmbad | Säters kommun</title><link rel="canonical" href="${url}"></head><body><main id="main-content"><h1>Skönviks varmbad</h1><div class="modularity-mod-manualinput-102776"><div class="sater-miaf-accordion">${sections}</div><p aria-hidden="true">UNRELATED SECRET PLACEHOLDER</p></div></main></body></html>`;
 const a=swedishAmenityArticle(page,url);assert.ok(a.text.includes(proof));assert.ok(!a.text.includes("UNRELATED SECRET PLACEHOLDER"));assert.notEqual(swedishAmenityArticle(page.replace("ingen instruktör","en instruktör"),url).digest,a.digest);
 for(const html of [page.replace('aria-controls="p1"','aria-controls="p2"'),page.replace('id="p2"','id="p1"'),page.replace('<h1>Skönviks varmbad</h1>','<h1>Other</h1>'),page.replace('>Babybad</button>','>Other</button>'),page.replace('aria-controls="p1"','hidden aria-controls="p1"')])assert.throws(()=>swedishAmenityArticle(html,url),/Unverified Skönviks/);
});
