import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-muritunet-svommebasseng",at="2027-01-01T05:47:00Z";
const pairs=[["gym","https://muritunet.no/fritidstilbodet","Fjordtrim"],["cafe","https://www.muritunet.no/lupinen-kafe","Lupinen kafe"]];
for(const [field,url,changed] of pairs){
 const rule=nordicVisitorReviews.get(id).find(r=>r.url===url&&r.amenities?.[field]),source={url,checkedAt:rule.checkedAt};
 test("Muritunet "+field+" scopes independent property amenities without guaranteeing simultaneous access",()=>{
  const c=structuredClone(catalogue),s=c.facilities.find(f=>f.id===id).sections[0];s.amenities[field]={available:null};
  assert.ok(recordNordicVisitorFacts(s,rule,source));assert.equal(s.amenities[field].available,true);
  assert.match(rule.amenityGuidance[field],field==="gym"?/separat betaling/:/julestenging til og med 6\. januar 2027/);
  validateMarketCatalogue("no",c,true);
  s.amenities[field]={available:false,source:{url:"https://other.invalid",checkedAt:at}};
  assert.equal(recordNordicVisitorFacts(s,rule,source),false);
 });
 if(process.env.VOLTURA_LIVE_NORWAY)test("Muritunet "+field+" direct recurring operator and independent exact-site corroboration",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0];
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  const a=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(a.status,200);assert.equal(a.url,url);const body=await a.text();
  s.amenities[field]={available:null};applyNordicReviewedArticle(page,s,body,at);assert.equal(s.amenities[field].available,true);
  s.amenities[field]={available:null};assert.throws(()=>applyNordicReviewedArticle(page,s,body.replaceAll(changed,"different facility"),at));
  const other="https://www.jemtegaard.no/valldal/";
  const b=await fetch(other,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(b.status,200);assert.equal(b.url,other);
  const t=reviewedArticleFingerprint(await b.text(),other).text;
  assert.match(t,field==="gym"?/Fjordtrim og Muritunet På Fjordtrim finn du eit topp moderne treningsrom og spinningsal\. Åpent for drop-in og medlemskap/:/Lupinen Kafe har ein tradisjonell og variert buffetmeny og ligg på Muri i tilknytning til Muritunet/);
 });
}
