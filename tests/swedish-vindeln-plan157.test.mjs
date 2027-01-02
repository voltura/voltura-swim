import test from "node:test";
import assert from "node:assert/strict";
import {reviewedFilterArticles} from "../scripts/reviewed-filter-articles.mjs";
import {vindelnArticle157,vindelnImages157,vindelnPlanReviews157,verifyVindelnPages157,verifiedVindelnImage157,readVindelnPlan157} from "../scripts/swedish-vindeln-plan157.mjs";
const [plan,wide,current]=vindelnImages157;
const img=p=>'<img alt="'+p.alt+'" src="'+p.src+'">';
const owner='<html><head><title>Simhall | Vindelns kommun</title><link rel="canonical" href="'+vindelnArticle157+'"></head><body><main><div class="pagecontent"><div class="sv-image-portlet">'+img(current)+'</div><h1>Vindelns simhall</h1><p>Vindelns simhall ligger centralt i Vindeln, i anslutning till Renforsskolan. Adress: Storvägen 40 922 32 Vindeln</p><p>Nu finns möjligheten att hyra hela simhallen för eget bruk.</p></div></main></body></html>';
const architect='<html><head><title>Simhall, Vindeln – Albin Arkitektur</title></head><body class="projekt"><div class="sidebar"><div class="bilder"><picture class="bild-vy">'+img(plan)+'</picture></div></div><div class="innehall"><div class="brödtext"><picture class="bild-brodtext">'+img(wide)+'</picture><h1>Simhall, Vindeln</h1><p>Nytt tätskikt lades, installationerna byttes.</p><p>'+vindelnPlanReviews157[0].proof+'</p></div></div></body></html>';
test("Vindeln completed plan and two wide same-hall photographs are identity bound",()=>{
 assert.ok(verifyVindelnPages157(owner,architect).includes(vindelnPlanReviews157[0].proof));
 for(const bad of [
 owner.replace(current.src,current.src+"?new=1"),
 owner.replace(img(current),img(current)+img(current)),
 owner.replace('<img alt=','<img hidden alt='),
 owner.replace('pagecontent','unrelated'),
 owner.replace('Storvägen 40','Other 1'),
 owner.replace('<head>','<head><base href="https://invalid.test/">'),
 ])assert.throws(()=>verifyVindelnPages157(bad,architect));
 for(const bad of [
 architect.replace(plan.src,plan.src+"?new=1"),
 architect.replace("bild-vy","unrelated"),
 architect.replace("Status Genomfört","Status Planerat"),
 architect.replace("Vindelnbostäder","Other"),
 architect.replace('<div class="sidebar"','<div style="display:none" class="sidebar"'),
 architect.replace("Nytt tätskikt lades, installationerna byttes.","Other")
 ])assert.throws(()=>verifyVindelnPages157(owner,bad));
 for(const i of [0,1,2,-1])assert.throws(()=>verifiedVindelnImage157(new Uint8Array([137,80,78,71]),i));
});
test("Vindeln exact reviewed absence is scoped and expires without overwriting separate evidence",async()=>{
 const rows=vindelnPlanReviews157,[name,operator,municipalityCode,sName,address,environment,reservationOnly]=rows[0].destination;
 const now="2027-01-02T13:30:00Z";
 const s={id:rows[0].sectionId,name:sName,address,environment,reservationOnly,website:rows[0].website,amenities:{},hours:[],pools:[{name:"Pool"}],visit:{notes:[],links:[]},sources:{}};
 const sibling={...structuredClone(s),id:"another-pool"};
 const f={id:rows[0].facilityId,name,operator,municipalityCode,sections:[s,sibling]},prior=structuredClone(f);
 const a=reviewedFilterArticles(rows,x=>x,"swedishAmenities");
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");
 for(const r of rows)assert.equal(s.amenities[r.key].available,false);
 delete s.amenities.hotTub;delete s.amenities.divingTower;assert.deepEqual(f,prior);
 const independent={available:true,source:{url:"https://example.test/other",checkedAt:now}};
 s.amenities.hotTub=independent;
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,now,"2027-01-02");assert.deepEqual(s.amenities.hotTub,independent);
 assert.equal(s.amenities.divingTower.available,false);
 await a.refreshSweden([f],new Map(),assert.fail,async()=>undefined,"2027-05-01T13:30:00Z","2027-05-01");assert.deepEqual(s.amenities.hotTub,independent);assert.deepEqual(s.amenities.divingTower,{available:null});
});
test("Wrong or unavailable image never advances the photo check",async()=>{
 await assert.rejects(readVindelnPlan157(vindelnArticle157,async u=>u===vindelnArticle157?owner:architect,async()=>new Response(new Uint8Array([1,2]),{status:404})));
});
