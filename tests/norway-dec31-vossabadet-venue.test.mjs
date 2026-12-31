import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { norwegianScheduleDocument,norwegianFirstProgrammes } from "../scripts/norwegian-winter-hours.mjs";

const id="no-vossabadet",now=new Date("2026-12-31T13:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Vossabadet is the distinct indoor public pool, with exact address, public swimming and current admission",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&!["no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"48146af07c8a35c8720c213af7fb8b8f668d244e145c35e0256497e36530b7f5");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],r=nordicRoute("no",f,now).norwegian;
  assert.ok(r.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(r.matches(changed,changed.sections[0]),false);
  }
  assert.equal(s.environment,"indoor");
  assert.equal(s.hours[0].facilityOnly,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-02").map(v=>[v.start,v.end]),[[660,1020]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04").map(v=>[v.start,v.end]),[[390,1200]]);
  assert.equal(s.admission[0].prices[0],"Vaksne 125 / 150 kr");
});
test("Vossabadet rolling holiday rows may expire, but early omissions, hidden and unknown rows cannot validate",()=>{
  const spec=norwegianFirstProgrammes.find(s=>s.id===id);
  const table=(...rows)=>"<html><head><title>Test</title></head><body><table><thead><tr><th>Ordinære opningstider</th></tr></thead><tbody><tr><td>Test</td></tr></tbody></table><table><thead><tr><th>Avvikende opningstider</th></tr></thead><tbody>"+rows.join("")+"</tbody></table></body></html>";
  const eve="<tr><td>Torsdag - 31.12.26Nyttårsafta</td><td>closed</td></tr>",newYear="<tr><td>Fredag - 01.01.271 Januar</td><td>closed</td></tr>",none="<tr><td>Me har for tida ingen avvikande opningstider</td></tr>";
  const got=d=>norwegianScheduleDocument(d,spec,"2026-12-31").digest;
  const digest=got(table(eve,newYear));
  assert.equal(norwegianScheduleDocument(table(newYear),spec,"2027-01-01").digest,digest);
  assert.equal(norwegianScheduleDocument(table(none),spec,"2027-01-02").digest,digest);
  assert.throws(()=>got(table(newYear)),/rolling holiday/);
  assert.throws(()=>got(table(eve,newYear.replace("closed","open"))),/rolling holiday/);
  assert.throws(()=>got(table(eve,newYear.replace("<tr>","<tr hidden>"))),/rolling holiday/);
  assert.throws(()=>norwegianScheduleDocument(table(none),spec,"2027-01-01"),/rolling holiday/);
  assert.throws(()=>norwegianScheduleDocument(table("<tr><td>Fredag - 08.01.27</td><td>closed</td></tr>"),spec,"2027-01-02"),/rolling holiday/);
});
test("Vossabadet preserves age exception, accessibility, diving pool and conflicting therapy-temperature uncertainty",()=>{
  const f=get(),s=f.sections[0],pages=nordicReviewedArticles("no",f,now.toISOString(),true);
  assert.equal(pages.length,4);
  assert.equal(s.pools[0].length,25);assert.equal(s.pools[0].lanes,6);
  assert.deepEqual(s.pools[0].temperature,[28,28]);
  assert.equal(s.pools[1].temperature,undefined);
  assert.deepEqual(s.pools[1].depth,[0.8,1.6]);
  assert.deepEqual(s.pools[2].depth,[3.85,3.85]);
  assert.equal(s.amenities.accessible.available,true);
  assert.equal(s.amenities.divingTower.available,true);
  assert.equal(s.amenities.cafe.available,true);
  assert.equal(s.amenities.babysim.available,null);
  assert.match(s.visit.notes[0],/våttkort/);
});
