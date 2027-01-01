import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
// Observe this exact 120 correction before independently reviewed
// pool inventories from 121 can take effect.
const now="2027-01-01T20:20:00Z";
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id==="fi-regatta-spa"));
const r=finnishVisitorReviews.find(r=>r.section==="fi-regatta-spa").entries.find(e=>e.withdrawRegattaTerraceCafe);
test("Regatta pool terrace drinks do not establish dedicated cafe; preserve restricted gym and separate dining",async()=>{
  const f=seed(),s=f.sections[0],cat={...catalogue,facilities:[f]};
  const before=structuredClone(s);
  assert.ok(applyFinnishVisitorFacts(cat,now));
  assert.equal(s.amenities.cafe.available,null);assert.match(s.amenities.cafe.note,/näköalaterassilla tarjoillaan juomia/u);
  assert.match(s.amenities.cafe.note,/Torikatu 2/u);assert.match(s.amenities.cafe.note,/Merikatu 2/u);
  assert.ok(s.visit.notes.includes(s.amenities.cafe.note));
  assert.ok(s.visit.links.some(l=>l.url===r.url));
  assert.deepEqual(s.amenities.gym,before.amenities.gym);assert.deepEqual(s.pools,before.pools);
  assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="cafe"));
  assert.ok(isCatalogue(cat));assert.ok(!applyFinnishVisitorFacts(cat,now));
});
test("Regatta exact old cafe receipt and venue only; newer or independent proof survives",()=>{
  for(const modify of [
    (f,s)=>s.address="Other address",
    (f)=>f.operator="Different",
    (f,s)=>s.amenities.cafe.source.checkedAt=now,
    (f,s)=>s.amenities.cafe.source.url="https://other.example/",
    (f,s)=>s.amenities.cafe.note="Dedicated cafe",
    (f,s)=>s.amenities.cafe.guidance="Independent cafe proof",
    (f,s)=>s.amenities.cafe.available=false,
  ]){
    const f=seed(),s=f.sections[0],cat={...catalogue,facilities:[f]};
    modify(f,s);const before=structuredClone(s.amenities.cafe);
    applyFinnishVisitorFacts(cat,now);
    assert.deepEqual(s.amenities.cafe,before);
  }
  const f=seed(),s=f.sections[0],cat={...catalogue,facilities:[f]},before=structuredClone(s.amenities.cafe);
  applyFinnishVisitorFacts(cat,"2027-01-01T20:00:00Z");
  assert.deepEqual(s.amenities.cafe,before);
});
