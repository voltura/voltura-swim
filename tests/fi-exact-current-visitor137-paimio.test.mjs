import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const id="fi-maauimalan-sauna-paimio",at="2027-01-02T07:00:00Z";
for(const address of [undefined,"Sähköyhtiöntie 193, Paimio"])test("Ankkalampi exact native delegated building plus independent regulator own shore; "+String(address),async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),entries=review.entries;
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 if(address===undefined)delete s.address;else s.address=address;
 applyFinnishVisitorFacts(cat,"2027-01-02T03:40:45.461Z");
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue,keys=["gym","hotTub","cafe","divingTower"];
 for(const k of keys)assert.ok(before.some(q=>q.section===id&&q.field===k));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));
 for(const e of entries)for(const k of Object.keys(e.amenities)){assert.equal(s.amenities[k].available,false);assert.equal(s.amenities[k].validTo,"2027-06-30");assert.equal(s.amenities[k].source.url,e.url);assert.equal(s.amenities[k].source.checkedAt,e.checkedAt);}
 assert.match(s.amenities.divingTower.note,/uimaponttooni/);assert.match(s.amenities.cafe.note,/Pirttitupa/);
 const mask=structuredClone(s);for(const k of keys){if(old.amenities[k]===undefined)delete mask.amenities[k];else mask.amenities[k]=old.amenities[k];}assert.deepEqual(mask,old);
 const after=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue;
 for(const k of keys){assert.ok(!after.some(q=>q.section===id&&q.field===k));assert.ok(expired.some(q=>q.section===id&&q.field===k));s.amenities[k]={available:null};}
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","outdoor"],["website","https://example.org/"],["reservationOnly",true],["pools",[{name:"Other"}]]]){
  const previous=s[field];s[field]=value;for(const e of entries)recordFinnishVisitorFacts(s,e,at);if(previous===undefined)delete s[field];else s[field]=previous;for(const k of keys)assert.equal(s.amenities[k].available,null);
 }
 for(const e of entries)recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(s.amenities[k].available,null);
});
