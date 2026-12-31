import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { bjorkebadetArticleFingerprint,bjorkebadetHours } from "../scripts/norwegian-bjorkebadet-article.mjs";

const id="no-bjorkebadet",date=new Date("2026-12-31T13:00:00Z");
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Bjørkebadet is the distinct public municipal complex, not the nearby school programmes",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed); old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&f.id!==id&&!["no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"95b7b02910d3e494297a37b948d68543ae34f7f40d6e91ac208e09765d855180");
  assertNorwegianReplay(old);
  const f=get(),s=f.sections[0],route=nordicRoute("no",f,date).norwegian;
  assert.ok(route.matches(f,s));
  for(const mutate of [(f,_s)=>{f.operator="Wrong"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]},(_f,s)=>{s.exceptions=[]}]){
    const changed=get();mutate(changed,changed.sections[0]);assert.equal(route.matches(changed,changed.sections[0]),false);
  }
  assert.ok(seed.facilities.some(f=>f.id==="no-folkebadet-hemnes"));
  assert.equal(s.reservationOnly,undefined);
  assert.equal(s.admission,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2026-12-31"),[]);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-01"),null);
  assert.equal(nordicRoute("no",f,new Date("2027-01-01T10:00:00Z")).norwegian,undefined);
});
test("Five basin observations, age and accessibility use independent reviewed evidence, not speculative filters",()=>{
  const f=get(),s=f.sections[0],pages=nordicReviewedArticles("no",f,date.toISOString(),true);
  assert.equal(pages.length,3);
  assert.equal(s.pools.length,5);
  assert.equal(s.pools[0].length,25);assert.equal(s.pools[0].lanes,6);
  assert.deepEqual(s.pools[0].temperature,[28,28]);
  assert.deepEqual(s.pools[1].depth,[0,1.6]);
  assert.equal(s.pools[4].temperatureApproximate,15);
  assert.equal(s.amenities.hotTub.available,true);
  assert.equal(s.amenities.sauna.available,true);
  assert.equal(s.amenities.cafe.available,true);
  assert.equal(s.amenities.accessible.available,true);
  assert.match(s.amenities.accessible.source.url,/varmtvannsbasseng/);
  assert.equal(s.amenities.babysim.available,null); // 2027 programme unconfirmed
  assert.match(s.visit.notes[0],/maksimalt tre barn/);
  assert.match(s.sources.visit.url,/utfyllende-reglement/);
});
test("Bjørkebadet template accepts exact identity only",()=>{
  const html='<html><head><title>Bjørkebadet</title><title>Åpningstider - Bjørkebadet</title><link rel="canonical" href="'+bjorkebadetHours+'"></head><body><div id="main-content"><h1>Åpningstider</h1><p>31. desember stengt.</p></div></body></html>';
  assert.match(bjorkebadetArticleFingerprint(html,bjorkebadetHours).text,/31. desember/);
  assert.throws(()=>bjorkebadetArticleFingerprint(html.replace("Åpningstider - Bjørkebadet","Wrong"),bjorkebadetHours),/identity/);
  const f=get(),r=nordicRoute("no",f,date).norwegian;
  assert.throws(()=>r.parse(html,f.sections[0].sources.hours,id),/changed Bjørkebadet 2026 hours/i);
});
