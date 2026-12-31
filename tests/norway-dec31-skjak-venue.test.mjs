import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-skjak-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Skjåk's newly renovated public pool uses the actual hall address rather than the municipal office",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"6a80278c45932e091f3d9d3516e4c76a95ed26afb2e5333e55e2b203b8bc46e5");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.closure={ongoing:true}}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.deepEqual(s.pools.map(p=>[p.length,p.width,p.depth]),[[25,8.5,[0.9,1.8]],[12.5,8.5,[0,1.6]]]);
  assert.equal(s.pools[0].lanes,4);
  assert.deepEqual(s.pools[0].temperatureRangeApproximate,[27,28]);
  assert.equal(s.pools[1].temperatureApproximate,33);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.accessible.available,true);
  assert.equal(s.amenities.divingTower.available,null);
  assert.deepEqual(s.admission[0].prices.slice(0,2),["Vaksne 62 kr","Inntil 20 år 52 kr"]);
  assert.match(s.admission[0].terms[0],/berre for fastbuande/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,1);assert.equal(pages[0].rules.length,3);
});
test("ordinary New Year's opening is explicitly confirmed and the lane restriction is scoped to the main pool",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.restricted??false]);
  assert.deepEqual(read("2026-12-31"),[]);
  assert.deepEqual(read("2027-01-01"),[[1020,1260,false]]);
  assert.deepEqual(read("2027-01-02"),[[600,840,false]]);
  assert.deepEqual(read("2027-01-05"),[[1020,1260,false]]);
  assert.equal(read("2027-02-01"),undefined);
  assert.match(s.hours[0].notes[0],/ikkje heile anlegget/);
  assert.match(s.visit.notes[0],/hev- og senkbotn/);
});
