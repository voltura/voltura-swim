import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";

const id="no-roros-hotell-badeanlegg",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Røros Hotell admits day guests and identifies the indoor water area without transferring hotel-only offers",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-snasa-svommebasseng"&&f.id!=="no-oppdal-kulturhus-badeanlegg"&&f.id!=="no-borkenes-svommehall"&&f.id!=="no-lillesand-svommehall"&&f.id!=="no-bomlo-symjehall"&&f.id!=="no-lundbadet"&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"cc63078b946dd1cbefab091f2dff54f3fec04c85ec68ae914223e4235cdeec4d");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.environment,"indoor");
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.nonPublicAccess,undefined);
  assert.equal(s.amenities.hotTub.available,true);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.accessible.available,true);
  assert.equal(s.amenities.gym.available,null);
  assert.equal(s.amenities.cafe.available,null);
  assert.equal(s.admission[0].prices[0],"Dagsgjest voksen 245 kr");
  assert.equal(s.admission[0].prices[1],"Dagsgjest barn 160 kr");
  assert.match(s.admission[0].prices[2],/boende gjester/);
});

test("Røros Hotell new-year exceptions stay unknown, while ordinary January hours and indoor amenities are scoped",()=>{
  const f=get(),s=f.sections[0],h=s.hours[0],windows=d=>hoursFor(s,h,d)?.map(x=>[x.start,x.end]);
  assert.equal(windows("2026-12-31"),undefined);
  assert.equal(windows("2027-01-01"),undefined);
  assert.deepEqual(windows("2027-01-02"),[[420,1320]]);
  assert.deepEqual(windows("2027-01-03"),[[420,1260]]);
  assert.equal(windows("2027-02-01"),undefined);
  assert.equal(h.facilityOnly,true);
  assert.equal(s.pools.length,3);
  assert.equal(s.pools[0].length,27);
  assert.deepEqual(s.pools[0].temperature,[32,32]);
  assert.deepEqual(s.pools[1].temperature,[36,36]);
  assert.match(s.visit.notes[0],/ikke bemannet med badevakt/);
  assert.match(s.visit.notes[0],/Utendørsbasseng og boblebad ute er stengt/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,1);assert.equal(pages[0].rules.length,3);
});
