import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {flakeDatePrice123,flakeDatePriceOffer123,applyFlakeDatePrice123} from "../scripts/norwegian-flake-date-price123.mjs";
import {applyReviewedSections} from "../scripts/nordic-reviewed-sections.mjs";
import {applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
import {admissionVisible} from "../src/model.ts";
const now="2027-01-01T23:30:00Z",before="2027-01-01T21:17:28.056Z";
const get=(c,r)=>c.facilities.find(f=>f.id===r.id);
const entry=f=>({facility:structuredClone(f),section:structuredClone(f.sections[0])});
test("Exact observed Jan2 Flake offers only; no fabricated pricing unit, availability or restamp",()=>{
  for(const r of flakeDatePrice123){
    const f=structuredClone(get(seed,r)),s=f.sections[0],e=entry(f),old=structuredClone(s);
    assert.equal(applyFlakeDatePrice123(f,s,e,before),false);
    assert.equal(applyFlakeDatePrice123(f,s,e,"2027-01-03T00:00:00Z"),false);
    for(const mutate of [s=>s.address="Other address",s=>s.website="https://invalid.example/",s=>s.environment="outdoor",s=>s.reservationOnly=false,s=>s.memberSwimming=true,s=>s.nonPublicAccess=true,s=>s.admission=[{url:"https://example.com/",checkedAt:now,prices:["99 kr"]}]]){
      const x=structuredClone(s);mutate(x);const other=structuredClone(x);
      assert.equal(applyFlakeDatePrice123(f,x,e,now),false);assert.deepEqual(x,other);
    }
    const wrong=entry(f);wrong.facility.operator="Other operator";
    assert.equal(applyFlakeDatePrice123(f,s,wrong,now),false);
    assert.equal(applyFlakeDatePrice123(f,s,e,now),true);
    assert.deepEqual(s.admission,[flakeDatePriceOffer123(r)]);
    assert.equal(s.admission[0].checkedAt,r.observed);
    assert.equal(admissionVisible(s.admission[0],new Date(now)),true);
    assert.equal(admissionVisible(s.admission[0],new Date("2027-01-02T22:00:00Z")),false);
    assert.equal(admissionVisible(s.admission[0],new Date("2027-01-03T00:00:00Z")),false);
    const once=structuredClone(s);
    assert.equal(applyFlakeDatePrice123(f,s,e,now),false);assert.deepEqual(s,once);
    delete s.admission;assert.deepEqual(s,old);
  }
});
async function verify(c){
  applyReviewedSections(c,seed,before);applyReviewedSections(c,seed,before);
  const old=structuredClone(c),b=await collectionHealth(c,new Date(now));
  // Exercise the real per-section visitor stage; unrelated later same-day
  // cohorts are not part of this test's three-venue ownership scope.
  for(const r of flakeDatePrice123){
    const f=get(c,r);applyNordicVisitorReview("no",f,f.sections[0],entry(f),now);
  }
  for(const r of flakeDatePrice123){
    const s=get(c,r).sections[0],prior=get(old,r).sections[0];
    prior.admission=[flakeDatePriceOffer123(r)];assert.deepEqual(s,prior);
  }
  assert.deepEqual(c.facilities,old.facilities);
  const a=await collectionHealth(c,new Date(now)),key=q=>q.section+"|"+q.field,ak=new Set(a.queue.map(key)),bk=new Set(b.queue.map(key));
  assert.deepEqual([...bk].filter(k=>!ak.has(k)).sort(),flakeDatePrice123.map(r=>r.id+"|admission").sort());
  assert.deepEqual([...ak].filter(k=>!bk.has(k)),[]);
  const once=structuredClone(c);
  for(const r of flakeDatePrice123){const f=get(c,r);applyNordicVisitorReview("no",f,f.sections[0],entry(f),now);}
  assert.deepEqual(c,once);
  validateMarketCatalogue("no",c);
}
test("Seed same-clock dated offers close only the three admission questions",()=>verify(structuredClone(seed)));
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual same-clock dated offers close only the three admission questions",()=>verify(JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8"))));
