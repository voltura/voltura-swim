import test from "node:test"; import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
const now="2027-01-02T12:30:00Z";
const exact=[["grinda-kallvikens-bastu","gym",false],["grinda-kallvikens-bastu","hotTub",false],["grinda-kallvikens-bastu","cafe",false],["grasgards-bastu","gym",false],["grasgards-bastu","hotTub",false],["grasgards-bastu","cafe",false],["grasgards-bastu","relaxArea",true],["namdo-langvik-bastu","gym",false],["namdo-langvik-bastu","hotTub",false],["namdo-langvik-bastu","cafe",false],["namdo-langvik-bastu","divingTower",false],["landsort-norrhamn-bastu","gym",false],["landsort-norrhamn-bastu","cafe",false],["landsort-norrhamn-bastu","relaxArea",true],["orno-batvarvs-bastu","gym",false],["orno-batvarvs-bastu","hotTub",false],["orno-batvarvs-bastu","divingTower",false],["skjulstabastun","gym",false],["skjulstabastun","cafe",true],["skjulstabastun","relaxArea",true],["grinda-sea-lodge-bastu","hotTub",false],["skutbergets-motionscentral-bastu","divingTower",false],["lysekils-kallbadhus","hotTub",false],["lysekils-kallbadhus","divingTower",false],["bastad-kallbadhuset","divingTower",false],["sibbarps-kallbadhus","relaxArea",true]];
for(const [id,key,expected] of exact)test(id+" exact named sauna "+key,async()=>{
const r=swedishAmenityReviews.find(x=>x.sectionId===id&&x.key===key);assert.equal(r.available,expected);
const [name,operator,municipalityCode,sName,address,environment,reservationOnly]=r.destination;
const s={id,name:sName,address,environment,reservationOnly,website:r.website,amenities:{sauna:{available:true}},hours:[],pools:[],visit:{notes:[],links:[]},sources:{}};
const f={id:r.facilityId,name,operator,municipalityCode,sections:[s]},before=structuredClone(f);
const a=reviewedFilterArticles([r],swedishAmenityArticle,"swedishAmenities"),skip=async()=>undefined;
await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(s.amenities[key].available,expected);delete s.amenities[key];assert.deepEqual(f,before);
const wrong={...structuredClone(s),address:"different sauna"},other={...f,sections:[wrong]};
await a.refreshSweden([other],new Map(),assert.fail,skip,now,"2027-01-02");assert.equal(wrong.amenities[key],undefined);
await a.refreshSweden([f],new Map(),assert.fail,skip,"2027-06-01T04:30:00Z","2027-06-01");assert.deepEqual(f,before);
s.amenities[key]={available:!expected,source:{url:"https://example.test/independent",checkedAt:now}};const preserved=structuredClone(s.amenities[key]);await a.refreshSweden([f],new Map(),assert.fail,skip,now,"2027-01-02");assert.deepEqual(s.amenities[key],preserved);
});
