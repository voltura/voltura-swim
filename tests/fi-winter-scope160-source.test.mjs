import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fi160SourceReviews} from "../scripts/fi-winter-scope160-source.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T14:20:00Z";
const ids=[...new Set(fi160SourceReviews.map(r=>r.section))];
for(const id of ids){
 test(id+" exact batch160 current source",async()=>{
  const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id),cat={...catalogue,facilities:[f]};
  const entries=fi160SourceReviews.filter(r=>r.section===id).flatMap(r=>r.entries).filter((e,i,a)=>a.findIndex(v=>v.digest===e.digest&&v.sectionId===e.sectionId)===i);
  const fields=Object.assign({},...entries.map(e=>e.amenities)),keys=Object.keys(fields);
  applyFinnishVisitorFacts(cat,"2027-01-02T13:23:00.000Z");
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

test("Ametistikylpylä preserves source identity and reopens tower proof after programme date",async()=>{
 const id="fi-ametistikylpyla",rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,1);assert.equal(rows[0].entries.filter(e=>e.scoped160Source).length,1);
 const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]};applyFinnishVisitorFacts(cat,at);
 const s=f.sections.find(s=>s.id===id);assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-03-30");
 assert.ok((await collectionHealth(cat,new Date("2027-03-31T12:00:00Z"))).queue.some(q=>q.section===id&&q.field==="divingTower"));
});

test("Saaga preserves historical scope and reopens tower proof before seasonal interruption",async()=>{
 const id="fi-lapland-hotels-saagan-kylpyla",rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,1);assert.equal(rows[0].entries.filter(e=>e.scoped160Source).length,1);assert.ok(rows[0].entries.some(e=>e.checkedAt==="2026-12-30T04:42:45.732Z"));
 const f=structuredClone(catalogue.facilities.find(f=>f.sections.some(s=>s.id===id))),cat={...catalogue,facilities:[f]};applyFinnishVisitorFacts(cat,at);
 const s=f.sections.find(s=>s.id===id);assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-04-30");
 assert.ok((await collectionHealth(cat,new Date("2027-05-01T12:00:00Z"))).queue.some(q=>q.section===id&&q.field==="divingTower"));
});

test("Kumpeli and Holiday Club Vierumäki preserve independent historical scope",()=>{
 for(const id of ["fi-kumpeli-spa","fi-holiday-club-vierumaen-kylpyla"]){
  const rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,1,id);assert.equal(rows[0].entries.filter(e=>e.scoped160Source).length,1,id);
 }
 assert.ok(finnishVisitorReviews.find(r=>r.section==="fi-kumpeli-spa").entries.some(e=>e.checkedAt==="2026-12-30T04:23:43.613Z"));
});

test("Tahko Spa and Rauhalahti retain existing source evidence",()=>{
 for(const id of ["fi-tahko-spa","fi-kylpylahotelli-rauhalahti"]){
  const rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,1,id);assert.equal(rows[0].entries.filter(e=>e.scoped160Source).length,1,id);
  assert.ok(rows[0].entries.some(e=>!e.scoped160Source),id);
 }
});

test("Runni preserves its previous exact visitor evidence",()=>{
 const id="fi-runnin-kylpyla",rows=finnishVisitorReviews.filter(r=>r.section===id);assert.equal(rows.length,1);assert.equal(rows[0].entries.filter(e=>e.scoped160Source).length,1);assert.ok(rows[0].entries.some(e=>e.checkedAt==="2026-12-30T04:25:27.345Z"));
});
