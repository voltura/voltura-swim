import {readFileSync} from "node:fs";
import {test} from "node:test";
import assert from "node:assert/strict";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-harjavallan-uimahalli";
const at="2027-01-02T09:00:00Z";
const checkedAt="2027-01-02T05:16:56.312Z";
const entry=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.amenities?.hotTub===false&&e.checkedAt===checkedAt);
const fi=JSON.parse(readFileSync(new URL("../public/pilots/fi/catalog.v1.json",import.meta.url),"utf8"));
function seed(){const f=structuredClone(fi.facilities.find(f=>f.id===id));return {f,s:f.sections[0],cat:{...fi,facilities:[f]}};}
test("Harjavalta complete six-basin owner and installed inventory establish no separate warm whirlpool",async()=>{
 const {cat,s}=seed();
 // Keep all pre-existing independent reviewed admission/visitor facts.
 applyFinnishVisitorFacts(cat,"2027-01-02T05:16:56.311Z");
 const before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="hotTub"));
 applyFinnishVisitorFacts(cat,at);
 assert.ok(isCatalogue(cat));assert.equal(s.amenities.hotTub.available,false);
 assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 assert.match(s.amenities.hotTub.note,/Monitoimialtaan hierontapisteet kuuluvat samaan altaaseen/u);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="hotTub"));
 assert.ok((await collectionHealth(cat,new Date("2027-07-01T00:00:00Z"))).queue.some(q=>q.section===id&&q.field==="hotTub"));
 assert.deepEqual(s.pools.slice(0,2),before.pools);
 assert.deepEqual(s.pools.slice(2),[{name:"Opetusallas",kind:"teaching"},{name:"Tenava-allas",kind:"leisure"},{name:"Kylmävesiallas",kind:"leisure"},{name:"Liukumäen pysäytysallas",kind:"leisure"}]);
 for(const key of ["hours","admission","address","reservationOnly","sources"])assert.deepEqual(s[key],before[key],key);
});
test("Harjavalta separate whirlpool evidence cannot touch alternate section, geometry, other identity or newer independent evidence",()=>{
 const {s}=seed(),before=structuredClone(s);
 for(const change of [
  x=>{x.address="Other address";},x=>{x.website="https://example.com/other";},
  x=>{x.pools.push({name:"Other",length:3});},x=>{x.pools[0].quantity=2;},
  x=>{x.environment="outdoor";},x=>{x.reservationOnly=true;},x=>{x.id="other";}
 ]){const bad=structuredClone(s);change(bad);recordFinnishVisitorFacts(bad,entry,at);assert.equal(bad.amenities.hotTub?.available??null,null);}
 recordFinnishVisitorFacts(s,entry,at);assert.equal(s.amenities.hotTub.available,false);
 s.amenities.hotTub=before.amenities.hotTub;assert.deepEqual(s,before);
 recordFinnishVisitorFacts(s,{...entry,digest:"0".repeat(64)},at);assert.equal(s.amenities.hotTub.available,null);
 recordFinnishVisitorFacts(s,entry,"2027-07-01T00:00:00Z");assert.equal(s.amenities.hotTub.available,null);
 s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:"2027-01-02T07:00:00Z"}};
 recordFinnishVisitorFacts(s,entry,at,true);assert.equal(s.amenities.hotTub.available,true);
});

test("Harjavalta named physical inventory only appends four exact unmeasured categories",()=>{
 const {s}=seed(),before=structuredClone(s),review=finnishVisitorReviews.find(r=>r.section===id).entries.find(e=>e.namedPhysicalInventory&&e.checkedAt===checkedAt);
 assert.ok(review);
 for(const alter of [x=>{x.pools[0].length=25;},x=>{x.pools.push({name:"New independent pool"});},x=>{x.website="https://example.com/other";},x=>{x.sources.poolMeasurements={url:"https://example.com/other",checkedAt};},x=>{x.reservationOnly=true;}]){
  const bad=structuredClone(s);alter(bad);const old=structuredClone(bad);recordFinnishVisitorFacts(bad,review,at);assert.deepEqual(bad,old);
 }
 recordFinnishVisitorFacts(s,review,at);assert.deepEqual(s.pools.slice(0,2),before.pools);assert.equal(s.pools.length,6);
 const once=structuredClone(s);recordFinnishVisitorFacts(s,review,at);assert.deepEqual(s,once);
 const undone=structuredClone(s);undone.pools=before.pools;assert.deepEqual(undone,before);
});
