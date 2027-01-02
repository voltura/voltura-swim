import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T12:30:00Z";
for(const [id,key] of [["fi-konneveden-terapia-allas","hotTub"],["fi-kilon-uimahalli","divingTower"],["fi-luumaen-palvelukeskuksen-allasosasto","divingTower"]]){
 test(id+" exact named pool scope answers only "+key,async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
  const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.amenities?.[key]===false);assert.ok(e);
  applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
  const before=structuredClone(s);
  assert.ok((await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===key));
  assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,"2027-06-30");
  const reversed=structuredClone(s);if(before.amenities[key]===undefined)delete reversed.amenities[key];else reversed.amenities[key]=before.amenities[key];assert.deepEqual(reversed,before);
  assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===key));
  for(const [field,value] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["pools",[{name:"Other"}]],["poolCount",2]]){
   const next={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities[key]?.available??null,null);}
  const next=structuredClone(before);recordFinnishVisitorFacts(next,{...e,digest:"wrong"},at);assert.equal(next.amenities[key]?.available??null,null);
 });
}
