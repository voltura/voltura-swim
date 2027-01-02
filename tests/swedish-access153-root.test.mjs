import test from "node:test"; import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T13:00:00Z";
const exact=[["flobybadet","hotTub",false],["flobybadet","relaxArea",true],["stenstorpsbadet","hotTub",false],["stenstorpsbadet","relaxArea",true],["frenningebadet","hotTub",false],["frenningebadet","relaxArea",true],["ostra-farsbadet","hotTub",false],["ostra-farsbadet","relaxArea",true],["orebadet","hotTub",false],["orebadet","relaxArea",true],["hammenhogsbadet","hotTub",false],["hammenhogsbadet","relaxArea",true],["tobisviksbadet","relaxArea",true],["sankt-olofsbadet","relaxArea",true],["eljarodsbadet","hotTub",false],["smedstorpsbadet","relaxArea",true],["spjutstorpsbadet","relaxArea",true],["simstadion-brottet","divingTower",false],["simstadion-brottet","relaxArea",true],["simstadion-brottet","gym",false],["odenbadet-utebad","hotTub",false],["brunstorpsbadet","sauna",true],["brunstorpsbadet","accessible",true],["brunstorpsbadet","relaxArea",true],["horsjobadet","hotTub",false],["horsjobadet","divingTower",false],["horsjobadet","relaxArea",true],["nybrostrandsbadet","hotTub",false],["nybrostrandsbadet","divingTower",false],["nybrostrandsbadet","relaxArea",true],["nybrostrandsbadet","gym",false],["attarpsbadet","hotTub",false],["attarpsbadet","relaxArea",true],["kumlabybadet","accessible",true],["kumlabybadet","relaxArea",true],["kumlabybadet","gym",true],["marieholmsbadet","hotTub",false],["karlsrobadet-utomhusbad","divingTower",false],["trollabadet","relaxArea",true],["vislandabadet","gym",true],["vislandabadet","relaxArea",true],["valbobadet-utomhus","relaxArea",true],["obbolabadet","relaxArea",true]];
for(const [id,key,expected] of exact)test(id+" exact named access or physical scope "+key,async()=>{
const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key===key);assert.equal(r.available,expected);
const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{cafe:{available:true}},hours:[],pools:[],visit:{notes:[],links:[]},sources:{}};
const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),skip=async()=>undefined;
await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(s.amenities[key].available,expected);delete s.amenities[key];assert.deepEqual(f,before);
const wrong={...structuredClone(s),address:"different venue"},other={...f,sections:[wrong]};
await a.refreshSweden([other],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(wrong.amenities[key],undefined);
await a.refreshSweden([f],new Map(),assert.fail,skip,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
s.amenities[key]={available:!expected,source:{url:"https://example.test/independent",checkedAt:now}};const preserved=structuredClone(s.amenities[key]);await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.deepEqual(s.amenities[key],preserved);
});
