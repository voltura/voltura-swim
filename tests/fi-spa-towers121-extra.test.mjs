import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/fi/catalog.v1.json" with {type:"json"};
import {fiSpaTowers121ExtraReviews as reviews,recordFiSpaTowers121Extra} from "../scripts/fi-spa-towers121-extra.mjs";
import {finnishVisitorReviews} from "../scripts/fi-reviewed-visitor-facts.mjs";
import {applyFinnishVisitorFacts,recordFinnishVisitorFacts} from "../scripts/fi-visitor-facts.mjs";
import {finnishVisitorPages} from "../scripts/fi-visitor-pages.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T22:30:00Z",until="2027-07-01T00:00:00Z";
const fFor=r=>structuredClone(catalogue.facilities.find(f=>f.id===(r.facility??r.section)));
const sFor=(f,r)=>f.sections.find(s=>s.id===r.section);
for(const r of reviews){
  const now=r.section==="fi-arctic-forest-spa-rovaniemi"?"2027-01-02T11:30:00Z":"2027-01-01T22:30:00Z";
  test(r.section+" exact dedicated spa excludes fixed diving tower",async()=>{
    const f=fFor(r),s=sFor(f,r),e=r.entries[0],cat={...catalogue,facilities:[f]};
    // Existing independently reviewed geometry/temperatures first.
    assert.ok(applyFinnishVisitorFacts(cat,"2027-01-01T20:00:00Z"));
    const before=structuredClone(s);
    assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
    assert.ok(recordFinnishVisitorFacts(s,e,now));
    assert.deepEqual(s.amenities.divingTower,{available:false,source:{url:e.url,checkedAt:e.checkedAt},validTo:e.negativeProofThrough,note:e.amenityNotes.divingTower});
    const unchanged=structuredClone(s);unchanged.amenities=before.amenities;
    if(e.scopedNote){assert.ok(s.visit.notes.includes(e.scopedNote));assert.ok(s.visit.links.some(l=>l.url===e.url));unchanged.visit=before.visit}
    assert.deepEqual(unchanged,before);assert.ok(!recordFinnishVisitorFacts(s,e,now));assert.ok(isCatalogue(cat));
    assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
    assert.ok((await collectionHealth(cat,new Date(until))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
    const pages=finnishVisitorPages("fi",f,now,true);
    assert.ok(pages.some(p=>p.entry.spaPhysical121Extra&&p.keys.includes("divingTower")));
    assert.ok(!finnishVisitorPages("fi",f,until,true).some(p=>p.entry.spaPhysical121Extra));
    assert.equal(finnishVisitorReviews.filter(x=>x.section===r.section&&x.entries.some(e=>e.spaPhysical121Extra)).length,1);
  });
  test(r.section+" prior receipt and identity strict; independent tower assertion preserved",()=>{
    const e=r.entries[0];
    for(const alter of [s=>s.address="Other address",s=>s.name="Wrong name",s=>s.website="https://other.example/",
      s=>s.reservationOnly=!s.reservationOnly,s=>s.poolCount=99,s=>s.pools.push({name:"New independent pool"}),s=>s.environment="outdoor",
      s=>s.sources.poolMeasurements={url:"https://other.example/",checkedAt:now}]){
      const s=sFor(fFor(r),r);alter(s);const b=structuredClone(s);
      assert.ok(!recordFiSpaTowers121Extra(s,e,now));assert.deepEqual(s,b);
    }
    const s=sFor(fFor(r),r),b=structuredClone(s);
    for(const [proof,clock] of [[e,"2026-12-31T23:59:59Z"],[e,until],[{...e,digest:"0".repeat(64)},now]]){
      assert.ok(!recordFiSpaTowers121Extra(s,proof,clock));assert.deepEqual(s,b);
    }
    s.amenities.divingTower={available:true,source:{url:"https://other.example/",checkedAt:now}};
    const independent=structuredClone(s.amenities.divingTower);recordFiSpaTowers121Extra(s,e,now);
    assert.deepEqual(s.amenities.divingTower,independent);
  });
}
test("Paanu foot bath note only; adjacent Härmän ordinary pool facilities untouched",()=>{
  const r=reviews[1],f=fFor(r),s=sFor(f,r),cat={...catalogue,facilities:[f]};
  applyFinnishVisitorFacts(cat,"2027-01-01T20:00:00Z");const b=structuredClone(s),main=structuredClone(f.sections.filter(x=>x.id!==r.section));
  assert.ok(recordFiSpaTowers121Extra(s,r.entries[0],now));assert.deepEqual(s.pools,b.pools);
  assert.ok(s.visit.notes.some(n=>n.includes("38 °C")&&n.includes("6–8 °C")&&n.includes("jalkakylpy")));
  assert.deepEqual(f.sections.filter(x=>x.id!==r.section),main);
});
