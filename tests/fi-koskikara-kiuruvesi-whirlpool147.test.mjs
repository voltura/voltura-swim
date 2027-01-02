import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const ids=["fi-jamsan-uimahalli-koskikara","fi-kiuruveden-uimahalli"];
const published={"fi-jamsan-uimahalli-koskikara":{"website":"https://jamsa.fi/ajankohtaista/tiedotteet/uimahalli-avoinna-myos-paasiaisena/","address":"Koskikarantie 1, 42300 JÄMSÄNKOSKI","pools":[{"name":"Pääallas","length":25,"kind":"lap","temperature":27,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505829","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 2","length":10.5,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505829","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 3","length":7,"temperature":32,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505829","checkedAt":"2026-12-07T17:43:22.149Z"}}]},"fi-kiuruveden-uimahalli":{"website":"https://api.lipas.fi/v1/sports-places/505850","address":"Kuorevirrankatu 10, 74700 KIURUVESI","pools":[{"name":"Pääallas","length":25,"kind":"lap","temperature":27,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505850","checkedAt":"2026-12-07T17:43:22.149Z"}},{"name":"Allas 2","length":8,"temperature":31,"temperatureSource":{"url":"https://api.lipas.fi/v1/sports-places/505850","checkedAt":"2026-12-07T17:43:22.149Z"}}]}};
const at="2027-01-02T12:00:00Z";
for(const id of ids)test("Documented complete indoor basins have no separate warm whirlpool: "+id,async()=>{
 const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.amenities?.hotTub===false);
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 if(published[id])Object.assign(s,structuredClone(published[id]));
 const before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 const reversed=structuredClone(s);if(before.amenities.hotTub===undefined)delete reversed.amenities.hotTub;else reversed.amenities.hotTub=before.amenities.hotTub;assert.deepEqual(reversed,before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 for(const [field,value] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["pools",[{name:"Other"}]],["poolCount",2]]){
 const next={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities.hotTub?.available??null,null);}
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
});
