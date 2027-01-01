import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
test("Eskola scoped city bathing site no sauna, distinct nearby venues unchanged",async()=>{
 const id="fi-eskolan-maauimala",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]};
 const e=finnishVisitorReviews.find(r=>r.section===id).entries[0],hours=structuredClone(s.hours),admission=structuredClone(s.admission),pools=structuredClone(s.pools),amenities=structuredClone(s.amenities);
 assert.ok((await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="sauna"));
 applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");assert.equal(s.amenities.sauna.available,false);assert.equal(s.amenities.sauna.validTo,"2027-05-31");assert.match(s.amenities.sauna.note,/kaupungin uimapaikalla ei ole saunaa/);assert.match(s.amenities.sauna.note,/ei koske muita tai yksityisiä saunoja/);
 assert.deepEqual(s.hours,hours);assert.deepEqual(s.admission,admission);assert.deepEqual(s.pools,pools);assert.deepEqual({...s.amenities,sauna:amenities.sauna},amenities);

 s.amenities.sauna={available:null};s.address="Leppilammentie 11, 69150 Eskola";applyFinnishVisitorFacts(cat,"2027-01-01T13:18:00Z");assert.equal(s.amenities.sauna.available,false);
 assert.ok(!(await collectionHealth(cat,new Date("2027-01-01T13:18:00Z"))).queue.some(q=>q.field==="sauna"));assert.ok((await collectionHealth(cat,new Date("2027-06-01T00:00:00Z"))).queue.some(q=>q.field==="sauna"));
 s.amenities.sauna={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.sauna.available,true);
 s.amenities.sauna={available:null};s.address="Leppilammentie 116, 69150 Eskola";recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.sauna.available,null);
});
