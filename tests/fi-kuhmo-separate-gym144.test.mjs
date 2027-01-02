import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kuhmon-uimahalli",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T10:30:00Z",review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.gym===false);
test("Kuhmo ordinary swimming building has a separate nearby public gym",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 s.website=review.website; // exact current retained registry website, not a scope transfer
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="gym"));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.equal(s.amenities.gym.source.checkedAt,e.checkedAt);assert.match(s.amenities.gym.note,/Martinpolku 4/);
 assert.deepEqual({...s,amenities:{...s.amenities,gym:before.amenities.gym}},before);assert.equal(s.amenities.classes.available,true);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="gym"));assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field==="gym"));
 s.amenities.gym={available:null};for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.gym.available,null);}
 const length=s.pools[0].length;s.pools[0].length=50;recordFinnishVisitorFacts(s,e,at);s.pools[0].length=length;assert.equal(s.amenities.gym.available,null);recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.gym.available,null);
 s.amenities.gym={available:true,source:{url:"https://example.org/independent-gym",checkedAt:at}};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.gym.available,true);
});
