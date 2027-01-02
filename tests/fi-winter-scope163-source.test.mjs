import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi163SourceReviews} from "../scripts/fi-winter-scope163-source.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T15:35:00Z";
const ids=[...new Set(fi163SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch163 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id),cat={...catalogue,facilities:[f]};
  const entries=fi163SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries).filter((e,i,a)=>a.findIndex(v=>v.digest===e.digest&&v.sectionId===e.sectionId)===i);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T15:00:00.000Z");
  const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(q.some(v=>v.section===id&&v.field===k),k);
  for(const e of entries)assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));for(const k of keys)assert.equal(s.amenities[k].available,fields[k],k);
  const reversed=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete reversed.amenities[k];else reversed.amenities[k]=before.amenities[k];}assert.deepEqual(reversed,before);
  const after=(await collectionHealth(cat,new Date(at))).queue;for(const k of keys)assert.ok(!after.some(v=>v.section===id&&v.field===k),k);
  for(const [field,value] of [["id","other"],["address","other"],["environment","other"],["website","https://example.org"],["reservationOnly",!before.reservationOnly],["pools",[{name:"Other"}]],["poolCount",2],["location",[0,0]],["sources",{facts:{url:"https://example.org"}}]]){
   const next={...structuredClone(before),[field]:value};for(const e of entries)recordFinnishVisitorFacts(next,e,at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,`${field}:${k}`);}
  const next=structuredClone(before);for(const e of entries)recordFinnishVisitorFacts(next,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(next.amenities[k]?.available??null,null,k);
  const replay=structuredClone(f);for(const k of keys){if(before.amenities[k]===undefined)delete replay.sections.find(s=>s.id===id).amenities[k];else replay.sections.find(s=>s.id===id).amenities[k]=structuredClone(before.amenities[k]);}const fresh={...catalogue,facilities:[replay]};applyFinnishVisitorFacts(fresh,at);for(const k of keys)assert.equal(replay.sections.find(s=>s.id===id).amenities[k].available,fields[k],k);
 });
}test("Joensuun Jääkarhut natural variable winter opening remains a visitor note, not a manufactured basin",async()=>{
 const id="fi-joensuun-jaakarhut-joensuu",f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,at);const s=f.sections.find(s=>s.id===id);
 assert.deepEqual(s.pools,[]);assert.equal(s.poolCount,undefined);assert.equal(s.sources.poolMeasurements,undefined);
 assert.match(s.amenities.accessible.note,/4 × 10 m/);assert.match(s.amenities.accessible.note,/1–2 m/);assert.equal(s.amenities.accessible.validTo,"2027-05-31");
 const q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="dimensions"));
});
