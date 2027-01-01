import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-holmen-svommehall",at="2027-01-01T11:48:00Z",rule=norwegianVisitorReviews.find(r=>r.sectionId===id && r.amenities?.relaxArea);
const source={url:rule.url,checkedAt:rule.checkedAt};
function verify(c){
 const f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(route);
 assert.ok(recordNordicVisitorFacts(s,rule,source));
 before.amenities.relaxArea={available:true,source,guidance:rule.amenityGuidance.relaxArea};
 assert.deepEqual(s,before);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<main>Holmen</main>",at));
 validateMarketCatalogue("no",c,true);
 const other=structuredClone(f);other.sections[0].address="Other sea bath";
 assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.rules.includes(rule)));
 const prior={available:false,source:{url:s.website,checkedAt:"2027-01-01T11:40:00Z"}};
 s.amenities.relaxArea=structuredClone(prior);
 assert.equal(recordNordicVisitorFacts(s,rule,source),false);assert.deepEqual(s.amenities.relaxArea,prior);
}
test("Holmen documented designated outdoor roof recreation leaves independent pool/access/admission facts untouched",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Holmen outdoor rest area only",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact completed public Holmen outdoor rest structure source",async()=>{
 const response=await fetch(rule.url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);
 const p=reviewedArticleFingerprint(await response.text(),rule.url);assert.equal(p.digest,rule.digest);
 assert.ok(p.text.includes(rule.amenities.relaxArea));assert.match(p.text,/FutureBuilt forbildeprosjekt/u);
 const owner=await fetch("https://www.futurebuilt.no/nyheter/holmen-svoemmehall-aapnet-for-publikum",{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(owner.status,200);
 const o=reviewedArticleFingerprint(await owner.text(),"https://www.futurebuilt.no/nyheter/holmen-svoemmehall-aapnet-for-publikum");assert.match(o.text,/gress på taket slik at man kan ta det i bruk som rekreasjonsområde/u);
});
