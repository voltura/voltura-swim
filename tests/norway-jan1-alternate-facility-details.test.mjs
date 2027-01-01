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
const rules=[...norwegianPoolReviews,...norwegianVisitorReviews].filter(r=>r.checkedAt.startsWith("2026-12-31T23:49:")||r.checkedAt.startsWith("2026-12-31T23:50:"));
const at="2026-12-31T23:52:00Z";
function record(section,rule){return (rule.pools?recordNordicPoolReview:recordNordicVisitorFacts)(section,rule,{url:rule.url,checkedAt:rule.checkedAt})}
test("alternate Norwegian facility evidence adds precise measurements and equipment only",()=>{
  assert.equal(rules.length,5);
  for(const rule of rules){
    const facility=seed.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0],entry={facility,section};
    assert.ok(isNordicReviewDestination("no",facility,section,entry,rule,at));
    assert.ok(!isNordicReviewDestination("no",facility,section,entry,rule,"2026-12-31T23:48:00Z"));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,entry,rule,at));
    assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.url===rule.url&&p.rules.includes(rule)));
    const copy=structuredClone(section),before=structuredClone(section);
    assert.ok(record(copy,rule),rule.sectionId);assert.ok(!record(copy,rule));
    if(rule.pools){before.pools=copy.pools;before.sources.poolMeasurements=copy.sources.poolMeasurements;
      assert.equal(copy.pools.length,1);
      const pool=copy.pools[0];
      if(rule.sectionId==="no-bykle-samfunnshus-symjehall"){assert.equal(pool.length,12.5);assert.equal(pool.width,8);assert.equal(pool.depth,undefined);assert.equal(pool.temperature,undefined)}
      else {assert.deepEqual(pool.temperatureRangeApproximate,[28,32]);assert.equal(pool.length,undefined);assert.equal(pool.temperature,undefined)}
    }else{
      const key=Object.keys(rule.amenities)[0];assert.equal(copy.amenities[key].available,true);before.amenities[key]=copy.amenities[key];
    }
    assert.deepEqual(copy,before);
  }
});
test("actual Norway snapshot accepts five exact changes without changing visitor schedule", {skip:!process.env.VOLTURA_NORWAY_SNAPSHOT},()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const facility=catalogue.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0],reference=seed.facilities.find(f=>f.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,{facility:reference,section:reference.sections[0]},rule,at));
    if(rule.pools)assert.deepEqual(section.pools,[]);else assert.equal(section.amenities[Object.keys(rule.amenities)[0]].available,null);
    assert.ok(record(section,rule));
  }
  validateMarketCatalogue("no",catalogue,true);
});
test("current direct three sources match exact reviewed editions including PDF pages", {skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  for(const url of new Set(rules.map(r=>r.url))){
    const first=rules.find(r=>r.url===url),facility=structuredClone(seed.facilities.find(f=>f.id===first.sectionId)),section=facility.sections[0];
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===url);
    const raw=page.readDocument?await page.readDocument(url,globalThis.fetch):await fetchNordicSource(url,{retries:0});
    if(page.readDocument){
      const {text}=await extractText(Uint8Array.from(raw),{mergePages:false});
      assert.match(text[0],/BYKLE SAMFUNNSHUS/u);
      for(const rule of rules.filter(r=>r.url===url)){
        const proof=rule.pools?rule.pools[0].proof:Object.values(rule.amenities)[0];
        assert.ok(text[rule.pdfPage-1].replace(/\s+/gu," ").includes(proof));
      }
    }
    applyNordicReviewedArticle(page,section,raw,at);
    for(const rule of rules.filter(r=>r.url===url)){
      if(rule.pools)assert.equal(section.pools.length,1);
      else assert.equal(section.amenities[Object.keys(rule.amenities)[0]].available,true);
    }
  }
});
