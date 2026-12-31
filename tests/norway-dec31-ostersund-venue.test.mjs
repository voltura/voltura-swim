import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-ostersund-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Østersund public pool is not merged with Dalen on the club's shared page",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id);
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"5b31b8d446f006b7eacdeb594be5e74b1a2570697aa143bde7f411a05408c735");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools[0].length,16+2/3);
  assert.deepEqual(s.pools[0].depth,[1.3,2.5]);
  assert.equal(s.pools[0].temperature,undefined);
  assert.equal(s.amenities.sauna.available,true);
  assert.deepEqual(s.admission[0].prices,["Vaksne 30 kr","Barn og honnør 20 kr","Familie inntil fem personar 70 kr"]);
  assert.match(s.visit.notes[0],/temperaturen er oppgitt ulikt/i);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,2);assert.equal(pages.find(page=>page.url==="https://www.fetsk.no/folkebad/").rules.length,3);
  assert.ok(pages.some(page=>page.keys.includes("classes")));
  assert.equal(r.extraUrl,s.website);
});
test("Østersund resumes 9 Jan on Saturday, independent of Dalen Sunday's programme",()=>{
  const {sections:[s]}=get(),read=(kind,d)=>hoursFor(s,s.hours.find(h=>h.kind===kind),d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-02","2027-01-08"])for(const kind of ["swim","entry"])assert.deepEqual(read(kind,d),[]);
  assert.deepEqual(read("swim","2027-01-09"),[[660,945,"Familiebad",false]]);
  assert.deepEqual(read("entry","2027-01-09"),[[660,915,"",false]]);
  assert.deepEqual(read("swim","2027-01-10"),[]);
  assert.deepEqual(read("swim","2027-01-16"),[[660,945,"Familiebad",false]]);
  assert.equal(read("swim","2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,undefined);
});
