import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianJan1AlternateVisitorReviews } from "../scripts/norwegian-jan1-alternate-visitor-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-borkenes-svommehall",at="2027-01-01T11:05:00Z",rule=norwegianJan1AlternateVisitorReviews.find(r=>r.sectionId===id);
const source={url:rule.url,checkedAt:rule.checkedAt};
function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(route);
 assert.ok(recordNordicVisitorFacts(s,rule,source));
 before.amenities.classes={available:true,source,guidance:rule.amenityGuidance.classes};assert.deepEqual(s,before);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<main>swim groups</main>",at));
 validateMarketCatalogue("no",c,true);
}
test("Exact current club profile supplies scoped swim classes only",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Borkenes closure preserves public price, hours and other facts",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact public club profile retains current date, classes and venue identity",async()=>{
 const response=await fetch(rule.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
 const p=reviewedArticleFingerprint(await response.text(),rule.url);assert.equal(p.digest,rule.digest);
 for(const proof of [rule.amenities.classes,"28.09.2026","Kvæfjordhallen, Husbyvegen 3, 9475 Borkenes","Trimgruppe for voksne"])assert.ok(p.text.includes(proof));
});

const ueneshallen=norwegianJan1AlternateVisitorReviews.find(r=>r.sectionId==="no-ueneshallen");
function verifyUenes(c){
 const f=c.facilities.find(f=>f.id===ueneshallen.sectionId),s=f.sections[0],before=structuredClone(s),source={url:ueneshallen.url,checkedAt:ueneshallen.checkedAt};
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(ueneshallen));assert.ok(route);
 assert.ok(recordNordicVisitorFacts(s,ueneshallen,source));
 before.amenities.classes={available:true,source,guidance:ueneshallen.amenityGuidance.classes};assert.deepEqual(s,before);
 assert.match(s.amenities.classes.guidance,/yngste foregår på Sunde skole/);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<main>Sunde school classes</main>",at));validateMarketCatalogue("no",c,true);
}
test("Ueneshallen organized club training keeps youngest courses separate at Sunde",()=>verifyUenes(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Ueneshallen preserves all other fields",()=>verifyUenes(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact public Ueneshallen club profile distinguishes current course venues",async()=>{
 const response=await fetch(ueneshallen.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
 const p=reviewedArticleFingerprint(await response.text(),ueneshallen.url);assert.equal(p.digest,ueneshallen.digest);
 for(const proof of [ueneshallen.amenities.classes,"23.02.2026","trening for svømmere fra seks år og oppover"])assert.ok(p.text.includes(proof));
});
