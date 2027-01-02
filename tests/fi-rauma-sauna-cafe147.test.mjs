import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T12:00:00Z";
for(const [id,key,value] of [["fi-lillonkarin-rantasauna-rauma","cafe",false],["fi-pitkajarven-rantasauna-rauma","cafe",false]])test("Documented exact sauna visitor scope: "+id+" "+key,async()=>{
 const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.amenities?.[key]===value&&e.checkedAt==="2027-01-02T08:13:00.000Z");
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 // Exact published catalogue does not currently have an address on these legacy sauna sections.
 s.address=id==="fi-lillonkarin-rantasauna-rauma"?"Lillonkarintie 57 A, 26910 Unaja":"Kuusmontie 13, Vasarainen";
 const before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===key));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities[key].available,value);assert.equal(s.amenities[key].validTo,"2027-06-30");
 const reversed=structuredClone(s);if(before.amenities[key]===undefined)delete reversed.amenities[key];else reversed.amenities[key]=before.amenities[key];assert.deepEqual(reversed,before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===key));
 for(const [field,v] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["reservationOnly",true],["pools",[{name:"Other"}]]]){
 const next={...structuredClone(before),[field]:v};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities[key]?.available??null,null);}
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
});
