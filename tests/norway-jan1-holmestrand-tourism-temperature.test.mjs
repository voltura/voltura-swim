import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {holmestrandTourismUrl as url,holmestrandTourismFingerprint} from "../scripts/norwegian-visitvestfold-pool-source.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicPoolReviews,recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-holmestrand-svommehall",at="2027-01-01T04:47:00Z";
const rule=nordicPoolReviews.get(id).find(r=>r.url===url);
const proof="Holmestrand svømmehall tilbyr svømming og lek i fellesbadet. Vanntemperaturen i bassenget ligger på rundt 27 – 28 grader.";
const source={url,checkedAt:rule.checkedAt};
const pool={name:"Svømmebasseng",kind:"lap",length:25};
const venue=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
const fixture=(extra="")=>`<html><head><title>Holmestrand svømmehall - Visit Vestfold</title><link rel="canonical" href="${url}/"></head><body><main><script type="application/ld+json">${JSON.stringify({"@graph":[{"@type":"TouristAttraction",name:"Holmestrand svømmehall",url:url+"/",address:{streetAddress:"Vesthøyveien 7A",postalCode:"3080",addressLocality:"Holmestrand",addressCountry:"NO"},description:proof}]})}</script><div class="single-location"><div class="location-hero"><div class="hero-section"><div class="text-content"><div class="inner"><h1>Holmestrand svømmehall</h1><p ${extra}>${proof}</p></div></div></div></div></div></main></body></html>`;
test("Exact visible regional destination and metadata are mandatory",()=>{
  assert.equal(holmestrandTourismFingerprint(fixture(),url).digest,rule.digest);
  for(const payload of [fixture("hidden"),fixture().replace("Vesthøyveien 7A","Other address"),fixture().replace("27 – 28","34 – 35"),fixture().replace("Holmestrand svømmehall - Visit Vestfold","Other place"),fixture().replace("<main>","<main style='display:none'>")])assert.throws(()=>holmestrandTourismFingerprint(payload,url));
  assert.throws(()=>holmestrandTourismFingerprint(fixture(),url+"?other"));
});
test("Single existing lap pool gains approximate temperature without changing geometry",()=>{
  const f=venue(),s=f.sections[0],entry={facility:venue(),section:venue().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  s.pools=[structuredClone(pool)];const prior=structuredClone(s.sources);
  assert.ok(recordNordicPoolReview(s,rule,source));
  assert.deepEqual(s.pools[0],{...pool,temperatureRangeApproximate:[27,28],temperatureSource:source});
  assert.deepEqual(s.sources,prior);
  const own=structuredClone(s);s.pools[0].temperatureRangeApproximate=[29,30];
  assert.ok(!recordNordicPoolReview(s,rule,source));
  assert.notDeepEqual(s,own);
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Holmestrand actual single pool temperature unknown",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.deepEqual(s.pools,[pool]);assert.ok(recordNordicPoolReview(s,rule,source));validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live regional tourism direct article verifies exact pool range",async()=>{
  const f=venue(),s=f.sections[0];s.pools=[structuredClone(pool)];const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});assert.equal(r.status,200);assert.equal(r.url,url);
  const html=await r.text();applyNordicReviewedArticle(page,s,html,at);assert.deepEqual(s.pools[0].temperatureRangeApproximate,[27,28]);
});
