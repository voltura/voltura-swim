import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T06:30:00Z";
for(const [id,keys,validTo,note] of [
 ["fi-hayrylan-avantouintipaikka",["gym","hotTub","cafe"],"2027-04-30",/sataman erillinen ravintola/i],
 ["fi-santtion-talviuintipaikka-uusikaupunki",["gym","hotTub","cafe"],"2027-04-16",/leirintäalueen/],
 ["fi-furuvikin-rantasauna-helsinki",["divingTower"],"2027-06-30",/erillinen viereisestä kaupungin/]
])test(id+" exact own winter or shore scope, preserve all independent facilities",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&Object.keys(x.amenities).join()===keys.join());
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 applyFinnishVisitorFacts(cat,"2027-01-02T03:03:45.694Z");
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;
 for(const k of keys)assert.ok(before.some(q=>q.section===id&&q.field===k));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));
 for(const k of keys){assert.equal(s.amenities[k].available,false);assert.equal(s.amenities[k].validTo,validTo);assert.equal(s.amenities[k].source.url,e.url);assert.equal(s.amenities[k].source.checkedAt,e.checkedAt);}
 assert.match(s.amenities[keys.at(-1)].note,note);
 const masked={...s.amenities};for(const k of keys){if(old.amenities[k]===undefined)delete masked[k];else masked[k]=old.amenities[k];}
 assert.deepEqual(masked,old.amenities);
 assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);assert.equal(s.reservationOnly,old.reservationOnly);
 const after=(await collectionHealth(cat,new Date(at))).queue,expired=(await collectionHealth(cat,new Date(Date.parse(validTo)+86400000))).queue;
 for(const k of keys){assert.ok(!after.some(q=>q.section===id&&q.field===k));assert.ok(expired.some(q=>q.section===id&&q.field===k));}
 for(const k of keys)s.amenities[k]={available:null};
 const mutations=[["id","fi-other"],["name","other"],["address","other"],["environment",s.environment==="indoor"?"outdoor":"indoor"],["website","https://example.org/"],["reservationOnly",!s.reservationOnly],["pools",[{name:"Other"}]]];
 if(id!=="fi-furuvikin-rantasauna-helsinki")mutations.push(["location",[65,24]]);
 for(const [field,value] of mutations){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;for(const k of keys)assert.equal(s.amenities[k].available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);for(const k of keys)assert.equal(s.amenities[k].available,null);
 const independent={available:true,source:{url:"https://example.org/",checkedAt:at}};
 s.amenities[keys[0]]=independent;recordFinnishVisitorFacts(s,e,at,true);assert.deepEqual(s.amenities[keys[0]],independent);
});
