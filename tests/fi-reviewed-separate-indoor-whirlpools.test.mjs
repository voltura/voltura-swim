import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const ids=["fi-muuramen-uimahalli","fi-vuokatin-uimahalli","fi-huittisten-uimahalli","fi-hollolan-uimahalli",
  "fi-haapajarven-uimahalli","fi-kankaanpaan-uimahalli","fi-haukiputaan-uimahalli-vesi-jatuli","fi-raatin-uimahalli",
  "fi-linnanmaan-uimahalli","fi-suonenjoen-uimahalli","fi-orimattilan-uimahalli","fi-oriveden-uimahalli",
  "fi-outokummun-uimahalli","fi-someron-uimahalli-loiske","fi-valkealatalon-uimahalli",
  "fi-uimahalli-lahde","fi-kuntokeidas-vesipekka","fi-kangasalan-uimahalli-kuohu",
  "fi-meri-porin-uimahalli","fi-kirkkonummen-uimahalli","fi-vaajakosken-uimahalli-wellamo"];
const at="2027-01-01T16:05:00Z";
const entry=id=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false&&e.checkedAt>="2027-01-01T15:38");
function seed(id){
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
 return {f,s,cat:{...fi,facilities:[f]}};
}
test("Twenty-one venue-specific current full pool inventories resolve the separate whirlpool question only",async()=>{
 const cat={...fi,facilities:fi.facilities.filter(f=>ids.includes(f.id)).map(f=>structuredClone(f))};
 const prior=await collectionHealth(cat,new Date(at));
 applyFinnishVisitorFacts(cat,at);
 assert.ok(isCatalogue(cat));
 const next=await collectionHealth(cat,new Date(at));
 const expired=await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"));
 for(const id of ids){
  const f=cat.facilities.find(f=>f.id===id),s=f.sections.find(s=>s.id===id),e=entry(id);
  assert.ok(prior.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.equal(s.amenities.hotTub.available,false,id);
  assert.equal(s.amenities.hotTub.validTo,"2027-06-30",id);
  assert.match(s.amenities.hotTub.note,/Erillistä lämmintä poreallasta tai poreammetta ei ole/u,id);
  assert.ok(!next.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.ok(expired.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.ok(finnishVisitorPages("fi",f,at,true).some(p=>p.entry===e&&p.keys.includes("hotTub")),id);
  const old=seed(id).s;
  if(id==="fi-muuramen-uimahalli")old.address="Nisulantie 5, 40950 Muurame";
  const before=structuredClone(old);
  recordFinnishVisitorFacts(old,e,e.checkedAt);
  assert.equal(old.amenities.hotTub.available,false,id);
  assert.deepEqual(old.pools,before.pools,id);
  assert.deepEqual(old.hours,before.hours,id);
  assert.deepEqual(old.admission,before.admission,id);
  for(const key of Object.keys(before.amenities).filter(x=>x!=="hotTub"))assert.deepEqual(old.amenities[key],before.amenities[key],id+" "+key);
 }
 const valkeala=cat.facilities.find(f=>f.id==="fi-valkealatalon-uimahalli");
 assert.equal(valkeala.sections.find(s=>s.id==="fi-valkealatalon-rantasauna").amenities.hotTub.available,null);
});
test("Exact current identities, pool configurations, dated proofs and newer independent positives are guarded",()=>{
 for(const id of ids){
  const s=seed(id).s,e=entry(id);
  if(id==="fi-muuramen-uimahalli")s.address="Nisulantie 5, 40950 Muurame";
  for(const mutate of [
    (s)=>{s.address="Other address";},(s)=>{s.website="https://example.com/other";},
    (s)=>{s.pools.pop();},(s)=>{s.pools[0].quantity=2;},(s)=>{s.reservationOnly=true;},
    (s)=>{s.environment="outdoor";},(s)=>{s.id="other";},
  ]){
   const changed=structuredClone(s);mutate(changed);recordFinnishVisitorFacts(changed,e,e.checkedAt);
   assert.equal(changed.amenities.hotTub.available,null,id);
  }
  recordFinnishVisitorFacts(s,{...e,digest:"0".repeat(64)},e.checkedAt);
  assert.equal(s.amenities.hotTub.available,null,id);
  recordFinnishVisitorFacts(s,e,"2027-07-01T00:00:00Z");
  assert.equal(s.amenities.hotTub.available,null,id);
  s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);
  assert.equal(s.amenities.hotTub.available,true,id);
 }
});
