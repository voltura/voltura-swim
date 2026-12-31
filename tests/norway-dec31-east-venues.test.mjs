import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";

const ids=["no-enebakk-folkebad","no-skiptvet-folkebad"];
const date=new Date("2026-12-31T12:00:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Two additional municipal folkebad carry exact pinned identity, preserve the prior inventory, and do not imply all local venues are reviewed",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);
  old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-nesodden-folkebad","no-klepphallen-symjehall","no-rakkestad-folkebad","no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall","no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"1fcbbce3a2d124777e3d12c4fdbeba76f74eeb580fae7085d84bf6d607ec31ec");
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
test("Enebakk separates municipal and Lions admissions, unknown holiday Saturday and accessibility",()=>{
  const {sections:[s]}=get(ids[0]);
  assert.deepEqual(s.pools.map(p=>[p.length,p.depth,p.temperature]),[[12.5,[1,1.5],[29,32]]]);
  assert.equal(s.amenities.accessible,undefined);
  assert.equal(s.amenities.classes.available,null);
  assert.equal(s.admission[0].prices.length,5);
  assert.ok(s.admission[0].prices.slice(0,3).every(x=>x.startsWith("Torsdag/fredag")));
  assert.ok(s.admission[0].prices.slice(3).every(x=>x.startsWith("Lørdag")));
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-02"),null);
  const ordinary=hoursFor(s,s.hours[0],"2027-01-09");
  assert.deepEqual(ordinary.map(x=>[x.start,x.end,x.restricted??false]),[[600,720,true],[720,840,false]]);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours.length,1);
});
test("Skiptvet does not advertise unrestricted sessions or claim water entry or measured pools without evidence",()=>{
  const {sections:[s]}=get(ids[1]);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.accessible,undefined);
  assert.deepEqual(s.pools,[]);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-03"),null);
  assert.ok(hoursFor(s,s.hours[0],"2027-01-07").every(x=>x.restricted));
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-10").map(x=>[x.start,x.end,x.restricted??false]),[[720,780,true],[780,960,false]]);
  assert.equal(s.admission[0].prices[0],"Barn 0–16 år gratis");
  assert.equal(s.hours.length,1);
});
