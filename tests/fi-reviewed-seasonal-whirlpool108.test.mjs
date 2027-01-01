import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const definitions=[["fi-kurikan-uimahalli-molskis","16:38:44.446","2027-06-30","indoor",[[["Pääallas",25,"lap"],["Allas 2",17,null],["Allas 3",10,null],["Allas 4",5,null]]]],["fi-hype-sky-pool","16:38:44.355","2027-06-30","outdoor",[[["Kattoallas",null,null]],[["Kattoallas (talvikausi)",16,null]]]],["fi-forever-toolo-uima-allas","16:38:45.553","2027-06-30","indoor",[[["Pääallas",14,null]]]],["fi-kotkan-uimala-katariina","16:38:46.084","2027-06-30","indoor",[[["Pääallas",25,"lap"],["Terapia-allas",null,null],["Lasten allas",null,null],["Pienten lasten allas",null,null]],[["Pääallas",50,"lap"],["Allas 2",25,"lap"],["Allas 3",12,null],["Allas 4",10,null],["Allas 5",10,null]],[["Pääallas",25,"lap"],["Terapia-allas",12,null],["Lasten allas",null,null],["Pienten lasten allas",null,null]]]],["fi-katariinan-maauimala","16:38:46.018","2027-06-30","outdoor",[[["Pääallas",50,"lap"]],[["Pääallas",50,"lap"],["Lastenallas",10,"leisure"]]]],["fi-hyvinkaan-sveitsin-ulkouimala","16:39:01.036","2027-06-30","outdoor",[[["Pääallas",50,"lap"],["Lastenallas",null,null],["Hyppyallas (1, 3, 5 ja 10 m)",null,null]],[["Pääallas",50,"lap"]]]],["fi-sarvijoen-maauimala","16:39:00.946","2027-06-30","outdoor",[[["Iso allas",12.05,"leisure"],["Pieni allas",8,"leisure"]]]],["fi-narvijoen-maauimala","16:39:01.147","2027-06-30","outdoor",[[["Uima-allas",19,"leisure"]]]],["fi-sulvan-maauimala","16:39:01.309","2027-06-30","outdoor",[[["Pääallas",18,null],["Allas 2",null,null]],[["Pääallas",18,null]]]],["fi-monninkylan-maauimala","16:39:01.459","2027-06-30","outdoor",[[["Pääallas",25,"lap"]],[["Pääallas",25,"lap"],["Lastenallas",null,"leisure"]]]],["fi-pirttikylan-maauimala","16:39:01.844","2027-06-30","outdoor",[[["Pääallas",15,null]]]],["fi-kuninkaanlahteen-maauimala","16:39:02.139","2027-06-30","outdoor",[[["Pääallas",25,"lap"]]]],["fi-kyron-maauimala","16:45:54.746","2027-03-31","outdoor",[[["Pääallas",50,"lap"]]]]];
const at="2027-01-01T17:18:00Z",late="2027-07-01T00:00:00Z";
const entry=(id,time)=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false&&e.checkedAt==="2027-01-01T"+time+"Z");
function seed(id){
 const f=structuredClone(fi.facilities.find(f=>f.sections.some(s=>s.id===id))),s=f.sections.find(s=>s.id===id);
 return {f,s,cat:{...fi,facilities:[f]}};
}
test("Thirteen exact current ordinary physical inventories establish only separate warm whirlpool absence",async()=>{
 const ids=definitions.map(d=>d[0]);
 const cat={...fi,facilities:fi.facilities.filter(f=>f.sections.some(s=>ids.includes(s.id))).map(f=>structuredClone(f))};
 const prior=await collectionHealth(cat,new Date(at));
 applyFinnishVisitorFacts(cat,at);
 assert.ok(isCatalogue(cat));
 const next=await collectionHealth(cat,new Date(at));
 const expired=await collectionHealth(cat,new Date(late));
 for(const [id,time,end] of definitions){
   const f=cat.facilities.find(f=>f.sections.some(s=>s.id===id)),s=f.sections.find(s=>s.id===id),e=entry(id,time);
   assert.ok(prior.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
   assert.equal(s.amenities.hotTub.available,false,id);
   assert.equal(s.amenities.hotTub.validTo,end,id);
   assert.match(s.amenities.hotTub.note,/Erillistä lämmintä poreallasta tai poreammetta ei ole/u,id);
   assert.ok(!next.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
   assert.ok(expired.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
   assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry?.url===e.url&&p.entry.checkedAt===e.checkedAt&&p.sectionId===id&&p.keys.includes("hotTub")),id);
 }
});
test("Separate warm whirlpool reviews preserve physical data and all unrelated conditions for both seed and live layouts",()=>{
 for(const [id,time,end,env,shapes] of definitions){
   const e=entry(id,time);
   for(const shape of shapes){
     const s=seed(id).s;
     s.pools=shape.map(([name,length,kind])=>({name,...(length!==null&&{length}),...(kind!==null&&{kind})}));
     const before=structuredClone(s);
     recordFinnishVisitorFacts(s,e,e.checkedAt);
     assert.equal(s.amenities.hotTub.available,false,id);
     assert.equal(s.amenities.hotTub.validTo,end,id);
     for(const key of ["pools","hours","admission","reservationOnly","sources","visit"])assert.deepEqual(s[key],before[key],id+"/"+key);
     for(const change of [
       (s)=>{s.address="Other address";},(s)=>{s.website="https://example.com/other";},
       (s)=>{s.pools.push({name:"Unverified pool",length:1});},(s)=>{s.pools[0].quantity=2;},(s)=>{s.reservationOnly=!s.reservationOnly;},
       (s)=>{s.environment=env==="indoor"?"outdoor":"indoor";},(s)=>{s.id="other";}
     ]){
       const bad=structuredClone(before);change(bad);recordFinnishVisitorFacts(bad,e,e.checkedAt);
       assert.equal(bad.amenities.hotTub?.available??null,null,id);
     }
     recordFinnishVisitorFacts(before,{...e,digest:"0".repeat(64)},e.checkedAt);
     assert.equal(before.amenities.hotTub?.available??null,null,id);
     recordFinnishVisitorFacts(before,e,late);
     assert.equal(before.amenities.hotTub?.available??null,null,id);
     before.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
     recordFinnishVisitorFacts(before,e,"2027-01-03T00:00:00Z",true);
     assert.equal(before.amenities.hotTub.available,true,id);
   }
 }
});
test("Kyrö finite observed physical layout expires before planned spring relining",async()=>{
 const id="fi-kyron-maauimala", e=entry(id,"16:45:54.746"),{s,cat}=seed(id);
 recordFinnishVisitorFacts(s,e,e.checkedAt);
 assert.equal(s.amenities.hotTub.validTo,"2027-03-31");
 assert.match(s.amenities.hotTub.note,/suunniteltua perusparannusta/u);
 assert.ok((await collectionHealth(cat,new Date("2027-04-01T00:00:00Z"))).queue.some(q=>q.section===id&&q.field==="hotTub"));
});
