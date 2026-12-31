import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-dalebadet",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Dalebadet's current public offer is distinct from other school pools",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"a4b4e719a75a91ba7ba40b600408c1a88f81d7f17add9dcf5050194c1f733811");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.deepEqual(s.pools.map(p=>[p.length,p.width,p.depth]),[[25,8.5,[0.9,1.6]]]);
  assert.equal(s.pools[0].temperature,undefined);
  assert.equal(s.amenities.accessible.available,true);
  assert.equal(s.amenities.sauna.available,null);
  assert.deepEqual(s.admission[0].prices,["Vaksne 90 kr","Honnør/student 50 kr","Barn 0–11 år gratis, kan ha med éin vaksen gratis","Ungdom 12–18 år gratis","Ledsagar gratis med ledsagarbevis"]);
  assert.match(s.visit.notes[0],/maksimalt tre barn/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,2);assert.equal(pages.find(x=>x.url.includes("pooltech.no")).rules.length,2);
});
test("Dalebadet distinguishes water sessions from time to exit the changing room",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-01","2027-01-03"])assert.equal(read(d),undefined);
  assert.deepEqual(read("2027-01-04"),[[1020,1125,"Familie",false],[1140,1215,"Ungdom og vaksne",true]]);
  assert.deepEqual(read("2027-01-06"),[[1020,1125,"Familie",false],[1140,1215,"Ungdom og vaksne",true]]);
  assert.deepEqual(read("2027-01-07"),[]);
  assert.equal(read("2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,undefined);
  assert.match(s.hours[0].notes[0],/45 minutt/);
});
