import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";

const ids=["no-haraldshallen-svommehall","no-fjord-line-hallen","no-kongsberg-svommehall"];
const date=new Date("2026-12-31T10:15:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Western three venues retain the prior reviewed inventory and exact municipality identity",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-as-svommehall","no-nordby-svommehall","no-naerbo-symjehall","no-stampen-terapibasseng","no-enebakk-folkebad","no-skiptvet-folkebad","no-nesodden-folkebad","no-klepphallen-symjehall","no-rakkestad-folkebad","no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall","no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"1f249b3933a9d7181f4897af443f9d1d6e565a5c37429d890fff1d4fea4f3140");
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

test("Haugesund has free admission, dated New Year closure, exact public sessions, and a scoped sauna notice",()=>{
  const {sections:[s]}=get(ids[0]),h=s.hours[0];
  assert.deepEqual(s.admission[0].prices,["Gratis inngang for alle"]);
  assert.deepEqual(hoursFor(s,h,"2027-01-01"),[]);
  assert.deepEqual(hoursFor(s,h,"2027-01-02"),[{start:840,end:1020}]);
  assert.deepEqual(hoursFor(s,h,"2027-01-04"),[{start:420,end:495,note:"Fire baner ledige"}]);
  assert.ok(hoursFor(s,h,"2027-01-06").some(x=>x.restricted&&x.note==="Damebading"));
  assert.equal(s.amenities.sauna.available,true);
  assert.match(s.amenities.sauna.guidance,/herregarderoben er ikke i drift/u);
  assert.equal(s.amenities.accessible,undefined);
});

test("Eigersund municipal timetable preserves unknown Sunday dates for its independent free club sessions",()=>{
  const {sections:[s]}=get(ids[1]),h=s.hours[0];
  assert.equal(hoursFor(s,h,"2026-12-31"),null);
  assert.deepEqual(hoursFor(s,h,"2027-01-01"),[]);
  assert.deepEqual(hoursFor(s,h,"2027-01-02"),[{start:600,end:780,note:"Familiebading"}]);
  assert.equal(hoursFor(s,h,"2027-01-03"),null);
  assert.equal(hoursFor(s,h,"2027-01-10"),null);
  assert.equal(s.admission[0].scope,"Kommunal familiebading");
  assert.deepEqual(s.pools.map(p=>[p.length,p.width]),[[25,21],[12.5,9.5]]);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.guidance,/Adgang ned i vannet er ikke bekreftet/u);
  assert.ok(s.visit.notes.some(x=>x.includes("Åpen hall annenhver søndag")));
});

test("Kongsberg does not extend an expired ordinary timetable or publish an unconfirmed 2027 tariff",()=>{
  const f=get(ids[2]),s=f.sections[0],h=s.hours[0];
  assert.deepEqual(hoursFor(s,h,"2026-12-31"),[]);
  assert.deepEqual(hoursFor(s,h,"2027-01-01"),[]);
  assert.equal(hoursFor(s,h,"2027-01-02"),null);
  assert.equal(s.admission,undefined);
  assert.equal(s.amenities.classes.available,true);
  assert.equal(nordicRoute("no",f,new Date("2027-01-02T10:00:00Z"))?.filtersOnly,true);
});
