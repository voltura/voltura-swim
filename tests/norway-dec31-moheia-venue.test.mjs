import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";

const id="no-moheia-bad",date=new Date("2026-12-31T13:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Moheia is a public venue in a previously empty municipality, with exact national address point and no presumed mandatory booking",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&!["no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"990b242bbbe7adcee6ad0e7574b28a7f75f438415686d99e58a737567c6044a4");
  assertNorwegianReplay(old);
  const previous=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(withoutLaterNorwegianAdditions(old.facilities.slice(0,previous.length)),previous);
  assert.equal(addReviewedVenues(old,seed),false);
  const f=get(),s=f.sections[0],route=nordicRoute("no",f,date);
  assert.ok(route.norwegian.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.address="Other address"}]){
    const other=get();mutate(other,other.sections[0]);
    assert.equal(route.norwegian.matches(other,other.sections[0]),false);
  }
  assert.equal(s.address,"Øvre Idrettsvei 4, Mo i Rana");
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.nonPublicAccess,undefined);
  assert.equal(seed.coverage.find(x=>x.municipalityCode==="1833").status,"in review");
});
test("Moheia shows actual water exit, separate baby/ladies/morning windows, and dated holiday closures",()=>{
  const {sections:[s]}=get();
  assert.equal(s.hours[0].facilityOnly,undefined);
  assert.equal(s.hours.length,1);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02").map(x=>[x.start,x.end]),[[660,915]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04").map(x=>[x.start,x.end,x.restricted??false]),[[570,630,true],[900,1140,false],[1140,1215,true]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-08").map(x=>[x.start,x.end]),[[360,480],[900,1155]]);
  assert.equal(s.amenities.babysim.available,true);
  assert.equal(s.amenities.classes.available,null);
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(s.admission[0].prices[0],"Voksen fra 16 år 170 kr");
  assert.equal(s.admission[0].prices[1],"Barn 2–15 år 130 kr");
});
test("Moheia primary basin dimensions and separate federation lane evidence stay independently owned",()=>{
  const f=get(),s=f.sections[0],pages=nordicReviewedArticles("no",f,date.toISOString(),true);
  const facility=pages.find(p=>p.url===s.website).rules.find(r=>r.pools);
  const lane=pages.find(p=>p.url.includes("medley.no")).rules[0];
  assert.deepEqual(s.pools.map(p=>[p.length,p.temperature]),[[25,undefined],[undefined,undefined],[undefined,[33,33]],[undefined,undefined]]);
  assert.equal(s.pools[0].lanes,6);
  assert.equal(s.pools[0].lanesSource.url,lane.url);
  assert.equal(s.sources.poolMeasurements.url,facility.url);
  const source={url:facility.url,checkedAt:date.toISOString()},independent=structuredClone(s.pools[0].lanesSource);
  assert.equal(recordNordicPoolReview(s,facility,source,true),true);
  assert.deepEqual(s.pools[0].lanesSource,independent);
  assert.deepEqual(s.pools[2].temperatureSource,source);
});
