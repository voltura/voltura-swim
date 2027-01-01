import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-seinajoen-uimahalli",at="2027-01-01T16:48:00Z";
const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.namedPhysicalInventory);
test("Seinäjoki missing named cold basin is appended with no invented dimensions or temperatures",async()=>{
 const original=structuredClone(s),old=await collectionHealth(cat,new Date(at));
 recordFinnishVisitorFacts(s,e,e.checkedAt);
 assert.deepEqual(s.pools.slice(0,-1),original.pools);
 assert.deepEqual(s.pools.at(-1),{name:"Kylmäallas",kind:"leisure"});
 assert.deepEqual(s.sources.poolMeasurements,original.sources.poolMeasurements);
 recordFinnishVisitorFacts(s,e,e.checkedAt);
 assert.equal(s.pools.length,original.pools.length+1);
 applyFinnishVisitorFacts(cat,at);
 assert.ok(isCatalogue(cat));assert.equal(s.amenities.hotTub.available,false);
 const next=await collectionHealth(cat,new Date(at));
 assert.ok(!next.queue.some(q=>!old.queue.some(p=>p.section===q.section&&p.field===q.field)));
 for(const mutate of [(s)=>{s.pools[0].length=50;},(s)=>{s.address="Other address";},(s)=>{s.website="https://example.com/other";}]){
  const modified=structuredClone(original);mutate(modified);recordFinnishVisitorFacts(modified,e,e.checkedAt);
  assert.equal(modified.pools.length,original.pools.length);
 }
});
