import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-lundbadet",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Lundbadet is a public destination at Moi, but conflicting therapy pool temperatures remain unknown",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"71bfdd2ec8f3ec7e17ab7d096af9e81368ec429e1b6d52802f5c880bb3f7adfd");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools[0].length,25);
  assert.deepEqual(s.pools.map(p=>p.temperature),[[27,27],undefined,[38,38]]);
  for(const key of ["sauna","hotTub","gym"])assert.equal(s.amenities[key].available,true);
  assert.equal(s.admission,undefined);
  assert.match(s.visit.notes[0],/temperatur er ikke bekreftet/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,1);assert.equal(pages[0].rules.length,2);
});
test("Lundbadet separates the public swimming schedule from last reception arrival and holiday uncertainty",()=>{
  const {sections:[s]}=get(),read=(kind,d)=>hoursFor(s,s.hours.find(h=>h.kind===kind),d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-01","2027-01-03"])for(const kind of ["swim","entry"])assert.equal(read(kind,d),undefined);
  assert.deepEqual(read("swim","2027-01-04"),[[1020,1140,"Alle",false],[1140,1200,"Voksne",true]]);
  assert.deepEqual(read("entry","2027-01-04"),[[1020,1130,"",false]]);
  assert.deepEqual(read("swim","2027-01-06"),[[360,480,"Morgenbading",false],[1020,1140,"Alle",false],[1140,1200,"Voksne",true]]);
  assert.equal(read("entry","2027-01-06"),undefined);
  assert.match(s.hours[1].notes[0],/onsdag kveld/);
  assert.deepEqual(read("swim","2027-01-07"),[[1080,1260,"Voksne",true]]);
  assert.deepEqual(read("entry","2027-01-07"),[[1080,1190,"",false]]);
  assert.equal(read("swim","2027-02-01"),undefined);
});
