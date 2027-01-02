import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T06:00:00Z",id="fi-pereensaaren-sauna-pirkkala";
const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity);
test("Pereensaari own fixed tower absence, exact dock rules, independent adjoining public services",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 applyFinnishVisitorFacts(cat,"2027-01-02T02:44:32.767Z");
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;
 assert.ok(before.some(q=>q.section===id&&q.field==="divingTower"));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));
 assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");
 assert.equal(s.amenities.divingTower.source.url,e.url);
 assert.match(s.amenities.divingTower.note,/laiturilta hyppimisen/);
 assert.deepEqual({...s.amenities,divingTower:old.amenities.divingTower},old.amenities);
 assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);assert.equal(s.reservationOnly,old.reservationOnly);
 const after=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue;
 assert.ok(!after.some(q=>q.section===id&&q.field==="divingTower"));assert.ok(expired.some(q=>q.section===id&&q.field==="divingTower"));
 s.amenities.divingTower={available:null};
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","indoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.divingTower.available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.divingTower.available,null);
});
