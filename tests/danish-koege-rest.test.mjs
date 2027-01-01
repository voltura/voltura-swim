import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {koegeRestOwner,koegeRest,inspectKoegeRestPages,readKoegeRest} from "../scripts/danish-koege-rest-source.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-koege-svoemmeland");
const rules=nordicVisitorReviews.get(retained.id).filter(r=>r.koegeRest);
const at="2027-01-01T16:44:00Z",after="2027-07-01T12:00:00Z";
function candidate(){const f=structuredClone(retained),s=f.sections.find(s=>s.id==="dk-koege-svoemmeland");for(const {field} of [koegeRest])s.amenities[field]={available:null};return {f,s};}
function html(r){
 const a=`<html><head><title>Morskabsbassin</title><link rel="canonical" href="${koegeRestOwner}"></head><body><main><p>vores 30 grader varme legebassin; en vandkanon, en modstrømskanal.</p></main></body></html>`;
 const b=`<html><head><title>Køge Svømmeland|badeland|Køge|sjov|hygge|børn</title><link rel="canonical" href="https://www.visitkoege.dk/koege/planlaeg-din-tur/koege-svoemmeland-gdk619875"></head><body><main><h1>Køge Svømmeland</h1><p>Ølbycenter 104, 4600 Køge</p><div class="swiper-slide"><picture><img src="${r.url}" alt="Køge Svømmeland"></picture><div>Foto: Produktejer</div></div></main></body></html>`;
 return [a,b];
}
test("Køge exact operator and product-attributed official gallery photo",async()=>{
 const r=koegeRest,[owner,publisher]=html(r);
 const verify=(a,b)=>inspectKoegeRestPages(a,b,r.url);
 for(const digest of verify(owner,publisher))assert.match(digest,/^[a-f0-9]{64}$/u);
 for(const changed of [owner.replace("Morskabsbassin</title>","Other pool</title>"),owner.replace("varme legebassin","Legeland"),owner.replace("en modstrømskanal","andet"),owner.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(changed,publisher));
 for(const changed of [publisher.replace("Produktejer","Unknown publisher"),publisher.replace('<img','<img hidden'),publisher.replace('<img','<img style="display:none"'),publisher.replace("199927_Svmmeland---Panorama","wrong"),publisher.replace("Ølbycenter 104, 4600 Køge","Different pool"),publisher.replace("</head>",'<base href="https://other.invalid/"></head>')])
  assert.throws(()=>verify(owner,changed));
 let calls=0;
 await assert.rejects(readKoegeRest(r.url,async(url)=>{calls++;return new Response(url===koegeRestOwner?owner:publisher,{status:200})}),/Changed Koege rest articles/u);
 assert.equal(calls,2);
 await assert.rejects(readKoegeRest(koegeRestOwner,()=>assert.fail("Wrong source must not fetch")));
});
test("Køge exact poolside rest is finite physical proof only",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections.find(s=>s.id==="dk-koege-svoemmeland")};
 for(const r of rules){
  const key=Object.keys(r.amenities)[0],source={url:r.url,checkedAt:r.checkedAt};
  const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
  assert.equal(page.readDocument,readKoegeRest);
  assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("not actual photo"),at));
  assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
  const wrongPrior=structuredClone(s);
  wrongPrior.amenities[key].source={url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"};
  assert.equal(recordNordicVisitorFacts(wrongPrior,r,source),false);
  assert.ok(recordNordicVisitorFacts(s,r,source));
  assert.deepEqual(s.amenities[key],{available:true,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  prior.sections.find(s=>s.id==="dk-koege-svoemmeland").amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,true);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
  assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 }
 assert.deepEqual(f,prior);
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 for(const {field} of [koegeRest]){assert.ok(health.queue.some(q=>q.section===s.id&&q.field===field));s.amenities[field]={available:null};}
 applyNordicVisitorReview("dk",f,s,entry,after);
 for(const r of rules){const key=Object.keys(r.amenities)[0];assert.equal(s.amenities[key].available,null);assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after},true),false);}
 s.address="Different pool";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.some(r=>r.koegeRest)));
});
