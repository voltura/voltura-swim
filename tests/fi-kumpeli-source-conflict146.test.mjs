import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kumpeli-spa",now="2027-01-02T11:30:00Z";
test("Kumpeli dated conflicting current owner prices and times add guidance only",()=>{
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...seed,facilities:[f]};
  applyFinnishVisitorFacts(cat,"2027-01-02T07:35:14.500Z");
  const before=structuredClone(s),e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.scopedNote?.includes("2.1.2027"));
  assert.ok(e&&!e.digest);assert.ok(applyFinnishVisitorFacts(cat,now));
  assert.ok(s.visit.notes.includes(e.scopedNote));assert.deepEqual(s.visit.notes,[...before.visit.notes,e.scopedNote]);
  assert.deepEqual(s.visit.links,[...before.visit.links,{title:"Käyntitiedot",url:e.url}]);
  assert.deepEqual({...s,visit:before.visit},before);
  assert.ok(!finnishVisitorPages("fi",f,now,true).some(p=>p.entry===e));
  assert.ok(!applyFinnishVisitorFacts(cat,now));assert.ok(isCatalogue(cat));
});
