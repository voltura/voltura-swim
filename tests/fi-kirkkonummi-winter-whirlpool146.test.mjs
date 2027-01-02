import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const ids=["fi-lamminjarven-talviuintipaikka-kirkkonummi","fi-syvajarven-talviuintipaikka-kirkkonummi"],at="2027-01-02T11:30:00Z",fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
for(const id of ids)test("Kirkkonummi exact winter changing service has no separate warm whirlpool: "+id,async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities?.hotTub===false);
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 const before=structuredClone(s),q=(await collectionHealth(cat,new Date(at))).queue;assert.ok(q.some(v=>v.section===id&&v.field==="hotTub"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-04-30");assert.equal(s.amenities.hotTub.source.checkedAt,e.checkedAt);assert.match(s.amenities.hotTub.note,/pukukontti/);
 assert.deepEqual({...s,amenities:{...s.amenities,hotTub:before.amenities.hotTub}},before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));assert.ok((await collectionHealth(cat,new Date("2027-05-01"))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 s.amenities.hotTub={available:null};for(const [field,value] of [["location",[0,0]],["id","fi-other"],["name","other"],["address","other"],["environment","indoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities.hotTub.available,null);}
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities.hotTub.available,null);
 const other=structuredClone(fi.facilities.find(x=>x.id===ids.find(i=>i!==id))).sections[0];recordFinnishVisitorFacts(other,e,at);assert.equal(other.amenities.hotTub?.available??null,null);
 s.amenities.hotTub={available:true,source:{url:"https://example.org/independent-tub",checkedAt:at}};recordFinnishVisitorFacts(s,e,at);assert.equal(s.amenities.hotTub.available,true);
});
