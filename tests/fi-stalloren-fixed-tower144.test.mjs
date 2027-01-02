import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-stallorenin-avantouintipaikka-raasepori",r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.scoped125Positive);
const at="2027-01-02T10:30:00Z";
test("Stallören exact current physical tower is distinct from winter operation",async()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="divingTower"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.match(s.amenities.divingTower.note,/ei talvikäyttöä/);
 assert.deepEqual({...s,amenities:{...s.amenities,divingTower:before.amenities.divingTower}},before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="divingTower"));
 assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field==="divingTower"));
 for(const [field,value] of [["location",[0,0]],["id","other"],["address","other"],["environment","indoor"],["website","https://example.org"],["pools",[{name:"Other"}]]]){
 const next={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities.divingTower.available,null);}
 const wrong=structuredClone(before);wrong.sources.facts.url="https://example.org/";assert.equal(recordFinnishVisitorFacts(wrong,e,at),false);
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
});
