import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const at="2027-01-02T11:30:00Z";
for(const id of ["fi-valkjarven-talviuinti-hausjarvi"]){
 test(id+" municipal exact winter sauna buildings only",async()=>{
 const r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.scoped123Amenity);
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const before=structuredClone(s);const q=(await collectionHealth(cat,new Date(at))).queue;
 for(const key of ["hotTub","gym"])assert.ok(q.some(v=>v.section===id&&v.field===key));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));const back=structuredClone(s);
 for(const key of ["hotTub","gym"]){assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,"2027-05-31");if(before.amenities[key]===undefined)delete back.amenities[key];else back.amenities[key]=before.amenities[key];}
 assert.deepEqual(back,before);const nextq=(await collectionHealth(cat,new Date(at))).queue;
 for(const key of ["hotTub","gym"])assert.ok(!nextq.some(v=>v.section===id&&v.field===key));
 for(const [field,value] of [["id","other"],["address","other"],["environment","outdoor"],["website","https://example.org"],["reservationOnly",true],["pools",[{name:"Other"}]]]){
 const next={...structuredClone(before),[field]:value};recordFinnishVisitorFacts(next,e,at);for(const key of ["hotTub","gym"])assert.equal(next.amenities[key]?.available??null,null);}
 assert.equal(recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at),false);
 });
}
