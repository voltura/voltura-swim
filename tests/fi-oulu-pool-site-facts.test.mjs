import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const checked="2027-01-01T13:48:00Z";
const fids=["fi-raatin-uimahalli","fi-linnanmaan-uimahalli"];
test("Oulu exact physical fixed tower absence, Raatti springboard remains, independent facts retained",async()=>{
 const cat={...fi,facilities:fi.facilities.filter(f=>fids.includes(f.id)).map(f=>structuredClone(f))};
 for(const f of cat.facilities){
  const s=f.sections.find(s=>s.id===f.id),e=finnishVisitorReviews.find(r=>r.section===s.id).entries.find(e=>e.negativeProofThrough);
  const old=structuredClone(s);
  assert.ok((await collectionHealth(cat,new Date(checked))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
  recordFinnishVisitorFacts(s,e,checked);
  assert.equal(s.amenities.divingTower.available,false);
  assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
  if(f.id===fids[0])assert.match(s.amenities.divingTower.note,/ma ja to klo 17–18 sekä la klo 14–15/);
  assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
  assert.deepEqual(s.amenities,{...old.amenities,divingTower:s.amenities.divingTower});
  assert.ok(!(await collectionHealth(cat,new Date(checked))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
  assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
  s.amenities.divingTower={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.divingTower.available,true);
  s.amenities.divingTower={available:null};s.address="Other address";recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z");assert.equal(s.amenities.divingTower.available,null);
 }
});
test("Vesi-Jatuli exact fifth physical cold basin, no invented geometry or whirlpool classification",()=>{
 const id="fi-haukiputaan-uimahalli-vesi-jatuli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id);
 const cat={...fi,facilities:[f]},old=structuredClone(s),e=finnishVisitorReviews.find(r=>r.section===id).entries[0];
 applyFinnishVisitorFacts(cat,checked);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,5);
 assert.deepEqual(s.pools.slice(0,4),old.pools);assert.deepEqual(s.pools[4],{name:"Kylmävesiallas",kind:"leisure",depth:[1.1,1.1],temperature:[6,14],temperatureSource:{url:e.url,checkedAt:e.checkedAt}});
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);
 recordFinnishVisitorFacts(s,e,checked);assert.equal(s.pools.length,5);
 s.pools=structuredClone(old.pools);s.pools[1].length=16;
 recordFinnishVisitorFacts(s,e,checked);assert.equal(s.pools.length,4);
});
