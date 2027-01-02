import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-satamosaaren-laiturin-sauna-lappeenranta",keys=["gym","hotTub","cafe"],at="2027-01-02T12:30:00Z";
test("separately named Laiturin sauna inventory answers only its own three amenities",async()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.amenities?.gym===false);assert.ok(e);
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,false);
 const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
 const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
 for(const [field,value] of [["id","fi-satamosaaren-sauna-lappeenranta"],["address","other"],["environment","outdoor"],["website","https://example.org"],["pools",[{name:"Other"}]],["location",[0,0]]]){
  const n={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(n,e,at);for(const k of keys)assert.equal(n.amenities[k]?.available??null,null);}
});
