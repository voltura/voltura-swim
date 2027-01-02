import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-ulvilan-uimahalli",at="2027-01-02T11:30:00Z",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.divingTower===false);
test("Ulvila Kaskelotti four current basins and current deep-end evidence have no fixed tower",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 const inventory=review.entries.find(x=>x.completeCoolInventory);assert.ok(inventory);
 recordFinnishVisitorFacts(s,inventory,at);assert.equal(s.pools.length,4);
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="divingTower"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.equal(s.amenities.divingTower.source.checkedAt,e.checkedAt);assert.match(s.amenities.divingTower.note,/lähtökorokkeet/);
 assert.deepEqual({...s,amenities:{...s.amenities,divingTower:before.amenities.divingTower}},before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="divingTower"));assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field==="divingTower"));
 s.amenities.divingTower={available:null};for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.divingTower.available,null);}
 const length=s.pools[0].length;s.pools[0].length=50;recordFinnishVisitorFacts(s,e,at);s.pools[0].length=length;assert.equal(s.amenities.divingTower.available,null);recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.divingTower.available,null);
 s.amenities.divingTower={available:true,source:{url:"https://example.org/independent-tower",checkedAt:at}};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.divingTower.available,true);
 const fresh=structuredClone(fi.facilities.find(x=>x.id===id)),freshCat={...fi,facilities:[fresh]};applyFinnishVisitorFacts(freshCat,at);assert.equal(fresh.sections[0].pools.length,4);assert.equal(fresh.sections[0].amenities.divingTower.available,false);
});
