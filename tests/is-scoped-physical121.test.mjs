import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandScopedPhysical121Reviews as rules} from "../scripts/iceland-scoped-physical121.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T22:30:00Z";
const site=r=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
const source=r=>({url:r.url,checkedAt:r.checkedAt});
for(const r of rules){
  test(r.sectionId+" scoped complete soaking facilities exclude dedicated fixed diving tower",async()=>{
    const f=site(r),[s]=f.sections,b=structuredClone(s),cat={...catalogue,facilities:[f]};
    assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
    assert.ok(recordNordicVisitorFacts(s,r,source(r)));
    assert.deepEqual(s.amenities.divingTower,{available:false,source:source(r),validTo:r.validTo,guidance:r.amenityGuidance.divingTower});
    const unchanged=structuredClone(s);delete unchanged.amenities.divingTower;
    assert.deepEqual(unchanged,b);assert.ok(isCatalogue(cat));
    assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
    assert.ok((await collectionHealth(cat,new Date(r.until))).queue.some(q=>q.section===s.id&&q.field==="divingTower"));
    const f2=site(r),s2=f2.sections[0];assert.ok(applyNordicVisitorReview("is",f2,s2,{facility:f2,section:s2},now));
    assert.deepEqual(s2.amenities.divingTower,s.amenities.divingTower);
    const page=nordicReviewedArticles("is",f2,now,true).find(p=>p.rules.includes(r));assert.ok(page);assert.ok(page.keys.includes("divingTower"));
    assert.ok(page.rules.every(other=>other.digest===r.digest));
    assert.ok(!nordicReviewedArticles("is",f2,r.until,true).some(p=>p.rules.includes(r)));
  });
  test(r.sectionId+" accepts no other scope, older or independent evidence",()=>{
    for(const alter of [
      s=>s.address="Other address",s=>s.name="Other venue",s=>s.website="https://example.com/",
      s=>s.reservationOnly=!s.reservationOnly,s=>s.poolCount=99,s=>s.pools.push({name:"Other basin"}),
      s=>s.environment="different",s=>s.amenities.divingTower={available:true,source:{url:"https://other.example/",checkedAt:now}},
      s=>s.amenities.divingTower={available:null,source:{url:"https://other.example/",checkedAt:now}},
    ]){
      const s=site(r).sections[0];alter(s);const b=structuredClone(s);
      assert.ok(!recordNordicVisitorFacts(s,r,source(r)));assert.deepEqual(s,b);
    }
    const original=site(r).sections[0],base=structuredClone(original);
    for(const [review,proof] of [[{...r,digest:"0".repeat(64)},source(r)],
      [r,{url:"https://example.com/other",checkedAt:r.checkedAt}],[r,{url:r.url,checkedAt:r.until}],
      [r,{url:r.url,checkedAt:"2026-12-31T00:00:00Z"}]]){
      assert.ok(!recordNordicVisitorFacts(original,review,proof));assert.deepEqual(original,base);
    }
  });
}
