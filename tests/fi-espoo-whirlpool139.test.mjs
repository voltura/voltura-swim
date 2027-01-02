import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const ids=["fi-matinkylan-uimahalli","fi-leppavaaran-maauimala"],at="2027-01-02T08:00:00Z";
const times=["2027-01-02T04:28:49.352Z","2027-01-02T04:30:42.581Z"];
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const entries=ids.map((id,i)=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false&&e.checkedAt===times[i]));
function sample(){const cat={...fi,facilities:fi.facilities.filter(f=>f.sections.some(s=>ids.includes(s.id))).map(f=>structuredClone(f))};
 const get=id=>cat.facilities.flatMap(f=>f.sections).find(s=>s.id===id);return {cat,get};}
test("Matinkylä indoor and Leppävaara outdoor complete current physical scopes exclude separate warm whirlpools only",async()=>{
 const {cat,get}=sample(),prior=structuredClone(cat);
 const before=await collectionHealth(cat,new Date(at));applyFinnishVisitorFacts(cat,at);
 assert.ok(isCatalogue(cat));const after=await collectionHealth(cat,new Date(at));
 for(const id of ids){
  const s=get(id),old=prior.facilities.flatMap(f=>f.sections).find(s=>s.id===id);
  assert.ok(before.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  assert.equal(s.amenities.hotTub.available,false,id);assert.equal(s.amenities.hotTub.validTo,"2027-06-30",id);
  assert.ok(!after.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
  for(const key of ["pools","hours","admission","address","reservationOnly","sources"])assert.deepEqual(s[key],old[key],id+"/"+key);
 }
 assert.equal(get("fi-leppavaaran-uimahalli").amenities.hotTub.available,true);
 assert.match(get(ids[1]).amenities.hotTub.note,/sisäuimahallin porealtaat ovat erillinen palvelu/u);
 const expired=await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"));
 for(const id of ids)assert.ok(expired.queue.some(q=>q.section===id&&q.field==="hotTub"),id);
});
test("Espoo reviewed whirlpool absence rejects other shapes, website, date and independent positives",()=>{
 const {get}=sample();
 for(const [i,id] of ids.entries()){
  const s=get(id),e=entries[i],before=structuredClone(s);
  for(const change of [x=>{x.address="Other address";},x=>{x.website="https://example.com/other";},
    x=>{x.pools.push({name:"Other",length:3});},x=>{x.pools[0].quantity=2;},
    x=>{x.environment=x.environment==="outdoor"?"indoor":"outdoor";},x=>{x.reservationOnly=true;},x=>{x.id="other";}]){
   const bad=structuredClone(s);change(bad);recordFinnishVisitorFacts(bad,e,at);
   assert.equal(bad.amenities.hotTub?.available??null,null,id);
  }
  recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.hotTub.available,false,id);
  s.amenities.hotTub=before.amenities.hotTub;assert.deepEqual(s,before);
  recordFinnishVisitorFacts(s,{...e,digest:"0".repeat(64)},at);assert.equal(s.amenities.hotTub.available,null);
  recordFinnishVisitorFacts(s,e,"2027-07-01T00:00:00Z");assert.equal(s.amenities.hotTub.available,null);
  s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T07:00:00Z"}};
  recordFinnishVisitorFacts(s,e,at,true);assert.equal(s.amenities.hotTub.available,true);
 }
});
