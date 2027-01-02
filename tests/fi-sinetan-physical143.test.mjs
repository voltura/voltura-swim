import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-sinetan-saunahuone-rovaniemi",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T10:00:00Z",review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.hotTub===false);
test("Sinetän owner complete service and cold basin scope supports two precise negatives",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 // Exact previously collected single cold basin, from existing owner
 // measurement review (static distribution fixture predates that refresh).
 s.pools=[{name:"Kylmäallas (lämpötila vaihtelee sään mukaan)",kind:"leisure",depth:[1.5,1.5],temperature:[4,10],temperatureSource:{url:e.url,checkedAt:"2026-12-30T04:25:57.997Z"}}];
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;
 for(const field of ["gym","hotTub"])assert.ok(q.some(v=>v.section===id&&v.field===field),field);
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));
 for(const field of ["gym","hotTub"]){assert.equal(s.amenities[field].available,false);assert.equal(s.amenities[field].validTo,"2027-06-30");assert.equal(s.amenities[field].source.checkedAt,e.checkedAt);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field===field));assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field===field));}
 assert.deepEqual({...s,amenities:{...s.amenities,gym:before.amenities.gym,hotTub:before.amenities.hotTub}},before);
 const base=structuredClone(before);
 for(const [field,value] of [["location",[0,0]],["id","fi-other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["pools",[{name:"Other"}]]]){
 const next={...structuredClone(base),[field]:value};recordFinnishVisitorFacts(next,e,at);assert.equal(next.amenities.gym.available,null);assert.equal(next.amenities.hotTub.available,null);}
 const bad=structuredClone(base);bad.pools[0].temperature=[30,33];recordFinnishVisitorFacts(bad,e,at);assert.equal(bad.amenities.hotTub.available,null);
 recordFinnishVisitorFacts(base,{...e,digest:"wrong"},at);assert.equal(base.amenities.hotTub.available,null);
 base.amenities.gym={available:true,source:{url:"https://example.org/gym",checkedAt:at}};recordFinnishVisitorFacts(base,e,at);assert.equal(base.amenities.gym.available,true);
});
