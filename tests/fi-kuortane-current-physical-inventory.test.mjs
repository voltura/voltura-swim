import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T15:18:00Z",id="fi-kuortaneen-uintikeskus-oy";
test("Kuortane completed six named physical basins; independent main proofs and public amenities preserved",async()=>{
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries.find(x=>x.namedPhysicalInventory);
 const old=structuredClone(s);
 const q=(await collectionHealth(cat,new Date(at))).queue;
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,6);
 assert.deepEqual(s.pools[0],{...old.pools[0],depth:[2,2]});
 assert.deepEqual(s.pools.slice(1).map(p=>p.name),["Monitoimiallas","Opetusallas","Kahluuallas","Poreallas","Kylmävesiallas"]);
 assert.ok(s.pools.slice(1).every(p=>p.temperature===undefined&&p.length===undefined&&p.depth===undefined));
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 assert.deepEqual(s.sources.poolMeasurements,{url:e.url,checkedAt:e.checkedAt});
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue,q);
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,6);
 s.pools=structuredClone(old.pools);s.sources=structuredClone(old.sources);
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.pools.length,1);
 s.pools[0].depth=[1.9,2];recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,1);
 s.pools=structuredClone(old.pools);applyFinnishVisitorFacts(cat,at);assert.equal(s.pools.length,6);
});

for(const [id,names] of [
 ["fi-savitaipaleen-uimahalli",["Lastenallas","Terapia-allas"]],
 ["fi-sysman-uimahalli",["Terapia-allas"]],
])test(`${id} current independently identified additional physical basins only`,async()=>{
 const f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.namedPhysicalInventory);
 s.website=review.website; // Exact current production website pin, distinct from legacy seed.
 const old=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;
 recordFinnishVisitorFacts(s,e,at);assert.ok(isCatalogue(cat));assert.equal(s.pools.length,old.pools.length+names.length);
 assert.deepEqual(s.pools.slice(0,old.pools.length),old.pools);
 assert.deepEqual(s.pools.slice(old.pools.length).map(p=>p.name),names);
 assert.ok(s.pools.slice(old.pools.length).every(p=>p.temperature===undefined&&p.length===undefined&&p.depth===undefined));
 assert.deepEqual(s.sources.poolMeasurements,old.sources.poolMeasurements);
 assert.deepEqual(s.amenities,old.amenities);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 assert.deepEqual((await collectionHealth(cat,new Date(at))).queue,q);
 recordFinnishVisitorFacts(s,e,at);assert.equal(s.pools.length,old.pools.length+names.length);
 s.pools=structuredClone(old.pools);recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.deepEqual(s.pools,old.pools);
 s.address="Other address";recordFinnishVisitorFacts(s,e,at);assert.deepEqual(s.pools,old.pools);s.address=old.address;
 applyFinnishVisitorFacts(cat,at);assert.equal(s.pools.length,old.pools.length+names.length);
});
