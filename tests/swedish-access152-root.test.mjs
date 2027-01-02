import test from "node:test"; import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T13:00:00Z";
const exact=[["korsavads-simhall","accessible",true],["korsavads-simhall","hotTub",false],["korsavads-simhall","divingTower",false],["boxholms-simhall","accessible",true],["borgholms-badhus","accessible",true],["bjuvs-friluftsbad","hotTub",false],["soderkopings-friluftsbad","gym",false],["soderkopings-friluftsbad","divingTower",false],["soderkopings-friluftsbad","relaxArea",true],["vinslovs-friluftsbad","gym",false],["vinslovs-friluftsbad","divingTower",false],["vinslovs-friluftsbad","relaxArea",true],["kvidinge-friluftsbad","relaxArea",true],["norrstrandspoolen","relaxArea",true],["skurups-friluftsbad","hotTub",false],["skurups-friluftsbad","divingTower",false],["ljungbyheds-friluftsbad","divingTower",false],["ljungbyheds-friluftsbad","relaxArea",true],["brahogsbadet-friluftsbad","relaxArea",true],["aronsbadet","hotTub",false],["aronsbadet","divingTower",false],["aronsbadet","relaxArea",true],["ranepoolen","hotTub",false],["ranepoolen","divingTower",false],["ranepoolen","relaxArea",true],["furulundsbadet","hotTub",false],["furulundsbadet","divingTower",false],["furulundsbadet","relaxArea",true],["furulundsbadet","gym",false],["anderslovs-friluftsbad","hotTub",false],["anderslovs-friluftsbad","divingTower",false],["anderslovs-friluftsbad","relaxArea",true],["anderslovs-friluftsbad","gym",false]];
for(const [id,key,expected] of exact)test(id+" exact named access or physical scope "+key,async()=>{
const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key===key);assert.equal(r.available,expected);
const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true}},hours:[],pools:[],visit:{notes:[],links:[]},sources:{}};
const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),skip=async()=>undefined;
await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(s.amenities[key].available,expected);delete s.amenities[key];assert.deepEqual(f,before);
const wrong={...structuredClone(s),address:"different venue"},other={...f,sections:[wrong]};
await a.refreshSweden([other],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(wrong.amenities[key],undefined);
await a.refreshSweden([f],new Map(),assert.fail,skip,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
s.amenities[key]={available:!expected,source:{url:"https://example.test/independent",checkedAt:now}};const preserved=structuredClone(s.amenities[key]);await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.deepEqual(s.amenities[key],preserved);
});
