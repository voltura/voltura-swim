import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T14:18:00Z";
test("Ilomantsi exact complete five named, two omitted physical basins only, three independent sources preserved",async()=>{
 const id="fi-ilomantsin-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]},old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.basinInventoryOnly),q=(await collectionHealth(cat,new Date(at))).queue;
 applyFinnishVisitorFacts(cat,at);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,5);
 const ts={url:"https://api.lipas.fi/v2/sports-sites/505817",checkedAt:"2027-01-01T13:36:31.835Z"};
 assert.deepEqual(s.pools.slice(0,3),old.pools);assert.deepEqual(s.pools[3],{name:"Kahluuallas",kind:"leisure",depth:[0.2,0.3],temperature:[32,32],temperatureSource:ts});
 assert.deepEqual(s.pools[4],{name:"Poreallas",kind:"leisure",length:2,width:2,depth:[0.7,0.7],temperature:[32,32],temperatureSource:ts});
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue.map(x=>x.field),q.map(x=>x.field));
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,5);s.pools=structuredClone(old.pools);s.pools[1].length=7;recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,3);
});

test("Laajavuori independently named whirlpool is added after exact five depth facts, no temperature/amenity overwrite",async()=>{
 const id="fi-kylpyla-scandic-laajavuori",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]},old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.basinInventoryOnly),q=(await collectionHealth(cat,new Date(at))).queue;
 const geom=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.geometry);recordFinnishVisitorFacts(s,geom,at);
 const reviewed=structuredClone(s.pools);assert.equal(reviewed.length,5);
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,6);
 assert.deepEqual(s.pools.slice(0,5),reviewed);assert.deepEqual(s.pools[5],{name:"Poreallas",kind:"leisure",temperature:[34,34],temperatureSource:{url:e.url,checkedAt:e.checkedAt}});
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue.map(x=>x.field),q.map(x=>x.field));
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,6);s.pools=structuredClone(reviewed);s.pools[0].name="New name";recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,5);
});

test("Kämp distinct current cold plunge restored only to exact one-basin runtime shape",async()=>{
 const id="fi-kamp-spa",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.kampColdBasin);
 // The seed's old cold record is not duplicated. Runtime has the newly
 // reviewed main geometry and lost the separate named cold plunge.
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,2);
 s.pools=[{name:"Virkistysallas",kind:"leisure",length:10,depthMaximum:1.2}];s.sources.poolMeasurements={url:"https://kampspa.com/faq",checkedAt:"2027-01-01T02:25:58.615Z"};
 const old=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.deepEqual(s.pools,[old.pools[0],{name:"Kylmäallas",kind:"leisure"}]);
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue.map(x=>x.field),q.map(x=>x.field));
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,2);s.pools=[{...old.pools[0],depthMaximum:1.4}];recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,1);
});

test("Pieksämäki fifth exact cold basin recorded without assuming current availability or whirlpool",async()=>{
 const id="fi-pieksamaen-uimahalli",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]},old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.basinInventoryOnly),q=(await collectionHealth(cat,new Date(at))).queue;
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,5);
 assert.deepEqual(s.pools.slice(0,4),old.pools);assert.deepEqual(s.pools[4],{name:"Kylmävesiallas",kind:"leisure",length:1.35,width:1.35,depth:[1.3,1.3],temperature:[8,8],temperatureSource:{url:"https://api.lipas.fi/v2/sports-sites/505989",checkedAt:"2027-01-01T13:51:43.129Z"},note:"Tarkista kylmävesialtaan käyttö uimahallista."});
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue.map(x=>x.field),q.map(x=>x.field));
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,5);s.pools=structuredClone(old.pools);s.pools[1].length=15;recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,4);
});

test("Norrvalla and Lylyn restore exact omitted named basin records, Kasnäs exact facility inventory separates outdoor names",async()=>{
 for(const [id,count,oldCount,names] of [["fi-norrvallan-uimahalli",3,1,["Pienempi allas","Kylmäallas"]],["fi-lylyn-pisara",3,2,["Kylmävesiallas"]],["fi-saaristokylpyla-kasnas",9,2,["Vauva-allas (sisällä)","Terapia-allas (sisällä)","Poreallas (sisällä)","Kylmävesiallas (sisällä)","Lastenallas (ulkona)","Poreallas 1 (ulkona)","Poreallas 2 (ulkona)"]]]){
  const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
  const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.namedPhysicalInventory);
  s.pools=s.pools.slice(0,oldCount);if(id==="fi-norrvallan-uimahalli")s.website="https://www.folkhalsan.fi/fi/toimipaikkamme/norrvalla";const old=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;
  recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,count);assert.deepEqual(s.pools.slice(0,oldCount),old.pools);
  assert.deepEqual(s.pools.slice(oldCount).map(p=>p.name),names);assert.ok(s.pools.slice(oldCount).every(p=>!p.temperature&&!p.temperatureSource));
  if(id==="fi-saaristokylpyla-kasnas")assert.equal(s.pools[6].length,8.3);
  assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
  assert.deepEqual((await collectionHealth(cat,new Date(at))).queue.map(x=>x.field),q.map(x=>x.field));
  recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,count);s.pools=structuredClone(old.pools);s.pools[0].length+=1;
  recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,oldCount);
 }
});
