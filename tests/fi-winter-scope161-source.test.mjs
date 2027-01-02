import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi161SourceReviews} from "../scripts/fi-winter-scope161-source.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T14:45:00Z";
const ids=[...new Set(fi161SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch161 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id),cat={...catalogue,facilities:[f]};
  const entries=fi161SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries).filter((e,i,a)=>a.findIndex(v=>v.digest===e.digest&&v.sectionId===e.sectionId)===i);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T14:10:00.000Z");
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

test("Viilu maintains historical identity and date-bound scope without changing accessibility",async()=>{
 const id="fi-sataman-viilu-sauna-jyvaskyla",rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.filter(r=>r.address==="Satamakatu 10, 40100 Jyväskylä").length,1);assert.ok(rows.some(r=>r.address===null));assert.equal(rows.flatMap(r=>r.entries).filter(e=>e.scoped161Source).length,1);
 const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]};applyFinnishVisitorFacts(cat,"2027-01-02T14:10:00Z");
 const s=f.sections.find(s=>s.id===id),prior=structuredClone(s.amenities.accessible);applyFinnishVisitorFacts(cat,at);assert.deepEqual(s.amenities.accessible,prior);assert.equal(s.amenities.divingTower.validTo,"2027-02-28");
 assert.ok((await collectionHealth(cat,new Date("2027-03-01T12:00:00Z"))).queue.some(q=>q.section===id&&q.field==="divingTower"));
});

test("Simpukka retains prior proof and feed/seed website identities; Teivaan historical null-address stays disjoint",async()=>{
 const id="fi-simpukka-sauna-tuuri",rows=finnishVisitorReviews.filter(r=>r.section===id);assert.deepEqual(rows.map(r=>r.website).sort(),["https://en.tuuriresorts.fi/about-1","https://www.tuuriresorts.fi/about-1"]);assert.ok(rows.find(r=>r.website==="https://en.tuuriresorts.fi/about-1").entries.some(e=>e.scoped109Amenity));
 const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]};applyFinnishVisitorFacts(cat,at);const s=f.sections.find(s=>s.id===id);assert.equal(s.amenities.divingTower.validTo,"2027-03-07");
 assert.ok((await collectionHealth(cat,new Date("2027-03-08T12:00:00Z"))).queue.some(q=>q.section===id&&q.field==="divingTower"));
 const t=finnishVisitorReviews.filter(r=>r.section==="fi-teivaan-hehku-lahti");assert.ok(t.some(r=>r.address===null));assert.equal(t.filter(r=>r.address==="Jalkarannantie 19, 15900 Lahti").length,1);
});
