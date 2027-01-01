import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyFyresdalLocation,correctedFyresdalDestination } from "../scripts/norwegian-reviewed-location.mjs";
import { matchesNordicReviewPin } from "../scripts/nordic-review-destination.mjs";
import { norwegianTariffFingerprint } from "../scripts/norwegian-reviewed-admission.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { swimOrganiserPages } from "../scripts/swim-organisers.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";
const id="no-fyresdal-symjehall",oldAddress="Klokkarhamaren 6, 3870 Fyresdal",oldPoint=[59.1829365,8.0850892],
  newAddress="Fyresdalsvegen 2235, 3870 Fyresdal",newPoint=[59.18646025590251,8.08797552334578],at="2027-01-01T00:46:00Z";
const proof={url:"https://ws.geonorge.no/adresser/v1/sok?sok=Fyresdalsvegen%202235&kommunenummer=4032&treffPerSide=10",checkedAt:"2027-01-01T00:44:53.974Z"};
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id)),entry=f=>({facility:f,section:f.sections[0]});
test("Fyresdal corrects municipal headquarters address only for exact old pool",()=>{
  const f=get(),s=f.sections[0],reference=get();
  assert.equal(s.address,oldAddress);assert.deepEqual(s.location,oldPoint);assert.equal(s.sources.location,undefined);
  assert.equal(applyFyresdalLocation(f,s,entry(reference),"2027-01-01T00:44:53.973Z"),false);
  for(const edit of [x=>{x.operator="Other"},x=>{x.sections[0].address="Other"},x=>{x.sections[0].location=[60,11]},
    x=>{x.sections[0].sources.location={url:x.sections[0].website,checkedAt:at}}]){
    const other=get();edit(other);assert.equal(applyFyresdalLocation(other,other.sections[0],entry(reference),at),false);
  }
  assert.ok(applyFyresdalLocation(f,s,entry(reference),at));
  const expected=get();Object.assign(expected.sections[0],{address:newAddress,location:newPoint});
  expected.sections[0].sources.location=proof;
  assert.deepEqual(f,expected);assert.equal(applyFyresdalLocation(f,s,entry(reference),at),false);
  assert.ok(correctedFyresdalDestination(f,s,oldAddress));
  const pin=[f.name,f.operator,f.municipalityCode,s.name,oldAddress,s.environment,false];
  assert.ok(matchesNordicReviewPin(f,s,pin));
  assert.deepEqual(nordicReviewedArticles("no",f,at,true),nordicReviewedArticles("no",reference,at,true));
  assert.deepEqual(swimOrganiserPages(f,s,"2027-01-01"),swimOrganiserPages(reference,reference.sections[0],"2027-01-01"));
  const html="<main>Symjehall</main>";
  assert.equal(norwegianTariffFingerprint(f,html).offer,norwegianTariffFingerprint(reference,html).offer);
  s.location=[59,11];assert.equal(matchesNordicReviewPin(f,s,pin),false);
  assert.notEqual(norwegianTariffFingerprint(f,html).offer,norwegianTariffFingerprint(reference,html).offer);
});
test("Reviewed publisher preserves Fyresdal owner and admission rows while repairing address",()=>{
  const candidate={...seed,facilities:[get()]},reference={...seed,facilities:[get()]};
  const s=candidate.facilities[0].sections[0],prior=structuredClone(s);
  assert.equal(applyReviewedSections(candidate,reference,at),true);
  prior.address=newAddress;prior.location=newPoint;prior.sources.location=proof;
  assert.deepEqual(s,prior);
  const full=structuredClone(seed);full.facilities=full.facilities.map(f=>f.id===id?candidate.facilities[0]:f);
  validateMarketCatalogue("no",full,true);
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual published Fyresdal accepts only the confirmed location correction",()=>{
  const catalogue=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"));
  const facility=catalogue.facilities.find(f=>f.id===id),s=facility.sections[0],prior=structuredClone(facility);
  assert.ok(applyFyresdalLocation(facility,s,entry(get()),at));
  Object.assign(prior.sections[0],{address:newAddress,location:newPoint});prior.sections[0].sources.location=proof;
  assert.deepEqual(facility,prior);validateMarketCatalogue("no",catalogue,true);
});
