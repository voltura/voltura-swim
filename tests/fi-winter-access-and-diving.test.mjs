import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import { swimOrganiserCollector } from "../scripts/swim-organisers.mjs";
import { swimOrganiserReviews } from "../scripts/swim-organisers-reviewed.mjs";
import { documentedAmenity } from "../src/model.ts";
import { applyFinnishVisitorFacts } from "../scripts/fi-visitor-facts.mjs";
import { finnishVisitorPages } from "../scripts/fi-visitor-pages.mjs";

const at = "2027-01-01T05:30:00Z";
const noDownload = async () => assert.fail("Unexpected download");
function getFacility(id) { return structuredClone(seed.facilities.find(f=>f.id===id)); }

test("Arctic Forest's winter age restriction is exact and expires",async()=>{
  const id="fi-arctic-forest-spa-rovaniemi", f=getFacility(id), s=f.sections[0];
  const rule=swimOrganiserReviews.find(r=>r.sectionId===id&&r.checkedAt.startsWith("2027-01-01T05:19"));
  assert.ok(rule);
  const c=swimOrganiserCollector([rule]);
  const candidate={market:"fi",facilities:[f]}, reviewedSeed=structuredClone(candidate);
  const args={candidate,reviewedSeed,checkedAt:at,sharedDownload:noDownload,canStartSource:()=>false,report:assert.fail};
  assert.equal(await c.refreshNordicSwimOrganisers(args),true);
  assert.equal(s.amenities.babysim.available,false);
  assert.equal(s.amenities.babysim.source.checkedAt,rule.checkedAt);
  assert.equal(documentedAmenity(s,"babysim","2027-03-15").available,false);
  assert.equal(documentedAmenity(s,"babysim","2027-03-16").available,null);
  assert.deepEqual(c.swimOrganiserPages(f,{...s,address:"Other address"},"2027-01-01"),[]);
  await c.refreshNordicSwimOrganisers({...args,checkedAt:"2027-03-16T05:30:00Z"});
  assert.deepEqual(s.amenities.babysim,{available:null});
});
test("Monninkylä's exact municipal summer tower is a physical amenity only",()=>{
  const f=getFacility("fi-monninkylan-maauimala"),s=f.sections[0],candidate={market:"fi",facilities:[f]};
  const old=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts(candidate,at),true);
  assert.equal(s.amenities.divingTower.available,true);
  assert.match(s.amenities.divingTower.note,/kesäkauden/);
  assert.equal(s.amenities.cafe.available,old.amenities.cafe.available);
  for(const key of ["hours","schedules","admission"])assert.deepEqual(s[key],old[key]);
  assert.deepEqual(s.pools,[...old.pools,{name:"Lastenallas",kind:"leisure"}]);
  assert.deepEqual(s.sources.poolMeasurements,{url:"https://askola.fi/visitaskola/luontoon/uimaan/",checkedAt:"2027-01-01T05:23:06.383Z"});
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.keys.includes("divingTower")&&p.url==="https://askola.fi/visitaskola/luontoon/uimaan/"));
  const wrong=getFacility(f.id);wrong.sections[0].address="Other street";
  assert.equal(applyFinnishVisitorFacts({market:"fi",facilities:[wrong]},at),false);
});
test("Vasatokka's shared fireplace lounge does not imply a café or wheelchair bathing access",()=>{
  const f=getFacility("fi-vasatokan-avantosauna-inari"),s=f.sections[0],candidate={market:"fi",facilities:[f]};
  const old=structuredClone(s);
  assert.equal(applyFinnishVisitorFacts(candidate,at),true);
  assert.equal(s.amenities.relaxArea.available,true);
  assert.match(s.amenities.relaxArea.note,/takkatupa/);
  assert.deepEqual(s.amenities.accessible,old.amenities.accessible);
  assert.deepEqual(s.amenities.cafe,old.amenities.cafe);
  assert.deepEqual(s.hours,old.hours);
});
