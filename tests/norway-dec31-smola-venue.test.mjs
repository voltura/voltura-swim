import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";

const id="no-smola-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Smøla municipal public pool is distinct from the sauna in the same municipality",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&!["no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"cad72c1e6b3973328dd697d74c5a03f56c157f25cbc8b83f3824b3007597aaee");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.ok(seed.facilities.some(f=>f.id==="no-oppkok-villsaugarden"));
  assert.equal(f.municipalityCode,"1573");
  assert.equal(s.address,"Vestsideveien 2565, 6570 Smøla");
  assert.equal(s.reservationOnly,undefined);
});

test("Smøla reopening and the separate timed gender-restricted sessions are faithful to the 2026/27 notice",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.restricted??false,x.note??""]);
  for(const d of ["2026-12-31","2027-01-03","2027-01-05"])assert.deepEqual(read(d),[]);
  assert.deepEqual(read("2027-01-06"),[[1080,1140,false,""],[1140,1200,false,""],[1200,1260,true,"Kun damer"]]);
  assert.deepEqual(read("2027-01-10"),[[960,1020,false,""],[1020,1080,false,""],[1080,1140,true,"Kun herrer"]]);
  assert.deepEqual(read("2027-01-07"),[]);
  assert.equal(read("2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,undefined);
  assert.deepEqual(s.admission[0].prices,["Voksen 70 kr","Barn 40 kr"]);
  assert.match(s.admission[0].scope,/per time/);
});

test("Maximum depth is not a fabricated depth range, and public ticket/geometry share precise evidence",()=>{
  const f=get(),s=f.sections[0],pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,1);
  assert.equal(pages[0].rules.length,3);
  assert.equal(s.pools[0].length,12);
  assert.equal(s.pools[0].depthMaximum,1.4);
  assert.equal(s.pools[0].depth,undefined);
  assert.equal(s.pools[0].kind,undefined);
  assert.deepEqual(s.pools[0].temperature,[29.5,29.5]);
  assert.equal(s.amenities.accessible,undefined);
});
