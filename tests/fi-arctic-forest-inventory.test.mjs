import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
test("Arctic Forest Spa exact public Blue Lagoon and four separate hot tubs without invented temperature or geometry",async()=>{
 const id="fi-arctic-forest-spa-rovaniemi",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.inventory);
 const before=structuredClone(s.amenities),prices=structuredClone(s.admission),hours=structuredClone(s.hours),res=s.reservationOnly;
 assert.deepEqual(s.pools,[]);applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");
 assert.deepEqual(s.pools,[{name:"Blue Lagoon -lämmin ulkoallas",kind:"leisure"},{name:"Ulkoporeammeet",kind:"leisure",quantity:4}]);
 assert.deepEqual(s.amenities,before);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);assert.equal(s.reservationOnly,res);
 const health=await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"));
 assert.ok(health.queue.some(q=>q.section===id&&q.field==="dimensions"));assert.ok(health.queue.some(q=>q.section===id&&q.field==="temperature"));
 const saved=structuredClone(s.pools);applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");assert.deepEqual(s.pools,saved);
 s.pools=[{name:"Newly measured pool",length:11,temperature:[35,35]}];s.sources.poolMeasurements={url:"https://example.com/new",checkedAt:"2027-01-01T13:00:00Z"};
 recordFinnishVisitorFacts(s,e,"2027-01-01T13:18:00Z");assert.deepEqual(s.pools,[{name:"Newly measured pool",length:11,temperature:[35,35]}]);
});

test("Saariselän Sauna's public whirlpool and cold plunge are distinct from private villas",async()=>{
 const id="fi-saariselan-sauna",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.inventory);
 const before=structuredClone(s.amenities),prices=structuredClone(s.admission),hours=structuredClone(s.hours);
 assert.deepEqual(s.pools,[]);recordFinnishVisitorFacts(s,e,"2027-01-01T13:18:00Z");
 assert.deepEqual(s.pools,[{name:"Drop-poreallas",kind:"leisure"},{name:"Kylmäallas ulkona",kind:"leisure"}]);
 assert.deepEqual(s.amenities,before);assert.deepEqual(s.admission,prices);assert.deepEqual(s.hours,hours);
 const health=await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"));
 assert.ok(health.queue.some(q=>q.section===id&&q.field==="dimensions"));assert.ok(health.queue.some(q=>q.section===id&&q.field==="temperature"));
 const saved=structuredClone(s.pools);recordFinnishVisitorFacts(s,e,"2027-01-01T13:18:00Z");assert.deepEqual(s.pools,saved);
 s.pools=[{name:"Newly measured pool",length:11,temperature:[35,35]}];s.sources.poolMeasurements={url:"https://example.com/new",checkedAt:"2027-01-01T13:00:00Z"};
 recordFinnishVisitorFacts(s,e,"2027-01-01T13:18:00Z");assert.deepEqual(s.pools,[{name:"Newly measured pool",length:11,temperature:[35,35]}]);
});
