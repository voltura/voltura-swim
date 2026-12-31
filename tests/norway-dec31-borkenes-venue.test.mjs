import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-borkenes-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Borkenes is a distinct public destination registered at the Kvæfjordhallen address",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-lillesand-svommehall"&&f.id!=="no-bomlo-symjehall"&&f.id!=="no-lundbadet"&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"9b99d4f87dbedb853dbc9307c20b127612d7192ce46393ea3f168c44e8dc37f6");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools.length,0);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.gym.available,null);
  assert.equal(s.amenities.cafe.available,null);
  assert.deepEqual(s.admission[0].prices.slice(0,3),["Voksen 76 kr","Barn 54 kr","Barn under skolealder gratis i følge med foresatt"]);
  assert.match(s.admission[0].scope,/inntil to timer/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,2);assert.equal(pages.find(page=>page.url===s.website).rules.length,2);
  assert.ok(pages.some(page=>page.keys.includes("dimensions")));
});
test("Borkenes public reopening is Jan 5; sauna hours and pool dimensions are not an inference",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end]);
  for(const d of ["2026-12-31","2027-01-01","2027-01-04"])assert.deepEqual(read(d),[]);
  assert.deepEqual(read("2027-01-05"),[[990,1200]]);
  assert.deepEqual(read("2027-01-07"),[[990,1200]]);
  assert.deepEqual(read("2027-01-06"),[]);
  assert.equal(read("2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.match(s.visit.notes[0],/egne badstuetider er ikke oppgitt/);
});
