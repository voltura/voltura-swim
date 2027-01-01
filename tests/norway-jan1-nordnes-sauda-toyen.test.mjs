import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { norwegianPoolReviews } from "../scripts/norwegian-pool-reviews.mjs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const at="2027-01-01T12:18:00Z";
const nordnes=norwegianPoolReviews.find(r=>r.sectionId==="no-nordnes-sjobad"&&r.pools?.[0]?.temperatureApproximate===30);
const cases=[["no-saudahallen","hotTub"],["no-toyenbadet","relaxArea"]].map(([id,key])=>[norwegianVisitorReviews.find(r=>r.sectionId===id&&r.amenities?.[key]),key]);
const src=r=>({url:r.url,checkedAt:r.checkedAt});
function verify(c){
 const f=c.facilities.find(f=>f.id===nordnes.sectionId),s=f.sections[0],before=structuredClone(s);
 const route=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(nordnes));assert.ok(route);
 assert.ok(recordNordicPoolReview(s,nordnes,src(nordnes)));
 before.pools[0].temperatureApproximate=30;before.pools[0].temperatureSource=src(nordnes);
 assert.deepEqual(s,before);
 assert.throws(()=>applyNordicReviewedArticle(route,s,"<main>Changed</main>",at));
 s.pools[0].temperatureApproximate=29;s.pools[0].temperatureSource={url:s.website,checkedAt:at};
 const independent=structuredClone(s);assert.equal(recordNordicPoolReview(s,nordnes,src(nordnes)),false);assert.deepEqual(s,independent);
 for(const [r,key] of cases){
  const venue=c.facilities.find(f=>f.id===r.sectionId),section=venue.sections[0],prior=structuredClone(section);
  const a=nordicReviewedArticles("no",venue,at,true).find(p=>p.rules.includes(r));assert.ok(a);
  assert.ok(recordNordicVisitorFacts(section,r,src(r)));
  prior.amenities[key]={available:true,source:src(r),guidance:r.amenityGuidance[key]};
  assert.deepEqual(section,prior);assert.throws(()=>applyNordicReviewedArticle(a,section,"<main>Changed</main>",at));
  const other=structuredClone(venue);other.sections[0].address="Other building";assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.rules.includes(r)));
 }
 validateMarketCatalogue("no",c,true);
}
test("Exact Nordnes nominal temperature, Sauda integrated bubble pool and Tøyen outdoor terraces preserve all independent information",()=>verify(structuredClone(catalogue)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual three precise question answers",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact operator and commissioned sources, current independent same-basin confirmation",async()=>{
 const fetchText=async url=>{
  const r=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);
  return reviewedArticleFingerprint(await r.text(),url);
 };
 const a=await fetchText(nordnes.url);assert.equal(a.digest,nordnes.digest);assert.ok(a.text.includes(nordnes.pools[0].proof));
 const b=await fetchText("https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/nordnes-sjobad");
 assert.ok(b.text.includes(nordnes.pools[0].proof));
 for(const [r,key] of cases){const p=await fetchText(r.url);assert.equal(p.digest,r.digest);assert.ok(p.text.includes(r.amenities[key]));}
 const t=await fetchText(cases[1][0].website);assert.match(t.text,/Vi har ikke solsenger tilgjengelige, men du kan ta med din egen/u);
});
