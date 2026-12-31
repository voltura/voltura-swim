import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-oppdal-kulturhus-badeanlegg",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));

test("Oppdal Kulturhus maps the distinct public pool, exact address and newly adopted 2027 prices",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-borkenes-svommehall"&&f.id!=="no-lillesand-svommehall"&&f.id!=="no-bomlo-symjehall"&&f.id!=="no-lundbadet"&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"64700273fdf7304f346592c2d65f1881cacf516eaea195d94baa929b1221a5e2");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools[0].length,25);
  assert.deepEqual(s.pools.map(p=>p.temperature),[[28,28],[34,34],[34,34],[36,36]]);
  for(const key of ["sauna","hotTub","cafe","babysim"])assert.equal(s.amenities[key].available,true);
  assert.notEqual(s.amenities.accessible?.available,true);
  assert.deepEqual(s.admission[0].prices,["Voksen 130 / 156 kr","Barn 99 / 125 kr","Student/honnør 114 / 140 kr"]);
  assert.match(s.admission[0].scope,/Fra 1. januar 2027/);
  assert.match(s.admission[0].terms[0],/tvetydig/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,3);assert.equal(pages.find(p=>p.keys.includes("admission")).rules[0].pdfPage,105);
  assert.equal(nordicReviewedArticles("no",f,"2028-01-02T00:00:00Z",true).some(p=>p.keys.includes("admission")),false);
});
test("Oppdal published New Year's closures and water exit are reflected independently of adult-baby sessions",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  assert.deepEqual(read("2026-12-31"),[]);assert.deepEqual(read("2027-01-01"),[]);
  assert.deepEqual(read("2027-01-02"),[[720,1065,"",false]]);
  assert.deepEqual(read("2027-01-05"),[[420,675,"Morgenbad",false],[960,1185,"",false]]);
  assert.deepEqual(read("2027-01-06"),[[960,1125,"",false],[1140,1245,"Voksenbad",true]]);
  assert.deepEqual(read("2027-01-07"),[[900,945,"Seniorbad/babybad",true],[960,1185,"",false]]);
  assert.equal(read("2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,undefined);
});
