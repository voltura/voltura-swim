import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {recordFinnishVisitorFacts,applyFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id="fi-kamp-spa",r=finnishVisitorReviews.find(r=>r.section===id),e=r.entries.find(e=>e.amenities?.hotTub===false),at="2027-01-02T11:30:00Z";
test("Kämp current dedicated 10m swimming pool and cold plunge lack separate warm whirlpool only",async()=>{
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],cat={...catalogue,facilities:[f]};
 applyFinnishVisitorFacts(cat,new Date(Date.parse(e.checkedAt)-1).toISOString());
 // Actual143 current runtime exact already-reviewed geometry and cold basin;
 // curated seed names and note-form geometry remain deliberately unchanged.
 s.pools=[{name:"Virkistysallas",kind:"leisure",length:10,depthMaximum:1.2},{name:"Kylmäallas",kind:"leisure"}];
 s.sources.poolMeasurements={url:"https://kampspa.com/faq",checkedAt:"2027-01-01T02:25:58.615Z"};
 const before=structuredClone(s);
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 assert.ok(recordFinnishVisitorFacts(s,e,at));assert.ok(isCatalogue(cat));assert.equal(s.amenities.hotTub.available,false);assert.equal(s.amenities.hotTub.validTo,"2027-06-30");
 const rev=structuredClone(s);if(before.amenities.hotTub===undefined)delete rev.amenities.hotTub;else rev.amenities.hotTub=before.amenities.hotTub;assert.deepEqual(rev,before);
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(v=>v.section===id&&v.field==="hotTub"));
 for(const alter of [s=>s.address="other",s=>s.reservationOnly=false,s=>s.pools[0].depthMaximum=1.5,s=>s.pools.push({name:"Independent pool"}),s=>s.sources.poolMeasurements={url:"https://example.org",checkedAt:at},s=>s.poolCount=2]){
  const next=structuredClone(before);alter(next);const prior=structuredClone(next);assert.ok(!recordFinnishVisitorFacts(next,e,at));assert.deepEqual(next,prior);}
 const other=structuredClone(before);other.amenities.hotTub={available:true,source:{url:"https://example.org",checkedAt:at}};const previous=structuredClone(other);recordFinnishVisitorFacts(other,e,at);assert.deepEqual(other,previous);
 assert.ok(!recordFinnishVisitorFacts(before,{...e,digest:"wrong"},at));
});
