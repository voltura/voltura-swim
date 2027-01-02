import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kontulan-uimahalli",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T10:30:00Z",review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.cafe===false);
test("Kontula ordinary sports hall has no dedicated own cafe",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 s.website=review.website; // exact current retained municipal website
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="cafe"));
 const historic=new Date(Date.parse(e.checkedAt)+1).toISOString();assert.ok(applyFinnishVisitorFacts(cat,historic));assert.ok(isCatalogue(cat));assert.equal(s.amenities.cafe.available,false);assert.equal(s.amenities.cafe.validTo,"2027-06-30");assert.equal(s.amenities.cafe.source.checkedAt,e.checkedAt);assert.match(s.amenities.cafe.note,/ostoskeskuksen erilliset/);
 assert.deepEqual({...s,amenities:{...s.amenities,cafe:before.amenities.cafe}},before);assert.equal(s.amenities.gym.available,true);
 const successor=review.entries.find(x=>x.scoped152Source&&x.amenities?.divingTower===false&&x.amenities?.babysim===false);
 assert.ok(successor);assert.ok(Date.parse(historic)<Date.parse(successor.checkedAt));
 const exactCafe=structuredClone(s);assert.ok(applyFinnishVisitorFacts(cat,at));
 for(const key of ["divingTower","babysim"]){
   assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,"2027-03-31");
   assert.deepEqual(s.amenities[key].source,{url:successor.url,checkedAt:successor.checkedAt});
 }
 const restored=structuredClone(s);
 for(const key of ["divingTower","babysim"])if(exactCafe.amenities[key]===undefined)delete restored.amenities[key];else restored.amenities[key]=exactCafe.amenities[key];
 assert.deepEqual(restored,exactCafe);assert.ok(isCatalogue(cat));
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="cafe"));assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field==="cafe"));
 s.amenities.cafe={available:null};for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.cafe.available,null);}
 const length=s.pools[0].length;s.pools[0].length=50;recordFinnishVisitorFacts(s,e,at);s.pools[0].length=length;assert.equal(s.amenities.cafe.available,null);recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.cafe.available,null);
 s.amenities.cafe={available:true,source:{url:"https://example.org/independent-cafe",checkedAt:at}};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.cafe.available,true);
});
