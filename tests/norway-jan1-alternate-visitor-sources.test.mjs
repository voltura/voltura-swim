import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { norwegianJan1AlternateVisitorReviews as allRules } from "../scripts/norwegian-jan1-alternate-visitor-reviews.mjs";
import { isNordicReviewDestination } from "../scripts/nordic-review-destination.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/no/catalog.v1.json",import.meta.url),"utf8"));
const at="2026-12-31T23:49:00Z";
const rules=allRules.filter(r=>Date.parse(r.checkedAt)<=Date.parse(at));
test("alternative primary evidence fills only the specific venue and field",()=>{
  assert.equal(rules.length,5);
  assert.deepEqual(rules.map(r=>r.sectionId).sort(),["no-enebakk-folkebad","no-klepphallen-symjehall","no-sagene-folkebad","no-sagene-folkebad","no-svommehallen-gol"]);
  assert.deepEqual(allRules.filter(r=>Date.parse(r.checkedAt)>Date.parse(at)).map(r=>[r.sectionId,r.checkedAt]).sort(),[
    ["no-borkenes-svommehall","2027-01-01T10:58:31.014Z"],["no-hitrahallen-svommebasseng","2027-01-01T21:53:27.439Z"],["no-ueneshallen","2027-01-01T10:58:30.820Z"],
  ]);
  for(const rule of rules){
    const facility=seed.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0],entry={facility,section};
    assert.ok(isNordicReviewDestination("no",facility,section,entry,rule,at),rule.sectionId);
    assert.ok(!isNordicReviewDestination("no",facility,section,entry,rule,"2026-12-31T23:42:00Z"));
    assert.ok(!isNordicReviewDestination("no",{...facility,municipalityCode:"9999"},section,entry,rule,at));
    const [key]=Object.keys(rule.amenities);
    assert.equal(Object.keys(rule.amenities).length,1);
    assert.ok(nordicReviewedArticles("no",facility,at,true).some(p=>p.url===rule.url&&p.rules.includes(rule)));
    const copy=structuredClone(section);copy.amenities[key]={available:null};
    const before=structuredClone(copy),source={url:rule.url,checkedAt:rule.checkedAt};
    assert.ok(recordNordicVisitorFacts(copy,rule,source));
    assert.deepEqual(copy.amenities[key],{available:true,source,guidance:rule.amenityGuidance[key]});
    before.amenities[key]=copy.amenities[key];
    assert.deepEqual(copy,before);
    assert.ok(!recordNordicVisitorFacts(copy,rule,source));
    const other={available:false,source:{url:"https://example.org/",checkedAt:at}};
    copy.amenities[key]=other;
    assert.ok(!recordNordicVisitorFacts(copy,rule,source));
    assert.deepEqual(copy.amenities[key],other);
  }
  assert.match(rules.find(r=>r.amenities.accessible).amenityGuidance.accessible,/Bassengheis eller rampe ned i vannet er ikke bekreftet/u);
});
test("actual published Norway snapshot had each selected answer unknown", {skip:!process.env.VOLTURA_NORWAY_SNAPSHOT},()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  for(const rule of rules){
    const facility=catalogue.facilities.find(f=>f.id===rule.sectionId),section=facility.sections[0],key=Object.keys(rule.amenities)[0];
    const reference=seed.facilities.find(f=>f.id===rule.sectionId);
    assert.ok(isNordicReviewDestination("no",facility,section,{facility:reference,section:reference.sections[0]},rule,at));
    assert.equal(section.amenities[key].available,null);
    assert.ok(recordNordicVisitorFacts(section,rule,{url:rule.url,checkedAt:rule.checkedAt}));
    assert.equal(section.amenities[key].available,true);
  }
  validateMarketCatalogue("no",catalogue,true);
});
test("direct existing collector fetch confirms every new source digest", {skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  for(const rule of rules){
    const facility=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId)),section=facility.sections[0],key=Object.keys(rule.amenities)[0];
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.url===rule.url);
    section.amenities[key]={available:null};
    const raw=await fetchNordicSource(rule.url,{retries:0});
    applyNordicReviewedArticle(page,section,raw,at);
    assert.equal(section.amenities[key].available,true);
  }
});
