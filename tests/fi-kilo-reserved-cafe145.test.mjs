import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kilon-uimahalli",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T11:00:00Z",review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.cafe===false);
test("Kilo reserved FitPit pool service has no dedicated cafe, separate office restaurant preserved",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 assert.equal(s.website,review.website); assert.equal(s.address,review.address); assert.ok(s.reservationOnly);
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="cafe"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.cafe.available,false);assert.equal(s.amenities.cafe.validTo,"2027-06-30");assert.equal(s.amenities.cafe.source.checkedAt,e.checkedAt);assert.match(s.amenities.cafe.note,/henkilöstöravintolan/);
 assert.deepEqual({...s,amenities:{...s.amenities,cafe:before.amenities.cafe}},before);assert.equal(s.amenities.gym.available,null);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="cafe"));assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field==="cafe"));
 s.amenities.cafe={available:null};for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",false],["pools",[{name:"Other"}]]]){const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.cafe.available,null);}
 const length=s.pools[0].length;s.pools[0].length=50;recordFinnishVisitorFacts(s,e,at);s.pools[0].length=length;assert.equal(s.amenities.cafe.available,null);recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.cafe.available,null);
 s.amenities.cafe={available:true,source:{url:"https://example.org/independent-cafe",checkedAt:at}};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.cafe.available,true);
});
