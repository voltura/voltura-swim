import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T12:30:00Z";
for(const [id,keys,available] of [["fi-palojarven-sauna-vihti",["gym","hotTub"],false],["fi-savusauna-alavieska",["gym","cafe"],false],["fi-apian-sauna-valkeakoski",["divingTower"],true]]){
 test(id+" exact named visitor service scope",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
  const r=finnishVisitorReviews.find(r=>r.section===id&&r.address===(s.address??null)&&r.entries.some(e=>keys.some(k=>e.amenities?.[k]===available)));assert.ok(r);
  const entries=r.entries.filter(e=>keys.some(k=>e.amenities?.[k]===available));
  applyFinnishVisitorFacts(cat,"2027-01-02T08:35:24.000Z");
  const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
  for(const e of entries)assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,available);
  const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
  const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
  for(const [field,value] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["pools",[{name:"Other"}]],["location",[0,0]]]){
   const next={...structuredClone(before),[field]:value};for(const e of entries)recordFinnishVisitorFacts(next,e,at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null);}
 });
}
