import {test} from "node:test";
import assert from "node:assert/strict";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2026-12-31T12:00:00Z";
test("Farum direct operator sauna and cafe do not imply wheelchair-accessible water entry",()=>{
  const id="dk-farum-svoemmehal",s={id,amenities:{},sources:{},visit:{notes:["Existing pool information"],links:[]}},
    rules=nordicVisitorReviews.get(id).filter(r=>r.checkedAt==="2026-12-31T10:13:00.000Z");
  assert.equal(rules.length,3);
  for(const r of rules)assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:at},true));
  assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.cafe.available,true);
  assert.equal(s.amenities.accessible,undefined);assert.deepEqual(s.visit.notes,["Existing pool information"]);
  assert.ok(s.visit.links.some(l=>l.title.includes("ingen bassinslift")));
});
test("Glostrup named current baby-swim offering does not claim particular available sessions",()=>{
  const id="dk-glostrup-svoemmehal",s={id,amenities:{},sources:{},visit:{notes:[],links:[]}},r=nordicVisitorReviews.get(id).find(r=>r.checkedAt==="2026-12-31T10:13:00.000Z");
  assert.ok(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:at},true));assert.equal(s.amenities.babysim.available,true);
  assert.ok(s.visit.links[0].title.includes("tjek ledige hold"));
});
