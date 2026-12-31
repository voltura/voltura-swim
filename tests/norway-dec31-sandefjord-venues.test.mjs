import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";
import { norwegianFirstProgrammes, norwegianScheduleDocument, winterNorwegianPool } from "../scripts/norwegian-winter-hours.mjs";
import { winterDocument } from "../scripts/nordic-winter-document.mjs";

const ids=["no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall"];
const date=new Date("2026-12-31T13:00:00Z");
const get=id=>structuredClone(seed.facilities.find(f=>f.id===id));
test("Three exact Sandefjord public pools preserve the prior review and pin separate site identities",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"66a27f98bebce6276f118609846349597cbec9e3743a8e650a470fe447635722");
  assertNorwegianReplay(old);
  const previous=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(withoutLaterNorwegianAdditions(old.facilities.slice(0,previous.length)),previous);
  assert.equal(addReviewedVenues(old,seed),false);
  for(const id of ids){
    const f=get(id),s=f.sections[0],route=nordicRoute("no",f,date);
    assert.ok(route.norwegian.matches(f,s));
    assert.match(s.sources.location.url,/ws\.geonorge\.no/u);
    for(const mutate of [(f,_s)=>{f.operator="Another operator"},(_f,s)=>{s.address="Other address"},(_f,s)=>{s.location=[60,11]}]){
      const other=get(id);mutate(other,other.sections[0]);
      assert.equal(route.norwegian.matches(other,other.sections[0]),false);
    }
    assert.equal(seed.coverage.find(x=>x.municipalityCode===f.municipalityCode).status,"in review");
  }
  assert.equal(get(ids[0]).sections[0].address,"Stadionveien 15, Sandefjord");
});
test("Sandefjord main pool distinguishes physical basins, ordinary/holiday hours and weekday vs weekend prices",()=>{
  const {sections:[s]}=get(ids[0]);
  assert.deepEqual(s.pools.map(p=>[p.length,p.temperature,p.depth]),[[25,[28,28],[1.2,1.8]],[12.5,[34,34],[0.9,1.5]],[undefined,undefined,undefined],[undefined,undefined,undefined]]);
  assert.equal(s.pools[0].lanes,8);
  assert.equal(s.pools[1].width,7.7);
  for(const key of ["gym","sauna","classes","cafe","divingTower"])assert.equal(s.amenities[key].available,true);
  assert.equal(s.amenities.babysim.available,false);
  assert.equal(s.amenities.accessible,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-04").map(x=>[x.start,x.end]),[[600,1230]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-05").map(x=>[x.start,x.end]),[[840,1050]]);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-05").map(x=>[x.start,x.end]),[[840,1005]]);
  assert.deepEqual(hoursFor(s,s.hours[1],"2027-01-06").map(x=>[x.start,x.end]),[[390,465],[720,1185]]);
  assert.ok(s.hours[0].notes.some(x=>x.includes("Varmtvannsbassenget stenger kl. 16 tirsdag og torsdag")));
  assert.deepEqual(s.admission[0].prices.slice(0,4),["Mandag–fredag: 0–17 år gratis","Mandag–fredag: fra 18 år 105 kr","Lørdag/søndag: barn 0–15 år 50 kr","Lørdag/søndag: fra 16 år 105 kr"]);
});
test("Andebu suppresses contradictory dimensions and water temperature, confirms school-calendar closure and clear public prices",()=>{
  const {sections:[s]}=get(ids[1]);
  assert.deepEqual(s.pools,[]);
  assert.equal(s.sources.poolMeasurements,undefined);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-01"),[]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06").map(x=>[x.start,x.end,x.restricted??false]),[[1020,1200,true]]);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-02-24"),[]);
  assert.equal(hoursFor(s,s.hours[0],"2027-03-19"),null);
  assert.equal(s.admission[0].prices[0],"Barn 0–18 år gratis");
  assert.ok(s.visit.notes.some(x=>x.includes("spriker")));
});
test("Bokemoa separates club public admission from municipal geometry and sauna, with unconfirmed holiday dates",()=>{
  const {sections:[s]}=get(ids[2]);
  assert.equal(s.pools[0].length,12.5);
  assert.deepEqual(s.pools[0].temperatureRangeApproximate,[26,28]);
  assert.match(s.pools[0].temperatureSource.url,/sandefjord\.kommune\.no/u);
  assert.match(s.admission[0].url,/stokkeil\.no/u);
  assert.match(s.amenities.sauna.guidance,/annenhver gang/u);
  assert.equal(hoursFor(s,s.hours[0],"2027-01-04"),null);
  assert.deepEqual(hoursFor(s,s.hours[0],"2027-01-06").map(x=>[x.start,x.end,x.restricted??false]),[[1020,1140,false],[1140,1200,true]]);
  assert.ok(hoursFor(s,s.hours[0],"2027-01-08")[0].restricted);
  assert.equal(hoursFor(s,s.hours[0],"2027-02-24"),null);
});

test("Andebu checks the independently published plain school calendar without demanding the pool's hidden accordion there",()=>{
  const base=norwegianFirstProgrammes.find(s=>s.id===ids[1]);
  const html='<title>Pool</title><article><div class="faq"><div class="divFaqSporsmal"><button class="js-toggle-faq-button" aria-expanded="false" aria-controls="faq_abc-123_svar_0">Åpningstider og priser</button></div><div class="divFaqSvar" aria-hidden="true" id="faq_abc-123_svar_0">Public schedule</div></div></article>';
  const calendar='<title>School calendar</title><main><p>First school day 5 January</p></main>';
  const spec={...base,proof:norwegianScheduleDocument(html,base).digest,extraProof:winterDocument(calendar).digest};
  const route=winterNorwegianPool(spec,date),source={url:base.url,checkedAt:date.toISOString()};
  assert.equal(route.parse(html,source,base.id,calendar).hours.length,1);
  assert.throws(()=>route.parse(html,source,base.id),/winter opening hours or published notices need review/u);
  assert.throws(()=>route.parse(html,source,base.id,calendar.replace("5 January","6 January")),/winter opening hours or published notices need review/u);
  assert.throws(()=>route.parse(html.replace("Public schedule","Changed schedule"),source,base.id,calendar),/winter opening hours or published notices need review/u);
});
