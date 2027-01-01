import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {isNordicReviewDestination} from "../scripts/nordic-review-destination.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-hotel-norge-pool-spa",url="https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/gym";
const rule=nordicVisitorReviews.get(id).find(r=>r.url===url),at="2027-01-01T03:36:00Z";
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),source={url,checkedAt:rule.checkedAt};
test("Hotel Norge's same building recurring group class is not included in spa entry and does not replace independent facts",()=>{
  const f=seed(),s=f.sections[0],entry={facility:seed(),section:seed().sections[0]};
  assert.ok(isNordicReviewDestination("no",f,s,entry,rule,at));
  assert.ok(!isNordicReviewDestination("no",{...f,operator:"Other hotel"},s,entry,rule,at));
  s.amenities.classes={available:null};const before=structuredClone(s);
  assert.ok(recordNordicVisitorFacts(s,rule,source));
  assert.equal(s.amenities.classes.available,true);
  assert.match(s.amenities.classes.guidance,/separat bestilling og betaling/);
  before.amenities.classes=s.amenities.classes;assert.deepEqual(s,before);
  s.amenities.classes={available:false,source:{url:rule.website,checkedAt:at}};
  assert.ok(!recordNordicVisitorFacts(s,rule,source));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Hotel Norge class was unknown",()=>{
  const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0];
  assert.equal(s.amenities.classes.available,null);
  assert.ok(recordNordicVisitorFacts(s,rule,source));
  validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live hotel programme and exact recurring proof",async()=>{
  const f=seed(),s=f.sections[0],page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
  assert.ok(page);
  const r=await fetch(url,{redirect:"manual",signal:AbortSignal.timeout(10000)});
  assert.equal(r.status,200);assert.equal(r.url,url);
  s.amenities.classes={available:null};
  applyNordicReviewedArticle(page,s,await r.text(),at);
  assert.equal(s.amenities.classes.available,true);
});
