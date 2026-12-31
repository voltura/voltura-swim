import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";

const ids=["no-klepphallen-symjehall","no-rakkestad-folkebad"];
const date=new Date("2026-12-31T12:00:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Klepp and Rakkestad are independently located public pools in previously empty municipalities",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall","no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"ca3f1b43bd05117123536a2848c6d63f0a7c96e724fc4df529a9dd8a4264f50f");
  assertNorwegianReplay(old);
  const previous=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(withoutLaterNorwegianAdditions(old.facilities.slice(0,previous.length)),previous);
  assert.equal(addReviewedVenues(old,seed),false);
  for(const id of ids){
    const f=get(id),s=f.sections[0],route=nordicRoute("no",f,date);
    assert.ok(route.norwegian.matches(f,s));
    assert.match(s.sources.location.url,/ws\.geonorge\.no/u);
    for(const mutate of [(f,_s)=>{f.operator="Another operator"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]}]){
      const other=get(id);mutate(other,other.sections[0]);
      assert.equal(route.norwegian.matches(other,other.sections[0]),false);
    }
    assert.equal(seed.coverage.find(x=>x.municipalityCode===f.municipalityCode).status,"in review");
  }
});
test("Klepp has distinct basins and public booking, without an unbounded men's sauna closure or inferred water-access adaptation",()=>{
  const f=get(ids[0]),s=f.sections[0],route=nordicRoute("no",f,date);
  assert.equal(s.reservationOnly,true);
  assert.equal(s.nonPublicAccess,"bookingRequired");
  assert.equal(s.booking[0].url,"https://ebillett.no/events?search=klepphallen");
  assert.deepEqual(s.pools.map(p=>[p.length,p.temperature,p.depth]),[[25,[28,28],[1.1,3.8]],[undefined,[33,33],[0.5,0.8]]]);
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(s.amenities.divingTower.available,true);
  assert.equal(s.notices[0].to,"2027-01-05");
  assert.equal(s.notices[0].ongoing,undefined);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-01"),null);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02").map(x=>[x.start,x.end,x.restricted??false]),[[720,810,true],[810,900,true],[900,1020,true]]);
  assert.ok(hoursFor(s,s.hours[0],"2027-01-04").every(x=>x.restricted));
  assert.equal(s.hours[0].facilityOnly,true);
  const other=get(ids[0]);other.sections[0].booking[0].url="https://example.test/other";
  assert.equal(route.norwegian.matches(other,other.sections[0]),false);
});
test("Rakkestad preserves school-holiday closure and restricted public sessions, no rounded dimensions or unconfirmed 2027 tariff",()=>{
  const {sections:[s]}=get(ids[1]);
  assert.equal(s.admission,undefined);
  assert.equal(s.amenities.sauna.available,true);
  assert.match(s.amenities.sauna.guidance,/Stengd onsdag/u);
  assert.equal(s.pools[0].length,undefined);
  assert.equal(s.sources.poolMeasurements,undefined);
  assert.deepEqual(s.pools[0].temperatureRangeApproximate,[28,34]);
  assert.equal(s.pools[0].temperature,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04").map(x=>[x.start,x.end,x.restricted??false]),[[1005,1095,true],[1110,1215,true]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06").map(x=>[x.start,x.end,x.restricted??false]),[[1020,1230,true]]);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-06").map(x=>[x.start,x.end]),[[1020,1170]]);
  assert.ok(s.visit.notes.some(x=>x.includes("fredag for gutter bare 16.30–18.30")));
});
