import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nesoddenEventUrl, nesoddenEventDocument } from "../scripts/norwegian-nesodden-event.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { norwegianScheduleDocument } from "../scripts/norwegian-winter-hours.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

const id="no-nesodden-folkebad",before="2026-12-31T22:59:59Z",after="2026-12-31T23:00:00Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
// Synthetic structural test, not captured source HTML. Only necessary
// identity, semantic boundaries and dynamic-list behaviour are represented.
const sample='<html><head><title>Friskus - Nesodden folkebad - Sunnaas - Arrangement</title><base href="/"></head><body>'+
  '<friskus-event-details><h1>Nesodden folkebad - Sunnaas</h1><friskus-event-tab-about>'+
  '<span class="text-label">Arrangeres av:</span><span class="host-button-text">Nesodden kommune</span>'+
  '<div class="description rich-text-content text-pre-wrap"><p>Her finner du til enhver tid oppdatert informasjon om folkebadet.</p><p>Åpningstider: Tirsdager fra 16:00 til 21:00</p></div>'+
  '<div class="text-pre-wrap">Active</div></friskus-event-tab-about>'+
  '<friskus-practical-info><div class="dates-container">Gjentakende aktivitet 09:00 — 20:00</div>'+
  '<span class="text-break">Sunnaas sykehus HF, Bjørnemyrveien 11, 1453 Bjørnemyr, Norge</span><p>Rolling dates</p></friskus-practical-info></friskus-event-details></body></html>';

test("Nesodden is one exactly scoped public municipal event with no presumed water accessibility",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&!["no-klepphallen-symjehall","no-rakkestad-folkebad","no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall","no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"4666dc4490fd0d16c3515654be722403a6f5161bf329adb1f0bb2f24703eeddd");
  assertNorwegianReplay(old);
  const previous=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(withoutLaterNorwegianAdditions(old.facilities.slice(0,previous.length)),previous);
  assert.equal(addReviewedVenues(old,seed),false);
  const f=get(),s=f.sections[0],route=nordicRoute("no",f,new Date(before));
  assert.ok(route.norwegian.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.address="Other"}]){
    const other=get();mutate(other,other.sections[0]);
    assert.equal(route.norwegian.matches(other,other.sections[0]),false);
  }
  assert.equal(s.pools[0].length,25);
  assert.deepEqual(s.pools[0].temperature,[27,27]);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(seed.coverage.find(x=>x.municipalityCode==="3212").status,"in review");
  assert.equal(s.hours.length,1);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05").map(x=>[x.start,x.end]),[[960,1260]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-08").map(x=>[x.start,x.end]),[[870,1200]]);
  for(const closed of ["2026-12-31","2027-01-01","2027-03-25","2027-03-28","2027-05-01","2027-05-06","2027-06-01","2027-08-31"])
    assert.deepEqual(hoursFor(s,s.hours[0],closed),[]);
  assert.equal(hoursFor(s,s.hours[0],"2027-09-01"),null);
});

test("Nesodden recurring examples do not churn the authoritative detail digest, but cancellation and altered scope fail closed",()=>{
  const digest=reviewedArticleFingerprint(sample,nesoddenEventUrl).digest;
  const winter=norwegianScheduleDocument(sample,{url:nesoddenEventUrl}).digest;
  assert.equal(reviewedArticleFingerprint(sample.replace("Rolling dates","New rolling dates"),nesoddenEventUrl).digest,digest);
  assert.equal(norwegianScheduleDocument(sample.replace("Rolling dates","New rolling dates"),{url:nesoddenEventUrl}).digest,winter);
  for(const changed of [
    sample.replace("Nesodden kommune","Other operator"),sample.replace("Active","Cancelled"),sample.replace("Rolling dates","Avlyst"),
    sample.replace('class="description','hidden class="description'),sample.replace('href="/"','href="https://example.test/other"'),
    sample.replace("Bjørnemyrveien 11","Bjørnemyrveien 12")
  ]) assert.throws(()=>nesoddenEventDocument(changed),/identity or visibility changed/u);
  for(const changed of [sample.replace("16:00 til 21:00","16:00 til 20:00"),sample.replace("09:00 — 20:00","10:00 — 20:00")]){
    assert.notEqual(reviewedArticleFingerprint(changed,nesoddenEventUrl).digest,digest);
    assert.notEqual(norwegianScheduleDocument(changed,{url:nesoddenEventUrl}).digest,winter);
  }
});

test("Nesodden 2027 tariff first becomes eligible only with fresh source verification at Oslo midnight",()=>{
  const f=get(),s=f.sections[0];
  assert.equal(s.admission,undefined);
  const old=nordicReviewedArticles("no",f,before,true).find(p=>p.url===nesoddenEventUrl);
  const next=nordicReviewedArticles("no",f,after,true).find(p=>p.url===nesoddenEventUrl);
  assert.ok(!old.keys.includes("admission"));
  assert.ok(next.keys.includes("admission"));
  const synthetic={...next,rules:next.rules.map(r=>({...r,digest:reviewedArticleFingerprint(sample,next.url).digest}))};
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,sample,before),/Operator article changed/u);
  assert.equal(s.admission,undefined);
  applyNordicReviewedArticle(synthetic,s,sample,after);
  assert.deepEqual(s.admission[0].prices,["Barn under 3 år gratis","Barn og ungdom 3–19 år 95 kr","Pensjonister/honnør/student 125 kr","Voksen fra 20 år 190 kr"]);
  assert.equal(s.admission[0].checkedAt,after);
});
