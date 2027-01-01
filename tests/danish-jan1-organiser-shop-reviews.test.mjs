import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { danishTicketReviews } from "../scripts/danish-ticket-reviews.mjs";
import { applyNordicTicketReview } from "../scripts/nordic-reviewed-tickets.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const seed = JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const at = "2026-12-31T23:51:00Z";
const rows = [
  ["dk-kongeaabadet","babysim",true],
  ["dk-fladsaa-svoemmehal","babysim",true],
  ["dk-struer-svoemmehal","babysim",true],
  ["dk-vandhalla","babysim",true],
  ["dk-fyrtaarn-tommerup-svoemmehal","babysim",true],
  ["dk-munkebo-idraetscenter","babysim",true],
  ["dk-jesperhus","classes",true],
  ["dk-vandhalla","classes",true],
  ["dk-ulfborg-svoemmehal","babysim",true],
  ["dk-snejbjerg-svoemmehal","classes",true],
  ["dk-jyllinge-svoemmehal","classes",false],
  ["dk-jyllinge-svoemmehal","babysim",false],
];
const rules = rows.map(([id,key]) => swimOrganiserReviews.find(r => r.sectionId === id && r.key === key &&
  r.checkedAt.startsWith("2026-12-31T23:")));
assert.ok(rules.every(Boolean));
const { refreshNordicSwimOrganisers: refresh } = swimOrganiserCollector(rules);
const noFetch = () => assert.fail("Reviewed seeding must not download");
function getSection(c,id) { return c.facilities.find(f => f.id === id).sections[0]; }
function candidate() {
  const c=structuredClone(seed);
  for(const [id,key] of rows)getSection(c,id).amenities[key]={available:null};
  // Existing one-way reviewed entrance address, not a navigation pin change.
  getSection(c,"dk-snejbjerg-svoemmehal").address="Skolesvinget 1, 7400 Herning";
  return c;
}
const run=(candidate,checkedAt=at)=>refresh({candidate,reviewedSeed:seed,checkedAt,
  canStartSource:()=>false,sharedDownload:noFetch,report:noFetch});

test("December 31 evening reviews seed exact published 2027 club offerings without public timetable changes", async()=>{
  const c=candidate(),prior=structuredClone(c);
  assert.equal(await run(c,"2026-12-31T23:30:00Z"),false);
  assert.deepEqual(c,prior);
  assert.equal(await run(c),true);
  for(const [id,key,available] of rows){
    const rule=rules.find(r=>r.sectionId===id&&r.key===key);
    const s=getSection(c,id);
    assert.deepEqual(s.amenities[key],{available,source:{url:rule.url,checkedAt:rule.checkedAt},
      validTo:rule.validTo,...(rule.guidance&&{guidance:rule.guidance})});
    assert.deepEqual(s.hours,getSection(prior,id).hours);
    s.amenities[key]=getSection(prior,id).amenities[key];
  }
  assert.deepEqual(c,prior);
});
test("date expiry, venue guard and independently sourced positive/negative filters are preserved",async()=>{
  const c=candidate();
  const konge=getSection(c,"dk-kongeaabadet");konge.address="Wrong hall";
  const jq=getSection(c,"dk-jyllinge-svoemmehal");const active={available:true,source:{url:"https://jyllingehallerne.dk/aabningstider/",checkedAt:at}};
  jq.amenities.babysim=active;
  const struer=getSection(c,"dk-struer-svoemmehal");
  assert.equal(await run(c),true);
  assert.deepEqual(konge.amenities.babysim,{available:null});
  assert.deepEqual(jq.amenities.babysim,active);
  assert.equal(struer.amenities.babysim.available,true);
  await run(c,"2027-06-26T22:15:00Z");
  assert.deepEqual(struer.amenities.babysim,{available:null});
});
test("the temporarily paused class and babyswim entries satisfy catalogue schema",async()=>{
  const c=candidate();await run(c);assert.ok(isCatalogue(c));
});
test("the new Køge shop offer is independent, replaces no other tariff and does not backdate",()=>{
  const id="dk-koege-svoemmeland", f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];
  const entry={facility:seed.facilities.find(f=>f.id===id),section:getSection(seed,id)};
  const rule=danishTicketReviews.find(r=>r.url==="https://shop.svoemmeland.dk/DK/heldagsbillet-ferietid");
  s.admission=[];const previous=structuredClone(s);
  assert.equal(applyNordicTicketReview("dk",f,s,entry,"2026-12-31T23:30:00Z"),false);
  assert.deepEqual(s,previous);
  assert.equal(applyNordicTicketReview("dk",f,s,entry,at),true);
  assert.deepEqual(s.admission,[{url:rule.url,checkedAt:rule.checkedAt,...rule.offer}]);
  assert.match(s.admission[0].scope,/ferietid eller weekend/u);
  assert.deepEqual(s.hours,previous.hours);
  s.admission=[{...s.admission[0],url:"https://svoemmeland.dk/priser",prices:["Other independently verified tariff"]}];
  const independent=structuredClone(s.admission);
  assert.equal(applyNordicTicketReview("dk",f,s,entry,at),false);
  assert.deepEqual(s.admission,independent);
});
