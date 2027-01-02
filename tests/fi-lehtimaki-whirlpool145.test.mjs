import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-lehtimaen-opiston-uimahalli",r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.amenities?.hotTub===false);
const at="2027-01-02T11:00:00Z";
test("Lehtimäki three current therapy basins has no separate warm whirlpool",async()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 s.reservationOnly=true;
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 const reversed=structuredClone(s);if(before.amenities.hotTub===undefined)delete reversed.amenities.hotTub;else reversed.amenities.hotTub=before.amenities.hotTub;assert.deepEqual(reversed,before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 for(const [field,value] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["pools",[{name:"Other"}]],["poolCount",2],["reservationOnly",false]]){
 const next={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities.hotTub?.available??null,null);}
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
});
