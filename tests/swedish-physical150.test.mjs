import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T12:30:00Z";
const exact=[["midgardsbadet-outdoor","gym"],["storsjobadet-sommarbad","hotTub"],["storsjobadet-sommarbad","gym"],["storsjobadet-sommarbad","sauna"],["the-lamp-spa","divingTower"],["trosa-stadshotell-spa","divingTower"],["trosa-stadshotell-spa","hotTub"],["sense-spa-lulea","divingTower"],["sense-spa-lulea","hotTub"],["kalk-spa-face-fairy","divingTower"],["kalk-spa-face-fairy","hotTub"],["vattenhuset-hammarby-sjostad","hotTub"],["vattenhuset-hammarby-sjostad","divingTower"],["vattenhuset-hammarby-sjostad","gym"],["vattenhuset-vasastan","hotTub"],["vattenhuset-vasastan","divingTower"],["vattenhuset-vasastan","gym"],["vattenhuset-vasastan","cafe"],["vattenhuset-bergshamra","hotTub"],["vattenhuset-bergshamra","divingTower"],["vattenhuset-bergshamra","gym"],["vattenhuset-bergshamra","cafe"],["vattenhuset-alvsjo","hotTub"],["vattenhuset-alvsjo","divingTower"],["vattenhuset-alvsjo","gym"],["vattenhuset-ostermalm","hotTub"],["vattenhuset-ostermalm","divingTower"],["vattenhuset-ostermalm","cafe"],["aquasund-malmo","divingTower"],["aquasund-malmo","hotTub"],["trampoolin-kungsholmstorg","hotTub"],["trampoolin-kungsholmstorg","divingTower"],["trampoolin-kungsholmstorg","gym"],["trampoolin-rosenlundsbadet","divingTower"],["trampoolin-rosenlundsbadet","hotTub"],["hagabadet-drottningtorget","divingTower"],["hagabadet-drottningtorget","hotTub"],["hagabadet-alvstranden","divingTower"],["bjorndammens-simhall","divingTower"],["bjorndammens-simhall","gym"],["bollstahallen-simhall","hotTub"],["dorotea-simhall","hotTub"]];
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
