import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {lysengTowerOwner,lysengTowerPublisher,lysengTower,inspectLysengTowerPages,readLysengTower} from "../scripts/danish-lyseng-tower-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-lyseng-svoemmebad");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.lysengTower);
const at="2027-01-01T16:44:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections.find(s=>s.id==="dk-lyseng-svoemmebad");for(const {field} of [lysengTower])s.amenities[field]={available:null,source:lysengTower.unknownPrior};return {f,s};}
function html(r){
 const a=`<html><head><title>Lyseng Svømmebad</title><link rel="canonical" href="${lysengTowerOwner.slice(0,-1)}"></head><body><main><h1>Lyseng Svømmebad</h1><div class="image"><img class="lazyload" data-src="/media/gv4cp32l/lyseng-svoemmebad-springbassin.jpg?width=800&height=250&format=jpg&quality=100&bgcolor=fff&v=1d85fba63d4b5f0"></div></main></body></html>`;
 const b=`<html><head><title>Lyseng Svømmebad | VisitAarhus</title><link rel="canonical" href="${lysengTowerPublisher}"></head><body><main><h1>Lyseng Svømmebad</h1><p>Aarhus Kommunes Idtrætscentre. rundt springbassin. Lysengvej 4 8270 Højbjerg</p><div class="relative labelled"><div class="hero-gradient--bottom"><img src="${r.url}" alt="Lyseng svømmebad har aktiviteter for hele familien i Aarhus"></div></div></main></body></html>`;
 return [a,b];
}
test("Lyseng exact articles require visible owner crop and attributed uncropped photo",async()=>{
 const r=lysengTower,[owner,publisher]=html(r);
 const verify=(a,b)=>inspectLysengTowerPages(a,b,r.url);
 for(const digest of verify(owner,publisher))assert.match(digest,/^[a-f0-9]{64}$/u);
 for(const changed of [owner.replace("Lyseng Svømmebad</h1>","Give Friluftsbad</h1>"),owner.replace('<img','<img hidden'),owner.replace('<img','<img style="display:none"'),owner.replace("gv4cp32l","wrong"),owner.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(changed,publisher));
 for(const changed of [publisher.replace("Aarhus Kommunes Idtrætscentre","Unknown publisher"),publisher.replace('<img','<img hidden'),publisher.replace('<img','<img style="display:none"'),publisher.replace("161555_Lyseng","161556_Lyseng"),publisher.replace("Lysengvej 4 8270 Højbjerg","Different pool"),publisher.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(owner,changed));
 let calls=0;
 await assert.rejects(readLysengTower(r.url,async(url)=>{calls++;return new Response(url===lysengTowerOwner?owner:publisher,{status:200})}),/Changed Lyseng tower articles/u);
 assert.equal(calls,2);
 await assert.rejects(readLysengTower(lysengTowerOwner,()=>assert.fail("Wrong source must not fetch")));
});
test("Lyseng exact fixed tower is finite physical proof only",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections.find(s=>s.id==="dk-lyseng-svoemmebad")};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readLysengTower);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  const wrongPrior=structuredClone(s);
  wrongPrior.amenities[key].source.checkedAt="2026-12-30T08:40:11.287Z";
  assert.equal(recordNordicVisitorFacts(wrongPrior,r,source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections.find(s=>s.id==="dk-lyseng-svoemmebad").amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of [lysengTower]){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different pool";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.lysengTower)));
});
