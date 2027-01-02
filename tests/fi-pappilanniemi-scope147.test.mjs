import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T12:00:00Z";
for(const id of ["fi-pappilanniemen-avantouintipaikka-hattula"])test("Exact current detached municipal or operator sauna rooms: "+id,async()=>{
 const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.checkedAt==="2027-01-02T08:17:00.000Z");
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 // Published legacy section still has no address; the current operator's other buildings are excluded.
 s.address="Pappilanniementie 7, 13880 Hattula";const before=structuredClone(s),keys=Object.keys(e.amenities);
 const q=(await collectionHealth(cat,new Date(at))).queue;for(const key of keys)assert.ok(q.some(v=>v.section===id&&v.field===key));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));const reversed=structuredClone(s);
 for(const key of keys){assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,e.negativeProofThrough);if(before.amenities[key]===undefined)delete reversed.amenities[key];else reversed.amenities[key]=before.amenities[key];}
 assert.deepEqual(reversed,before);const after=(await collectionHealth(cat,new Date(at))).queue;for(const key of keys)assert.ok(!after.some(v=>v.section===id&&v.field===key));
 for(const [field,v] of [["id","other"],["address","other"],["environment","indoor"],["website","https://example.org"],["reservationOnly",true],["pools",[{name:"Other"}]]]){
 const next={...structuredClone(before),[field]:v};recordFinnishVisitorFacts(next,e,at);for(const key of keys)assert.equal(next.amenities[key]?.available??null,null);}
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
});
