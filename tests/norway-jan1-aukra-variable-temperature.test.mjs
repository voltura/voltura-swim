import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const id="no-djupet-aukra-kulturhus",f=()=>structuredClone(catalogue.facilities.find(i=>i.id===id)),at="2027-01-01T05:47:00Z";
const rule=nordicPoolReviews.get(id).find(r=>r.pools.some(p=>p.temperatureRangeApproximate?.[1]===34));
const source={url:rule.url,checkedAt:rule.checkedAt},prior={url:rule.url,checkedAt:"2026-12-31T13:05:35.904Z"};
const municipality="https://www.aukra.kommune.no/tenester/kultur-fritid-og-frivilligheit/fritid/svommebasseng/";
const setup=()=>{const owner=f(),s=owner.sections[0];s.pools=[{name:"25 m basseng",length:25,kind:"lap",width:12}];s.sources.poolMeasurements=structuredClone(prior);
  s.visit.notes=["Bassenget kan vere delt under familiebading og mosjon. Kommunen har eigne tider for organisert trening.",
    "Kommunen oppgir 29,5–30 °C onsdag–fredag, 32 °C laurdag og 33 °C søndag. Kulturhuset oppgir 29,5–30 °C tysdag–fredag og 32 °C laurdag–søndag, med 33 °C ved babysvømming. Begge oppgir 34 °C ved revmatikarsvømming. Stadfest temperaturen med badeverten ved behov."];
  return {owner,s};};
test("Aukra's programme-variable range adds no day-specific temperature or geometry restamp",()=>{
 const {s}=setup(),old=structuredClone(s);
 assert.equal(recordNordicPoolReview(s,rule,source),true);
 assert.deepEqual(s.pools,[{...old.pools[0],temperatureRangeApproximate:[29.5,34],temperatureSource:source}]);
 assert.deepEqual(s.sources.poolMeasurements,prior);
 assert.deepEqual(s.visit,old.visit);
 assert.equal(recordNordicPoolReview(s,rule,source),false);
 const independent=setup().s;independent.pools[0].temperature=[30,30];independent.pools[0].temperatureSource={url:"https://example.invalid",checkedAt:at};
 const retained=structuredClone(independent);assert.equal(recordNordicPoolReview(independent,rule,source),false);
 assert.deepEqual(independent,retained);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Both exact current authorities independently confirm the 29.5–34°C envelope",async()=>{
 const {owner,s}=setup();
 const a=await fetch(rule.url,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(a.url,rule.url);assert.equal(a.status,200);
 const b=await fetch(municipality,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(b.url,municipality);assert.equal(b.status,200);
 const h=await a.text(),operator=reviewedArticleFingerprint(h,rule.url),municipal=reviewedArticleFingerprint(await b.text(),municipality);
 assert.equal(operator.digest,rule.digest);assert.ok(operator.text.includes(rule.pools[0].proof));
 assert.ok(municipal.text.includes("Temperatur i vatnet Revmatikarsvømming måndag og tysdag: 34 grader Onsdag til fredag: 29,5-30 grader Laurdag: 32 grader Søndag: 33 grader"));
 const page=nordicReviewedArticles("no",owner,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
 applyNordicReviewedArticle(page,s,h,at);assert.deepEqual(s.pools[0].temperatureRangeApproximate,[29.5,34]);
 s.pools[0].temperatureRangeApproximate=undefined;delete s.pools[0].temperatureSource;
 assert.throws(()=>applyNordicReviewedArticle(page,s,h.replace("34 grader","35 grader"),at));
});
