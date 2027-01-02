import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kokemaen-uimahalli",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T11:00:00Z",review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.divingTower===false);
test("Kokemäki completed indoor swimming basins have no fixed diving tower",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 s.website=review.website; s.address=review.address; // exact archived prior identity, prior verified address and named inventory apply first
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="divingTower"));
 const historic=new Date(Date.parse(e.checkedAt)+1).toISOString();assert.ok(applyFinnishVisitorFacts(cat,historic));assert.ok(isCatalogue(cat));assert.equal(s.amenities.divingTower.available,false);assert.equal(s.amenities.divingTower.validTo,"2027-06-30");assert.equal(s.amenities.divingTower.source.checkedAt,e.checkedAt);assert.match(s.amenities.divingTower.note,/kiinteää kerroshyppytornia/);
 assert.deepEqual({...s,amenities:{...s.amenities,divingTower:before.amenities.divingTower}},before);assert.equal(s.amenities.hotTub.available,false);
 const successor=finnishVisitorReviews.filter(r=>r.section===id).flatMap(r=>r.entries).find(x=>x.scoped152Source&&x.amenities?.gym===false);
 assert.ok(successor);assert.ok(Date.parse(historic)<Date.parse(successor.checkedAt));
 const exactTower=structuredClone(s);assert.ok(applyFinnishVisitorFacts(cat,at));assert.equal(s.amenities.gym.available,false);
 assert.equal(s.amenities.gym.validTo,"2027-06-30");assert.deepEqual(s.amenities.gym.source,{url:successor.url,checkedAt:successor.checkedAt});
 assert.deepEqual({...s,amenities:{...s.amenities,gym:exactTower.amenities.gym}},exactTower);assert.ok(isCatalogue(cat));
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="divingTower"));assert.ok((await collectionHealth(cat,new Date("2027-07-01"))).queue.some(v=>v.section===id&&v.field==="divingTower"));
 s.amenities.divingTower={available:null};for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.divingTower.available,null);}
 const length=s.pools[0].length;s.pools[0].length=50;recordFinnishVisitorFacts(s,e,at);s.pools[0].length=length;assert.equal(s.amenities.divingTower.available,null);recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.divingTower.available,null);
 s.amenities.divingTower={available:true,source:{url:"https://example.org/independent-tower",checkedAt:at}};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.divingTower.available,true);
});
