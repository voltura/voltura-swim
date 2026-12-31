import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyDalenLocation, correctedDalenDestination } from "../scripts/norwegian-reviewed-location.mjs";
import { lillestromVenue } from "../scripts/norwegian-lillestrom-folkebad.mjs";
import { matchesNordicReviewPin } from "../scripts/nordic-review-destination.mjs";
import { norwegianTariffFingerprint } from "../scripts/norwegian-reviewed-admission.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { swimOrganiserPages } from "../scripts/swim-organisers.mjs";

const id="no-dalen-svommehall",oldAddress="Kinnveien 56, 1903 Gan",oldPoint=[59.8765615,11.2199557],
  at="2026-12-31T14:00:00Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
function old(){
  const f=get(),s=f.sections[0];s.address=oldAddress;s.location=[...oldPoint];delete s.sources.location;
  return f;
}
const entry=f=>({facility:f,section:f.sections[0]});
test("Dalen location migration updates only its known erroneous third-party address coordinates",()=>{
  const f=old(),s=f.sections[0],verified=get();
  assert.equal(applyDalenLocation(f,s,entry(verified),"2026-12-31T12:13:59Z"),false);
  for(const edit of [x=>{x.operator="Other"},x=>{x.sections[0].address="Other"},x=>{x.sections[0].location=[60,11]},
    x=>{x.sections[0].sources.location={url:x.sections[0].website,checkedAt:at}}]){
    const other=old();edit(other);assert.equal(applyDalenLocation(other,other.sections[0],entry(verified),at),false);
  }
  assert.equal(applyDalenLocation(f,s,entry(verified),at),true);
  assert.deepEqual(s.location,[59.876773149930244,11.218512569537264]);
  assert.equal(s.address,"Dalheimveien 55, 1903 Gan");
  assert.deepEqual(s,verified.sections[0]);
  assert.equal(applyDalenLocation(f,s,entry(verified),at),false);
});
test("Dalen's corrected physical pin preserves old evidence and schedules without widening to unrelated venues",()=>{
  const f=get(),prior=old(),s=f.sections[0],pin=[f.name,f.operator,f.municipalityCode,s.name,oldAddress,s.environment,false];
  assert.ok(correctedDalenDestination(f,s,oldAddress));
  assert.ok(matchesNordicReviewPin(f,s,pin));
  assert.equal(lillestromVenue("no",f,s),"d");
  const pages=nordicReviewedArticles("no",f,at,true);
  assert.deepEqual(pages,nordicReviewedArticles("no",prior,at,true));
  assert.deepEqual(swimOrganiserPages(f,s,"2026-12-31"),swimOrganiserPages(prior,prior.sections[0],"2026-12-31"));
  const html="<main>kr 20,- <del>kr 40,-</del> kr 30,- <del>kr 60,-</del> kr 70,- <del>kr 130,-</del></main>";
  assert.equal(norwegianTariffFingerprint(f,html).offer,norwegianTariffFingerprint(prior,html).offer);
  s.location=[59,11];assert.equal(matchesNordicReviewPin(f,s,pin),false);
  assert.equal(lillestromVenue("no",f,s),undefined);
  assert.notEqual(norwegianTariffFingerprint(f,html).offer,norwegianTariffFingerprint(prior,html).offer);
});
test("The reviewed-seed publisher repairs the old live Dalen before its tariff identity check",()=>{
  const candidate={...seed,facilities:[old()]},reviewed={...seed,facilities:[get()]};
  const s=candidate.facilities[0].sections[0],prior=structuredClone(s.admission);
  assert.equal(applyReviewedSections(candidate,reviewed,at),true);
  assert.equal(s.address,"Dalheimveien 55, 1903 Gan");
  assert.deepEqual(s.admission,prior);
});
