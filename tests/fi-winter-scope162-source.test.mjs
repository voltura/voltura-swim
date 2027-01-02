import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi162SourceReviews} from "../scripts/fi-winter-scope162-source.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T15:10:00Z";
const ids=[...new Set(fi162SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch162 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id),cat={...catalogue,facilities:[f]};
  const entries=fi162SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries).filter((e,i,a)=>a.findIndex(v=>v.digest===e.digest&&v.sectionId===e.sectionId)===i);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T14:44:00.000Z");
  const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
  for(const e of entries)assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,fields[k],k);
  const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
  const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
  for(const [field,value] of [["id","other"],["address","other"],["environment","other"],["website","https://example.org"],["reservationOnly",!before.reservationOnly],["pools",[{name:"Other"}]],["poolCount",2],["location",[0,0]],["sources",{facts:{url:"https://example.org"}}]]){
   const next={...structuredClone(before),[field]:value};for(const e of entries)recordFinnishVisitorFacts(next,e,at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,`${field}:${k}`);}
  const next=structuredClone(before);for(const e of entries)recordFinnishVisitorFacts(next,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,k);
  const replay=structuredClone(f);for(const k of keys){if(before.amenities[k]===undefined)delete replay.sections.find(s=>s.id===id).amenities[k];else replay.sections.find(s=>s.id===id).amenities[k]=structuredClone(before.amenities[k]);}const fresh={...catalogue,facilities:[replay]};applyFinnishVisitorFacts(fresh,at);for(const k of keys)assert.equal(replay.sections.find(s=>s.id===id).amenities[k].available,fields[k],k);
 });
}
test("Vesaniemi exact rental lounge and inaccessible present sauna preserve public season and previous proof",async()=>{
 const id="fi-vesaniemen-avantosauna-kangasala",rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,1);assert.ok(rows[0].entries.some(e=>e.scoped109Amenity));assert.equal(rows[0].entries.filter(e=>e.scoped162Source).length,2);
 const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,at);const s=f.sections.find(s=>s.id===id);
 assert.equal(s.amenities.accessible.validTo,"2027-05-14");assert.equal(s.amenities.relaxArea.validTo,"2027-06-30");assert.match(s.amenities.relaxArea.note,/vuokrata/);
 const after=await collectionHealth(cat,new Date("2027-05-15T12:00:00Z"));assert.ok(after.queue.some(q=>q.section===id&&q.field==="accessible"));assert.ok(!after.queue.some(q=>q.section===id&&q.field==="relaxArea"));
});
