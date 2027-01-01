import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const specs=[
 ["fi-huittisten-uimahalli",["Kahluuallas"]],
 ["fi-hollolan-uimahalli",["Kaariallas","Kylmäallas"]],
 ["fi-suonenjoen-uimahalli",["Monitoimiallas","Kylmäallas"]],
 ["fi-oriveden-uimahalli",["Kylmävesiallas"]],
 ["fi-outokummun-uimahalli",["Kylmäallas"]],
];
test("Exact separately named omitted basins are restored without invented dimensions or temperatures",()=>{
 for(const [id,names] of specs){
  const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.namedPhysicalInventory&&e.checkedAt>="2027-01-01T15:38");
  const w=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false&&e.checkedAt>="2027-01-01T15:38");
  const before=structuredClone(s);
  applyFinnishVisitorFacts(cat,"2027-01-01T16:05:00Z");
  assert.ok(isCatalogue(cat),id);
  assert.deepEqual(s.pools.slice(0,before.pools.length),before.pools,id);
  assert.deepEqual(s.pools.slice(before.pools.length),names.map(name=>({name,kind:"leisure"})),id);
  assert.deepEqual(s.sources.poolMeasurements,before.sources.poolMeasurements,id);
  assert.equal(s.amenities.hotTub.available,false,id);
  recordFinnishVisitorFacts(s,e,e.checkedAt);
  assert.equal(s.pools.length,before.pools.length+names.length,id);
  // A later matching review of the separate-whirlpool fact still works
  // with precisely these already authenticated extra named basins.
  s.amenities.hotTub={available:null};
  recordFinnishVisitorFacts(s,w,w.checkedAt);
  assert.equal(s.amenities.hotTub.available,false,id);
  const changed=structuredClone(before);changed.pools[0].length+=1;
  recordFinnishVisitorFacts(changed,e,e.checkedAt);
  assert.equal(changed.pools.length,before.pools.length,id);
 }
});
