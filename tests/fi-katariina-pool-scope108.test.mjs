import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";

const data=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const indoor="fi-kotkan-uimala-katariina",outdoor="fi-katariinan-maauimala";
const f=()=>structuredClone(data.facilities.find(f=>f.id===indoor));
const e=id=>finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.katariinaPoolScope);
const at="2027-01-01T17:14:00Z";
const legacy={url:"https://api.lipas.fi/v1/sports-places/505859",checkedAt:"2026-12-07T17:43:22.149Z"};
const merged=[
 {name:"Pääallas",length:50,kind:"lap"},
 {name:"Allas 2",length:25,kind:"lap",temperature:27,temperatureSource:legacy},
 {name:"Allas 3",length:12,temperature:27,temperatureSource:legacy},
 {name:"Allas 4",length:10,temperature:28,temperatureSource:legacy},
 {name:"Allas 5",length:10,temperature:27,temperatureSource:legacy}
];

test("Katariina exact merged legacy indoor row is corrected without assigning ambiguous child dimensions",()=>{
 const facility=f(),s=facility.sections.find(s=>s.id===indoor),o=facility.sections.find(s=>s.id===outdoor);
 s.pools=structuredClone(merged);delete s.sources.poolMeasurements;
 const before=structuredClone(s),outside=structuredClone(o);
 assert.ok(recordFinnishVisitorFacts(s,e(indoor),at));
 assert.deepEqual(s.pools.map(p=>[p.name,p.length,p.temperature]),[
  ["Pääallas",25,27],["Terapia-allas",12,27],["Lasten allas",undefined,29],["Pienten lasten allas",undefined,29]
 ]);
 assert.ok(s.pools.every(p=>p.temperatureSource.url===e(indoor).url&&p.temperatureSource.checkedAt===e(indoor).checkedAt));
 assert.deepEqual(s.sources.poolMeasurements,{url:"https://api.lipas.fi/v2/sports-sites/505859",checkedAt:"2027-01-01T16:48:07.771Z"});
 assert.match(s.visit.notes.at(-1),/mittoja ei ole yksiselitteisesti kohdistettu/u);
 for(const key of ["hours","amenities","admission","reservationOnly","notices"])assert.deepEqual(s[key],before[key],key);
 for(const key of Object.keys(before.sources))if(key!=="poolMeasurements")assert.deepEqual(s.sources[key],before.sources[key],key);
 assert.deepEqual(o,outside);
 assert.ok(!recordFinnishVisitorFacts(s,e(indoor),at));
 assert.ok(recordFinnishVisitorFacts(o,e(outdoor),at));
 assert.deepEqual(o.pools,[{name:"Pääallas",length:50,kind:"lap"},{name:"Lastenallas",length:10,kind:"leisure"}]);
 assert.deepEqual(o.hours,outside.hours);
 assert.deepEqual(o.amenities,outside.amenities);
 assert.deepEqual(o.admission,outside.admission);
 assert.ok(isCatalogue({...data,facilities:[facility]}));
});

test("Existing named static indoor data keeps independently owned temperature proofs, outdoor pool remains separate",()=>{
 const facility=f(),s=facility.sections.find(s=>s.id===indoor),other=facility.sections.find(s=>s.id===outdoor),before=structuredClone(s);
 const cat={...data,facilities:[facility]};
 applyFinnishVisitorFacts(cat,at);
 assert.deepEqual(s.pools.map(p=>p.temperatureSource),before.pools.map(p=>p.temperatureSource));
 assert.equal(s.pools[1].length,12);
 assert.equal(s.pools[2].length,undefined);
 assert.equal(s.pools[3].length,undefined);
 assert.equal(other.pools[1].length,10);
 assert.ok(isCatalogue(cat));
 const pages=finnishVisitorPages("fi",facility,at,true);
 assert.ok(pages.some(p=>p.entry?.katariinaPoolScope&&p.sectionId===indoor&&p.keys.includes("dimensions")&&p.keys.includes("temperature")));
 assert.ok(pages.some(p=>p.entry?.katariinaPoolScope&&p.sectionId===outdoor&&p.keys.includes("dimensions")&&!p.keys.includes("temperature")));
});

test("Wrong identity, prior layout, new geometry, digest or time cannot replace independent pool evidence",()=>{
 for(const id of [indoor,outdoor]){
  const s=f().sections.find(s=>s.id===id);
  if(id===indoor)s.pools=structuredClone(merged);
  delete s.sources.poolMeasurements;
  for(const mutate of [(s)=>s.address="Other address",(s)=>s.website="https://example.com/other",(s)=>s.name="Other pool",
   (s)=>s.environment=s.environment==="indoor"?"outdoor":"indoor",(s)=>s.reservationOnly=true,(s)=>s.poolCount=6,
   (s)=>s.pools[0].length=99,(s)=>s.pools[0].width=12,(s)=>s.sources.poolMeasurements={url:"https://example.com/new",checkedAt:at}]){
    const changed=structuredClone(s);mutate(changed);const before=structuredClone(changed);
    assert.ok(!recordFinnishVisitorFacts(changed,e(id),at));
    assert.deepEqual(changed,before);
  }
  for(const [entry,when] of [[{...e(id),digest:"0".repeat(64)},at],[e(id),e(id).checkedAt],[e(id),"2027-07-01T00:00:00Z"]]){
    const before=structuredClone(s);
    assert.ok(!recordFinnishVisitorFacts(s,entry,when));
    assert.deepEqual(s,before);
  }
 }
});
