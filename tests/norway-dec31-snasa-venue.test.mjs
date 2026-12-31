import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";

const id="no-snasa-svommebasseng",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Snåsa's municipal pool is verified as a distinct public destination with no unconfirmed new-year tariff",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-oppdal-kulturhus-badeanlegg"&&f.id!=="no-borkenes-svommehall"&&f.id!=="no-lillesand-svommehall"&&f.id!=="no-bomlo-symjehall"&&f.id!=="no-lundbadet"&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"424f9f1d408d99350d683e1b3dada0ac5b95e9d51dd965963a18700a278ef844");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.address,"Ella Holm Bulls veg 4, 7760 Snåsa");
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools[0].length,16.6);
  assert.equal(s.pools[0].lanes,4);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.admission,undefined);
  assert.match(s.visit.notes[0],/2025/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,1);assert.equal(pages[0].rules.length,2);
});
test("Sauna gender schedule does not restrict swimming, and New Year's public programme is unknown",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-01","2027-01-02","2027-01-03"])assert.equal(read(d),undefined);
  assert.deepEqual(read("2027-01-05"),[[1050,1140,"",false],[1140,1230,"Svømming/trening",false]]);
  assert.deepEqual(read("2027-01-06"),[[1050,1140,"",false],[1140,1230,"Svømming/trening",false]]);
  assert.deepEqual(read("2027-01-09"),[[660,780,"Familiebading",false]]);
  assert.deepEqual(read("2027-01-07"),[]);
  assert.equal(read("2027-02-01"),undefined);
  assert.match(s.visit.notes[0],/damer i oddetallsuker og herrer i partallsuker/);
});
