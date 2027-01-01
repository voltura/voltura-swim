import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T20:00:00Z",rule=finnishVisitorReviews.find(r=>r.section==="fi-arctic-sauna-world"),entry=rule.entries[0];
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===rule.section));
test("Arctic Sauna World winter ice hole is a scoped note, no guessed length or accessibility",()=>{
  const f=seed(),s=f.sections[0],cat={...catalogue,facilities:[f]},before=structuredClone(s);
  assert.ok(applyFinnishVisitorFacts(cat,now));
  assert.ok(s.visit.notes.includes(entry.scopedNote));
  assert.deepEqual(s.amenities,before.amenities);
  assert.deepEqual(s.pools,before.pools);
  const c=structuredClone(s);c.visit=before.visit;assert.deepEqual(c,before);
  assert.ok(isCatalogue(cat));assert.ok(!applyFinnishVisitorFacts(cat,now));
  const pages=finnishVisitorPages("fi",f,now,true).filter(p=>p.entry===entry);
  assert.equal(pages.length,1);assert.deepEqual(pages[0].keys,["visitor"]);
  assert.match(entry.scopedNote,/15 m/);assert.match(entry.scopedNote,/noin 1,5 m/);
});
test("Arctic Sauna World Muonio note cannot move to another section or address",()=>{
  const f=seed();f.sections[0].address="Other";const before=structuredClone(f);
  assert.ok(!applyFinnishVisitorFacts({...catalogue,facilities:[f]},now));assert.deepEqual(f,before);
});
