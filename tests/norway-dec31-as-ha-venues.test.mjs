import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";

const ids=["no-as-svommehall","no-nordby-svommehall","no-naerbo-symjehall","no-stampen-terapibasseng"];
const date=new Date("2026-12-31T10:20:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Ås and Hå venue additions preserve the prior national inventory and exact identities",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-enebakk-folkebad","no-skiptvet-folkebad","no-nesodden-folkebad","no-klepphallen-symjehall","no-rakkestad-folkebad","no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall","no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"43b1d94581ec071cedf0da14ddfd60a7f3a278b0b8353f3114afca68f4b04fa7");
  assertNorwegianReplay(old);
  const previous=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(withoutLaterNorwegianAdditions(old.facilities.slice(0,previous.length)),previous);
  assert.equal(addReviewedVenues(old,seed),false);
  for(const id of ids){
    const f=get(id),s=f.sections[0],route=nordicRoute("no",f,date);
    assert.ok(route.norwegian.matches(f,s));
    assert.match(s.sources.location.url,/ws\.geonorge\.no/u);
    for(const mutate of [(f,_s)=>{f.operator="Another operator"},(f,s)=>{s.address="Other address"},(f,s)=>{s.location=[60,11]}]){
      const other=get(id);mutate(other,other.sections[0]);
      assert.equal(route.norwegian.matches(other,other.sections[0]),false);
    }
    assert.equal(seed.coverage.find(x=>x.municipalityCode===f.municipalityCode).status,"in review");
  }
});

test("Ås and Nordby do not share access/class claims; preserve age-specific last entry",()=>{
  const {sections:[a]}=get(ids[0]),{sections:[n]}=get(ids[1]);
  assert.equal(a.amenities.accessible.available,true);
  assert.equal(a.amenities.classes.available,true);
  assert.equal(n.amenities.accessible,undefined);
  assert.equal(n.amenities.classes.available,null);
  assert.deepEqual(a.admission[0].prices,n.admission[0].prices);
  for(const s of [a,n]){
    assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
    assert.equal(hoursFor(s,s.hours[1],"2027-01-02"),null);
    const later=s===a?"2027-01-07":"2027-01-06";
    const windows=hoursFor(s,s.hours[1],later);
    assert.deepEqual(windows.map(x=>[x.start,x.end,x.restricted??false]),[[1020,1155,false],[1155,1200,true]]);
    assert.equal(s.hours[0].facilityOnly,true);
  }
  assert.equal(hoursFor(a,a.hours[0],"2027-01-03"),null);
});

test("Nærbø follows school closure and does not invent an entry cutoff",()=>{
  const {sections:[s]}=get(ids[2]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-03"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04").map(x=>[x.start,x.end]),[[1050,1170]]);
  assert.ok(hoursFor(s,s.hours[0],"2027-01-05").every(x=>x.restricted));
  assert.equal(s.hours.length,1);
});

test("Stampen is reservation-only, preserves programme boundaries without asserting walk-in availability or water time",()=>{
  const f=get(ids[3]),s=f.sections[0],route=nordicRoute("no",f,date);
  assert.equal(s.reservationOnly,true);
  assert.equal(s.nonPublicAccess,"bookingRequired");
  assert.equal(s.amenities.sauna.guidance,"Badstova er ikkje open under familiebading.");
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-02"),null);
  assert.ok(hoursFor(s,s.hours[0],"2027-01-04").every(x=>x.restricted));
  assert.equal(hoursFor(s,s.hours[0],"2027-01-29"),null);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours.length,1);
  const other=get(ids[3]);other.sections[0].booking[0].url="https://example.test/other";
  assert.equal(route.norwegian.matches(other,other.sections[0]),false);
});
