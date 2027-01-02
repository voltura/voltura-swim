import test from "node:test";
import assert from "node:assert/strict";
import {refreshSundsta159,verifySundsta159,sundsta159 as r} from "../scripts/swedish-sundsta-activity159.mjs";
import {swedishAmenityReviews} from "../scripts/swedish-amenity-reviews.mjs";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {swedishAmenityArticle} from "../scripts/swedish-amenity-article.mjs";
const now="2027-01-02T14:00:00Z",later="2027-01-04T14:00:00Z";
const f=()=>({id:r.id,name:r.name,operator:r.operator,municipalityCode:r.municipalityCode,sections:[{id:r.id,name:r.name,address:r.address,website:r.website,environment:"indoor",amenities:{},hours:[],pools:["Stora bassängen","Motionsbassängen","Upplevelsebad","Barnlandet","Varmpool"].map(name=>({name,kind:"leisure"})),sources:{},visit:{notes:[],links:[]}}]});
const fingerprint=(_,u)=>u===r.url?{digest:r.digest,headings:["Motionssim"],text:"Vi har tre bassänger för simning. Aktivitetsbassängen håller behagliga 32-33 grader och djupet varierar mellan 90 cm-120 cm"}:{digest:r.corroborationDigest,headings:["Aktivitetsbassängen"],text:"är placerad mitt emellan Stora bassängen och Motionsbassängen."};
test("exact public activity basin is distinct from Barnlandet and existing pools remain",async()=>{
 const x=f(),s=x.sections[0],old=structuredClone(x);assert.ok(verifySundsta159("","",fingerprint));
 await refreshSundsta159([x],new Map(),assert.fail,async()=>undefined,now,"2027-01-02",fingerprint);
 const addition=s.pools.pop();assert.deepEqual(addition,{name:"Aktivitetsbassängen",kind:"teaching",depth:[0.9,1.2],temperature:[32,33],temperatureSource:{url:r.url,checkedAt:r.checkedAt}});assert.deepEqual(x,old);s.pools.push(addition);
 await refreshSundsta159([x],new Map(),async()=>"",async(_,fn)=>fn(),later,"2027-01-04",fingerprint);assert.equal(s.pools.at(-1).temperatureSource.checkedAt,later);
 const independent=structuredClone(x);independent.sections[0].pools.at(-1).length=12;await refreshSundsta159([independent],new Map(),assert.fail,assert.fail,later,"2027-01-04",fingerprint);assert.equal(independent.sections[0].pools.at(-1).length,12);
 await refreshSundsta159([x],new Map(),assert.fail,assert.fail,"2027-07-01T10:00:00Z","2027-07-01",fingerprint);assert.deepEqual(x,old);
});
test("named course establishes babysim without touching pool geometry",async()=>{
 const row=swedishAmenityReviews.find(x=>x.sectionId===r.id&&x.key==="babysim");const x=f(),old=structuredClone(x);
 await reviewedFilterArticles([row],swedishAmenityArticle,"swedishAmenities").refreshSweden([x],new Map(),assert.fail,async(_,fn)=>fn(),now,"2027-01-02");
 assert.equal(x.sections[0].amenities.babysim.available,true);delete x.sections[0].amenities.babysim;assert.deepEqual(x,old);
});
