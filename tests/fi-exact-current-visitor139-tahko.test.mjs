import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-02T08:00:00Z",id="fi-metsakylpyla-lahde-tahko",key="divingTower";
const rows=[{name:"Lämminvesiallas (ulkoallas)",kind:"leisure"},{name:"Lähdevesiallas (ulkoallas)",kind:"leisure"},{name:"Allaspaviljongin lämpimät altaat",kind:"leisure",quantity:3}];
test("Tahko Lähde exact five leisure basins and no tower inside sole public spa preserve prior evidence and unknown geometry/temperature",async()=>{
 const review=finnishVisitorReviews.find(r=>r.section===id),e=review.entries.find(x=>x.scoped123Amenity&&x.amenities.divingTower===false),p=review.entries.find(x=>x.tahkoFiveBasins139);
 const f=structuredClone(fi.facilities.find(x=>x.id===id)),s=f.sections[0],cat={...fi,facilities:[f]};
 assert.deepEqual(s.pools,[]);assert.equal(recordFinnishVisitorFacts(s,e,at),false);
 const prior=structuredClone(s);
 assert.ok(recordFinnishVisitorFacts(s,p,at));assert.deepEqual(s.pools,rows);assert.deepEqual({...s,pools:prior.pools},prior);
 assert.equal(recordFinnishVisitorFacts(s,p,at),false);
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 const old=structuredClone(s),before=(await collectionHealth(cat,new Date(at))).queue;for(const k of [key,"temperature","dimensions"])assert.ok(before.some(q=>q.section===id&&q.field===k));
 assert.ok(applyFinnishVisitorFacts(cat,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities[key].available,false);assert.equal(s.amenities[key].validTo,e.negativeProofThrough);assert.equal(s.amenities[key].source.url,e.url);
 assert.match(s.amenities[key].note,/muita Tahkon/);assert.equal(s.amenities.gym.available,false);assert.equal(s.amenities.hotTub.available,false);
 const masked={...s.amenities};masked[key]=old.amenities[key];assert.deepEqual(masked,old.amenities);assert.deepEqual(s.pools,rows);assert.deepEqual(s.admission,old.admission);assert.deepEqual(s.hours,old.hours);
 const after=(await collectionHealth(cat,new Date(at))).queue;assert.ok(!after.some(q=>q.section===id&&q.field===key));for(const k of ["temperature","dimensions"])assert.ok(after.some(q=>q.section===id&&q.field===k));
 s.amenities[key]={available:null};
 for(const [field,value] of [["id","fi-other"],["name","other"],["address","other"],["environment","indoor"],["website","https://example.org/"],["reservationOnly",false],["pools",[]],["pools",[{...rows[0]},rows[1],{...rows[2],quantity:2}]]]){
  const old=s[field];s[field]=value;recordFinnishVisitorFacts(s,e,at);s[field]=old;assert.equal(s.amenities[key].available,null);
 }
 recordFinnishVisitorFacts(s,{...e,digest:"wrong"},at);assert.equal(s.amenities[key].available,null);
 const independentPool={name:"Independent basin",kind:"leisure",length:11};s.pools=[independentPool];assert.equal(recordFinnishVisitorFacts(s,p,at),false);assert.deepEqual(s.pools,[independentPool]);
});
