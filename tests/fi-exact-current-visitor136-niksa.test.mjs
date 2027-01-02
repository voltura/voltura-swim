import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T05:30:00Z",id="fi-niksaaren-talviuintipaikka-salo";
const review=finnishVisitorReviews.find(r=>r.section===id&&r.entries.some(e=>e.scoped123Amenity));
const e=review.entries.find(x=>x.scoped123Amenity&&x.amenities.hotTub===false),keys=["hotTub","cafe"];
test("Niksaari ordinary permanent sauna rooms, dated advertised event tub and food preserved",async()=>{
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 applyFinnishVisitorFacts(cat,"2027-01-02T03:16:10.001Z");
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;
 for(const k of keys)assert.ok(before.some(q=>q.section===id&&q.field===k));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));
 for(const k of keys){assert.equal(s.amenities[k].available,false);assert.equal(s.amenities[k].validTo,"2027-04-30");assert.equal(s.amenities[k].source.url,e.url);assert.equal(s.amenities[k].source.checkedAt,e.checkedAt);}
 assert.match(s.amenities.hotTub.note,/13.–14.2.2027/);
 assert.match(s.amenities.cafe.note,/13.–14.2.2027/);
 const masked={...s.amenities};for(const k of keys){if(old.amenities[k]===undefined)delete masked[k];else masked[k]=old.amenities[k];}
 assert.deepEqual(masked,old.amenities);
 assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);assert.equal(s.reservationOnly,old.reservationOnly);
 const after=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date("2027-05-01T00:00:00Z"))).queue;
 for(const k of keys){assert.ok(!after.some(q=>q.section===id&&q.field===k));assert.ok(expired.some(q=>q.section===id&&q.field===k));}
 for(const k of keys)s.amenities[k]={available:null};
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","indoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;for(const k of keys)assert.equal(s.amenities[k].available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(s.amenities[k].available,null);
 const independent={available:true,source:{url:"https://example.org/",checkedAt:at}};
 s.amenities.hotTub=independent;recordFinnishVisitorFacts(s,e,at,true);assert.deepEqual(s.amenities.hotTub,independent);
});
