import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
const id="no-lillesand-svommehall",now=new Date("2026-12-31T14:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Lillesand public pool is distinct from other Møglestu facilities",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&f.id!=="no-bomlo-symjehall"&&f.id!=="no-lundbadet"&&f.id!=="no-melkarn-svommehall"&&f.id!=="no-skjak-svommehall"&&f.id!=="no-dalebadet"&&f.id!=="no-ostersund-svommehall");
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"44032b068336dc7646b679ef987124c41a38f2d383ea70bbf4fcbbec9240c306");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.pools.length,2);
  assert.deepEqual(s.pools.map(p=>[p.length,p.width,p.depth,p.temperatureApproximate]),[[25,12.5,[1,3],28],[7.5,3.5,[0.5,0.8],34]]);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.admission,undefined);
  assert.match(s.visit.notes[0],/Barn 0–2 år gratis/);
  assert.match(s.visit.notes[0],/2027 er ikke bekreftet/);
  const pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,2);assert.equal(pages.find(page=>page.url===s.website).rules.length,2);
  assert.ok(pages.some(page=>page.keys.includes("classes")));
});
test("Lillesand winter public schedule preserves age and gender restrictions and one-hour visits",()=>{
  const {sections:[s]}=get(),read=d=>hoursFor(s,s.hours[0],d)?.map(x=>[x.start,x.end,x.note??"",x.restricted??false]);
  for(const d of ["2026-12-31","2027-01-01","2027-01-04"])assert.deepEqual(read(d),[]);
  assert.deepEqual(read("2027-01-05"),[[390,480,"Morgenbad fra 16 år",true]]);
  assert.deepEqual(read("2027-01-06"),[[1065,1155,"Voksenbad fra 16 år",true],[1155,1230,"Damebad fra 16 år",true]]);
  assert.deepEqual(read("2027-01-08"),[[1035,1155,"Fellesbad",false],[1155,1230,"Herrebad fra 16 år",true]]);
  assert.deepEqual(read("2027-01-10"),[[585,810,"Fellesbad",false]]);
  assert.equal(read("2027-02-01"),undefined);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.match(s.hours[0].notes[0],/én time/);
});
