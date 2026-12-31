import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { marketInventoryDigest, validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
import { addReviewedVenues } from "../scripts/nordic-reviewed-sections.mjs";
import { nordicRoute } from "../scripts/nordic-routes.mjs";
import { hoursFor } from "../src/availability.ts";
import { nordicTicketReviews } from "../scripts/nordic-reviewed-tickets.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { assertNorwegianReplay, withoutLaterNorwegianAdditions } from "./helpers/norwegian-replay.mjs";

const ids=["no-revetal-svommehall","no-engerdal-svommehall","no-valer-ostfold-svommehall"];
const date=new Date("2026-12-31T10:10:00Z");
test("Three exact venue additions preserve the old national inventory and satisfy schema and review checks",()=>{
  validateMarketCatalogue("no",seed,true);
  const old=structuredClone(seed);old.facilities=old.facilities.filter(f=>f.id!=="no-brunla-svommehall"&&!ids.includes(f.id)&&!["no-haraldshallen-svommehall","no-fjord-line-hallen","no-kongsberg-svommehall","no-as-svommehall","no-nordby-svommehall","no-naerbo-symjehall","no-stampen-terapibasseng","no-enebakk-folkebad","no-skiptvet-folkebad","no-nesodden-folkebad","no-klepphallen-symjehall","no-rakkestad-folkebad","no-sandefjord-svommehall","no-andebu-svommehall","no-bokemoa-svommehall","no-moheia-bad","no-libadet","no-elvetangenbadet","no-bjorkebadet","no-vossabadet","no-smola-svommehall","no-eid-melhus-svommehall","no-lundamo-svommehall","no-roros-hotell-badeanlegg","no-snasa-svommebasseng","no-oppdal-kulturhus-badeanlegg","no-borkenes-svommehall","no-lillesand-svommehall","no-bomlo-symjehall","no-lundbadet","no-melkarn-svommehall","no-skjak-svommehall","no-dalebadet","no-ostersund-svommehall"].includes(f.id));
  old.facilities=withoutLaterNorwegianAdditions(old.facilities);
  assert.equal(marketInventoryDigest(old),"d796c3548d246dc77521f02b1bf813cecd4a9be57dc6d1be57ccb0f2fa5a9a2c");
  assertNorwegianReplay(old);
  const previous=structuredClone(old.facilities);
  assert.equal(addReviewedVenues(old,seed),true);
  assert.deepEqual(withoutLaterNorwegianAdditions(old.facilities.slice(0,previous.length)),previous);
  assert.equal(addReviewedVenues(old,seed),false);
  assert.equal(old.facilities.length,seed.facilities.length);
  assertNorwegianReplay(old);
  for(const id of ids){
    const f=old.facilities.find(x=>x.id===id),s=f.sections[0];
    assert.equal(s.sources.location.url.startsWith("https://ws.geonorge.no/adresser/v1/sok?"),true);
    assert.ok(s.location[0]>58&&s.location[0]<63);
    assert.equal(s.amenities.accessible,undefined);
    assert.equal(new Set(old.facilities.filter(x=>x.municipalityCode===f.municipalityCode).map(x=>x.id)).size,old.facilities.filter(x=>x.municipalityCode===f.municipalityCode).length);
  }
  assert.equal(seed.coverage.find(x=>x.municipalityCode==="3114").status,"in review");
  assert.equal(seed.coverage.find(x=>x.municipalityCode==="3425").status,"in review");
});

for(const id of ids) test(id+" exact January ownership and safe holiday windows",()=>{
  const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0];
  const route=nordicRoute("no",f,date);
  assert.ok(route?.norwegian?.matches(f,s));
  assert.ok(route.norwegian.extraUrl);
  const read=d=>hoursFor(s,s.hours[0],d);
  assert.deepEqual(read("2026-12-31"),[]);
  assert.deepEqual(read("2027-01-03"),[]);
  if(id==="no-engerdal-svommehall"){
    assert.deepEqual(read("2027-01-04").map(x=>[x.start,x.end,x.restricted??false]),[[1080,1140,true],[1140,1260,false]]);
    assert.deepEqual(read("2027-01-06").map(x=>[x.start,x.end]),[[1140,1260]]);
  }else{
    assert.deepEqual(read("2027-01-04"),[]);
    assert.deepEqual(read("2027-01-05").map(x=>[x.start,x.end]),[[1020,1200]]);
  }
  assert.equal(read("2027-02-01"),null);
  assert.equal(s.hours[0].facilityOnly,true);
  assert.equal(s.hours.some(h=>h.kind==="entry"),false);
  for(const mutation of [
    (f,_s)=>{f.operator="Another operator";},
    (f,s)=>{s.address="Another address";},
    (f,s)=>{s.location=[60,11];},
    (f,s)=>{s.hours[0].week[1]=[]; if(id==="no-engerdal-svommehall")s.hours[0].week[0]=[];},
  ]){
    const other=structuredClone(f);mutation(other,other.sections[0]);
    assert.equal(route.norwegian.matches(other,other.sections[0]),false);
  }
});

test("Revetal future tariff gated by Oslo midnight; Engerdal and Våler tariff scopes already valid",()=>{
  const f=seed.facilities.find(x=>x.id===ids[0]),rule=nordicTicketReviews.get(ids[0])[0];
  assert.equal(f.sections[0].admission,undefined);
  assert.ok(!nordicReviewedArticles("no",f,"2026-12-31T22:59:59Z",true).some(p=>p.rules.includes(rule)));
  assert.ok(nordicReviewedArticles("no",f,"2026-12-31T23:00:00Z",true).some(p=>p.rules.includes(rule)));
  assert.deepEqual(seed.facilities.find(x=>x.id===ids[1]).sections[0].admission[0].prices,["Voksen 132 kr","Barn 94 kr"]);
  assert.deepEqual(seed.facilities.find(x=>x.id===ids[2]).sections[0].admission[0].prices,["Voksen 120 kr","Barn 60 kr"]);
});
