import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T14:18:00Z";
test("Vähäjärvi exact combined beach/sauna seasonal physical tower, no other feature or use promise",async()=>{
 const id="fi-vahajarven-rantasauna-eura",f=structuredClone(fi.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),cat={...fi,facilities:[f]},old=structuredClone(s);
 const e=finnishVisitorReviews.find(r=>r.section===id).entries[0];assert.ok((await collectionHealth(cat,new Date(at))).queue.some(x=>x.field==="divingTower"));
 applyFinnishVisitorFacts(cat,at);assert.ok(isCatalogue(cat));assert.equal(s.amenities.divingTower.available,true);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.match(s.amenities.divingTower.note,/rappuset poistetaan talveksi/);
 assert.deepEqual(s.amenities,{...old.amenities,divingTower:s.amenities.divingTower});assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(x=>x.field==="divingTower"));assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(x=>x.field==="divingTower"));
 s.amenities.divingTower={available:false,source:{url:"https://example.com/new",checkedAt:"2027-01-02T00:00:00Z"}};
 recordFinnishVisitorFacts(s,e,"2027-01-03T00:00:00Z",true);assert.equal(s.amenities.divingTower.available,false);
 s.amenities.divingTower={available:null};s.address="Other address";recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.divingTower.available,null);
});
