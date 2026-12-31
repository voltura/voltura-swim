import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-melkarn-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Melkarn public pool has documented 25m swimming basin, sauna and hot tub without invented measurements",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"d2cbbb11d958c30078aa2dd01aded1ca46de355768491f6b94d6abb16bb3692e");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools[0].length,25);
  assert.deepEqual(s.pools.map(p=>p.temperature),[undefined,undefined,undefined]);
  assert.equal(s.pools.length,3);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.hotTub.available,true);
  assert.equal(s.admission,undefined);
  assert.match(s.visit.notes[0],/badehette/);
  assert.match(s.visit.links.find(x=>x.title.includes("Billettinformasjon")).title,/2026/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,3);
});
test("Melkarn separates segmented admission windows from gender-specific swimming periods",()=>{
  const {sections:[s]}=get(),read=(kind,d)=>hoursFor(s,s.hours.find(h=>h.kind===kind),d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-01","2027-01-03"])for(const kind of ["swim","entry"])assert.equal(read(kind,d),undefined);
  assert.deepEqual(read("swim","2027-01-05"),[[1020,1140,"",false],[1140,1260,"Kun menn",true]]);
  assert.deepEqual(read("entry","2027-01-05"),[[1020,1035,"",false],[1080,1095,"",false],[1140,1160,"Kun menn",true]]);
  assert.deepEqual(read("swim","2027-01-06"),[[1020,1140,"",false],[1140,1260,"Kun kvinner",true]]);
  assert.deepEqual(read("entry","2027-01-06"),[[1020,1035,"",false],[1080,1095,"",false],[1140,1160,"Kun kvinner",true]]);
  assert.deepEqual(read("swim","2027-01-09"),[[660,900,"",false]]);
  assert.deepEqual(read("entry","2027-01-09"),[[660,675,"",false],[720,735,"",false],[780,810,"",false]]);
  assert.equal(read("swim","2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,true);
});
