import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T13:48:00Z";
const ids=["fi-kumpulan-maauimala","fi-uimastadion-maauimala","fi-porin-maauimala","fi-tampereen-maauimala"];
test("Four exact outdoor sites preserve ordinary basin data and only complete matched inventories can answer whirlpool",async()=>{
 const cat={...fi,facilities:fi.facilities.filter(f=>ids.includes(f.id)).map(f=>structuredClone(f))};
 for(const f of cat.facilities){
  const s=f.sections.find(s=>s.id===f.id),old=structuredClone(s),e=finnishVisitorReviews.find(r=>r.section===s.id).entries.find(e=>e.outdoorInventory);
  assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  applyFinnishVisitorFacts({...cat,facilities:[f]},at);
  assert.ok(isCatalogue(cat));assert.deepEqual(s.pools.slice(0,old.pools.length),old.pools);
  assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
  assert.equal(s.pools.length,s.id===ids[2]?3:4);
  if(s.id===ids[1]){assert.deepEqual(s.amenities.hotTub,old.amenities.hotTub);continue;}
  assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
  assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  if(s.id===ids[0])assert.deepEqual(s.pools[3],{name:"Hyppyallas",kind:"diving",depth:[4.5,4.5]});
  if(s.id===ids[2])assert.deepEqual(s.pools[1],{name:"Lastenallas 1",kind:"leisure",length:25,width:7,depth:[0.1,0.6]});
  s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.hotTub.available,true);
  s.amenities.hotTub={available:null};s.pools.push({name:"Another basin",kind:"leisure"});
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z");assert.equal(s.amenities.hotTub.available,null);
  s.pools=structuredClone(old.pools);s.address="Other address";
  recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z");assert.equal(s.amenities.hotTub.available,null);assert.equal(s.pools.length,old.pools.length);
 }
});

test("Ahvenisto exact one and Otanmäki exact two; older sourced child temperature survives, Monninkylä partial only",async()=>{
 const ids=["fi-ahveniston-maauimala","fi-otanmaen-maauimala","fi-monninkylan-maauimala"];
 const cat={...fi,facilities:fi.facilities.filter(f=>ids.includes(f.id)).map(f=>structuredClone(f))};
 for(const f of cat.facilities){
  const s=f.sections.find(s=>s.id===f.id),old=structuredClone(s),e=finnishVisitorReviews.find(r=>r.section===s.id).entries.find(e=>e.outdoorInventory);
  applyFinnishVisitorFacts({...cat,facilities:[f]},at);assert.ok(isCatalogue(cat));
  assert.deepEqual(s.pools[0],old.pools[0]);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
  if(s.id===ids[2]){assert.deepEqual(s.pools[1],{name:"Lastenallas",kind:"leisure"});assert.deepEqual(s.amenities.hotTub,old.amenities.hotTub);continue;}
  assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
  assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===s.id&&q.field==="hotTub"));
  if(s.id===ids[1]){assert.deepEqual(s.pools[1],{...old.pools[1],depth:[0.2,1]});s.pools=[structuredClone(old.pools[0])];delete s.sources.poolMeasurements;}
  else {assert.equal(s.pools.length,1);s.website="https://api.lipas.fi/v1/sports-places/515409";s.pools[0].temperature=25;}
  s.amenities.hotTub={available:null};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.hotTub.available,false);
  if(s.id===ids[1])assert.deepEqual(s.pools[1],{name:"Lasten allas",kind:"leisure",depth:[0.2,1]});
  s.amenities.hotTub={available:null};s.pools.push({name:"Another basin",kind:"leisure"});recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.hotTub.available,null);
 }
});
