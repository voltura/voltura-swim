import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const ids=["fi-alajarven-uimahalli","fi-wintterin-uimahalli","fi-heinaveden-allasosasto","fi-st-george-care","fi-seinajoen-uimahalli"];
const at="2027-01-01T16:48:00Z", late="2027-07-01T00:00:00Z";
const entry=(id,key)=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.[key]!==undefined&&e.checkedAt>="2027-01-01T15:44:00Z");
function seed(id){
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
 return {f,s,cat:{...fi,facilities:[f]}};
}
function ready(id) {
 const {f,s,cat}=seed(id);
 // Where the existing independently reviewed inventory is added by its own
 // prior entry, apply that entry before the separate whirlpool proof.
 if(id==="fi-st-george-care"){
  const old=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.geometry&&e.url.includes("private-parties"));
  recordFinnishVisitorFacts(s,old,at);
 }
 return {f,s,cat};
}
test("Five exact complete indoor inventories independently answer separate whirlpool without changing physical/scheduling details",async()=>{
 const cat={...fi,facilities:fi.facilities.filter(f=>ids.includes(f.id)).map(f=>structuredClone(f))};
 const prior=await collectionHealth(cat,new Date(at));
 applyFinnishVisitorFacts(cat,at);
 assert.ok(isCatalogue(cat));
 const next=await collectionHealth(cat,new Date(at));
 const expired=await collectionHealth(cat,new Date(late));
 for(const id of ids){
  const f=cat.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),e=entry(id,"hotTub");
  assert.ok(prior.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.equal(s.amenities.hotTub.available,false,id);
  assert.equal(s.amenities.hotTub.validTo,"2027-06-30",id);
  assert.match(s.amenities.hotTub.note,/Erillistä lämmintä poreallasta tai poreammetta ei ole/u,id);
  assert.ok(!next.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.ok(expired.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry===e&&p.keys.includes("hotTub")),id);
  const old=ready(id).s,before=structuredClone(old);
  recordFinnishVisitorFacts(old,e,e.checkedAt);
  assert.equal(old.amenities.hotTub.available,false,id);
  assert.deepEqual(old.pools,before.pools,id);
  assert.deepEqual(old.hours,before.hours,id);
  assert.deepEqual(old.admission,before.admission,id);
  assert.equal(old.reservationOnly,before.reservationOnly,id);
 }
});
test("Separate whirlpool proof requires exact basin set, admission identity, digest and scope",()=>{
 for(const id of ids){
  const s=ready(id).s,e=entry(id,"hotTub");
  for(const mutate of [
    (s)=>{s.address="Other address";},(s)=>{s.website="https://example.com/other";},
    (s)=>{s.pools.pop();},(s)=>{s.pools[0].quantity=2;},
    (s)=>{s.reservationOnly=!s.reservationOnly;},(s)=>{s.environment="outdoor";},
    (s)=>{s.id="other";}
  ]){
   const changed=structuredClone(s);mutate(changed);recordFinnishVisitorFacts(changed,e,e.checkedAt);
   assert.equal(changed.amenities.hotTub?.available??null,null,id);
  }
  recordFinnishVisitorFacts(s,{...e,digest:"0".repeat(64)},e.checkedAt);
  assert.equal(s.amenities.hotTub?.available??null,null,id);
  recordFinnishVisitorFacts(s,e,late);
  assert.equal(s.amenities.hotTub?.available??null,null,id);
  s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);
  assert.equal(s.amenities.hotTub.available,true,id);
 }
});
test("St George accessible spa route is explicit and finite without promising pool transfer",async()=>{
 const id="fi-st-george-care", e=entry(id,"accessible"), {f,s,cat}=ready(id);
 const prior=await collectionHealth(cat,new Date(at));
 assert.ok(prior.queue.some(q=>q.section===id&&q.field==="accessible"));
 const before=structuredClone(s);
 recordFinnishVisitorFacts(s,e,e.checkedAt);
 assert.equal(s.amenities.accessible.available,true);
 assert.equal(s.amenities.accessible.validTo,"2027-06-30");
 assert.match(s.amenities.accessible.note,/kaksi porrasta/u);
 assert.match(s.amenities.accessible.note,/hissillä/u);
 assert.match(s.amenities.accessible.note,/ei takaa/u);
 assert.deepEqual(s.pools,before.pools);
 assert.deepEqual(s.hours,before.hours);
 assert.deepEqual(s.admission,before.admission);
 assert.equal(s.reservationOnly,true);
 const next=await collectionHealth(cat,new Date(at));
 const expired=await collectionHealth(cat,new Date(late));
 assert.ok(!next.queue.some(q=>q.section===id&&q.field==="accessible"));
 assert.ok(expired.queue.some(q=>q.section===id&&q.field==="accessible"));
 assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry===e&&p.keys.includes("accessible")));
 for(const change of [
  (s)=>{s.address="Other address";},(s)=>{s.website="https://example.com/other";},
  (s)=>{s.reservationOnly=false;},(s)=>{s.environment="outdoor";},(s)=>{s.id="other";}
 ]){
  const changed=structuredClone(before);change(changed);
  recordFinnishVisitorFacts(changed,e,e.checkedAt);
  assert.equal(changed.amenities.accessible?.available??null,null);
 }
 recordFinnishVisitorFacts(before,e,late);
 assert.equal(before.amenities.accessible?.available??null,null);
});
