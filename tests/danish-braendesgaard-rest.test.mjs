import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {braendesgaardRestArticle,braendesgaardRest,inspectBraendesgaardRest,readBraendesgaardRest} from "../scripts/danish-braendesgaard-rest-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-braendesgaardshaven");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.braendesgaardRest);
const at="2027-01-01T17:14:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections.find(s=>s.id==="dk-braendesgaardshaven");for(const {field} of [braendesgaardRest])s.amenities[field]={available:null};return {f,s};}
function html(r){
 return `<html><head><title>Vandland – Brændesgårdshaven</title><link rel="canonical" href="${braendesgaardRestArticle}"></head><body><main><h1>Vandland</h1><p>nyde en forfriskning på den store terrasse</p><div class="bh-card"><div class="bh-card__media"><img src="${r.url.slice("https:".length)}" alt="Terrassen &amp; kiosken"></div><p>Sol, skygge, is og lette retter – mens børnene plasker.</p></div></main></body></html>`;
}
test("Brændesgårdshaven exact current terrace photo and venue binding",async()=>{
 const r=braendesgaardRest,article=html(r);
 const verify=a=>inspectBraendesgaardRest(a,r.url);
 assert.match(verify(article),/^[a-f0-9]{64}$/u);
 for(const changed of [article.replace("Vandland</h1>","Other venue</h1>"),article.replace("store terrasse","kiosk"),
  article.replace("Terrassen &amp; kiosken","Other photo"),article.replace("w-terrasse.webp","other.webp"),article.replace("Sol, skygge","Different facility"),
  article.replace('<img','<img hidden'),article.replace('<img','<img style="display:none"'),article.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(changed));
 let calls=0;
 await assert.rejects(readBraendesgaardRest(r.url,async()=>{calls++;return new Response(article,{status:200})}),/Changed Braendesgaard pool article/u);
 assert.equal(calls,1);
 await assert.rejects(readBraendesgaardRest(braendesgaardRestArticle,()=>assert.fail("Wrong source must not fetch")));
});
test("Brændesgårdshaven exact poolside rest is finite physical proof only",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections.find(s=>s.id==="dk-braendesgaardshaven")};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readBraendesgaardRest);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  const wrongPrior=structuredClone(s);
  wrongPrior.amenities[key].source={url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"};
  assert.equal(recordNordicVisitorFacts(wrongPrior,r,source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections.find(s=>s.id==="dk-braendesgaardshaven").amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of [braendesgaardRest]){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different pool";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.braendesgaardRest)));
});
