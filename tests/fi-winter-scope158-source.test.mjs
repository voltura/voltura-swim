import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi158SourceReviews} from "../scripts/fi-winter-scope158-source.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T13:40:00Z";
const ids=[...new Set(fi158SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch158 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id),cat={...catalogue,facilities:[f]};
  const entries=fi158SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries).filter((e,i,a)=>a.findIndex(v=>v.digest===e.digest&&v.sectionId===e.sectionId)===i);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T12:52:00.000Z");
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

test("158 merges only identical existing destination reviews and retains exact historical aliases",()=>{
 const exact=[["fi-narpion-uimahalli",1,"classes"],["fi-otanmaen-maauimala",1,"hotTub"],["fi-lieksan-uimahalli",2,"hotTub"],["fi-vetelin-uimahalli",2,"hotTub"]];
 for(const [id,count,historical] of exact){
  const rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,count,id);
  const combined=rows.find(r=>r.entries.some(e=>historical in (e.amenities??{})));assert.ok(combined,id);
  assert.ok(combined.entries[0].amenities[historical]!==undefined,id);assert.deepEqual(combined.entries.find(e=>e.scoped158Source).amenities,{divingTower:false});
  assert.equal(new Set(rows.map(r=>r.website)).size,count,id);
 }
 const alavus=finnishVisitorReviews.filter(r=>r.section==="fi-alavuden-uimahalli");assert.deepEqual(alavus.map(r=>r.address),["Kautunkuja 5, 63300 Alavus","Kirkkotie 12 B, 63300 Alavus"]);
 assert.ok(!alavus[0].entries.some(e=>e.scoped158Source));assert.equal(alavus[1].entries[0].amenities.divingTower,false);
 const saarijarvi=finnishVisitorReviews.filter(r=>r.section==="fi-saarijarven-uimahalli");assert.equal(saarijarvi.length,2);assert.deepEqual(saarijarvi[0].entries,saarijarvi[1].entries);
});
