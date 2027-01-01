import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianPoolReviews } from "../scripts/norwegian-pool-reviews.mjs";
import { norwegianVisitorReviews } from "../scripts/norwegian-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { extractText } from "unpdf";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const rules=[...norwegianPoolReviews,...norwegianVisitorReviews].filter(r=>["2027-01-01T00:08:07.209Z","2027-01-01T00:08:07.310Z","2027-01-01T00:10:29.362Z","2027-01-01T00:10:29.404Z","2027-01-01T00:11:01.940Z"].includes(r.checkedAt));
const at="2027-01-01T00:12:00Z";
function record(section,rule){return (rule.pools?recordNordicPoolReview:recordNordicVisitorFacts)(section,rule,{url:rule.url,checkedAt:rule.checkedAt})}
function check(section,prior,rule,checkedAt=rule.checkedAt){
  const before=structuredClone(prior);
  if(rule.pools){const pool=section.pools.find(p=>p.name===rule.pools[0].name);assert.ok(pool);assert.deepEqual(pool.temperature,rule.pools[0].temperature);assert.deepEqual(pool.temperatureSource,{url:rule.url,checkedAt});const previous=before.pools.find(p=>p.name===pool.name);previous.temperature=pool.temperature;previous.temperatureSource=pool.temperatureSource}
  else {assert.equal(section.amenities.accessible.available,true);assert.match(rule.amenityGuidance.accessible,/ikke bekreftet/u);before.amenities.accessible=section.amenities.accessible}
  assert.deepEqual(section,before);
}
test("exact new Norwegian spa and poolside proofs retain independent geometry and visitor state",()=>{
  assert.equal(rules.length,5);
  for(const rule of rules){
    const facility=seed.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0],entry={facility,section};
    assert.ok(isNordicReviewDestination("no",facility,section,entry,rule,at));
    const early=new Date(Date.parse(rule.checkedAt)-1).toISOString();
    assert.ok(!isNordicReviewDestination("no",facility,section,entry,rule,early));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,entry,rule,at));
    assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.url===rule.url&&p.rules.includes(rule)));
    assert.ok(!nordicReviewedArticles("no",facility,early,true).some(p=>p.rules.includes(rule)));
    // A previous operator observation supplies the layout for temperature-only updates.
    const copy=structuredClone(section);
    if(rule.pools){copy.pools=rule.sectionId==="no-riviera-pool-wellness"?[{name:"Riviera Pool",kind:"leisure",length:34},{name:"Boblebad",kind:"leisure",quantity:2},{name:"Kaldkulp",kind:"leisure"}]:[{name:"Velværebasseng"},{name:"Kaldtvannskulp"}];copy.sources.poolMeasurements={url:section.website,checkedAt:"2026-12-30T00:00:00Z"}}
    const prior=structuredClone(copy);
    assert.ok(record(copy,rule),rule.sectionId);assert.ok(!record(copy,rule));check(copy,prior,rule);
  }
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("actual Norway snapshot accepts five exact changes",()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const facility=catalogue.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0],reference=seed.facilities.find(f=>f.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,{facility:reference,section:reference.sections[0]},rule,at));
    const prior=structuredClone(section);assert.ok(record(section,rule),rule.sectionId);check(section,prior,rule);
  }
  validateMarketCatalogue("no",catalogue,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("current direct hotel and federation documents match exact destination proof",async()=>{
  for(const rule of rules){
    const facility=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId)),section=facility.sections[0];
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===rule.url);
    const raw=page.readDocument?await page.readDocument(rule.url,globalThis.fetch):await fetchNordicSource(rule.url,{retries:0});
    if(page.readDocument){
      const {text}=await extractText(Uint8Array.from(raw),{mergePages:false});
      assert.ok(text.some(t=>t.includes(rule.sectionId==="no-karmoyhallen"?"Karmøyhallen":rule.sectionId==="no-horten-svommehall"?"Horten Svømmehall":"Fjellhamar Arena")));
      assert.ok(text[rule.pdfPage-1].replace(/\s+/gu," ").includes(rule.amenities.accessible));
    }else{
      section.pools=rule.sectionId==="no-riviera-pool-wellness"?[{name:"Riviera Pool",kind:"leisure",length:34},{name:"Boblebad",kind:"leisure",quantity:2},{name:"Kaldkulp",kind:"leisure"}]:[{name:"Velværebasseng"},{name:"Kaldtvannskulp"}];
    }
    const before=structuredClone(section);
    applyNordicReviewedArticle(page,section,raw,at);
    check(section,before,rule,at);
  }
});
