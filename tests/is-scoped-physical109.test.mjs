import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandScopedPhysical109Reviews as rules} from "../scripts/iceland-scoped-physical109.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {worldClassGymEvidence,icelandWorldClassGymReviews} from "../scripts/iceland-worldclass-gym.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T17:35:00Z",late="2027-07-01T00:00:00Z";
const seed=r=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
const source=r=>({url:r.url,checkedAt:r.checkedAt});
for(const r of rules){
  const keys=Object.keys(r.amenities);
  test(r.sectionId+" exact scoped physical questions "+keys.join(", "),async()=>{
    const f=seed(r),s=f.sections[0],before=structuredClone(s),cat={...catalogue,facilities:[f]};
    const pre=await collectionHealth(cat,new Date(now));
    for(const k of keys)assert.ok(pre.queue.some(q=>q.section===s.id&&q.field===k),k);
    assert.ok(recordNordicVisitorFacts(s,r,source(r)));
    for(const k of keys)assert.deepEqual(s.amenities[k],{available:!r.absent.includes(k),source:source(r),validTo:"2027-06-30",guidance:r.amenityGuidance[k]});
    const unchanged=structuredClone(s);for(const k of keys)unchanged.amenities[k]=before.amenities[k];
    assert.deepEqual(unchanged,before);
    assert.ok(isCatalogue(cat));
    const post=await collectionHealth(cat,new Date(now)),expired=await collectionHealth(cat,new Date(late));
    for(const k of keys){
      assert.ok(!post.queue.some(q=>q.section===s.id&&q.field===k),k);
      assert.ok(expired.queue.some(q=>q.section===s.id&&q.field===k),k);
    }
    const exact=seed(r),section=exact.sections[0];
    assert.ok(applyNordicVisitorReview("is",exact,section,{facility:exact,section},now));
    for(const k of keys)assert.deepEqual(section.amenities[k],s.amenities[k]);
    const pages=nordicReviewedArticles("is",exact,now,true).filter(p=>p.rules.includes(r));
    assert.equal(pages.length,1);assert.ok(keys.every(k=>pages[0].keys.includes(k)));
    // A changed shared source edition must not make previously reviewed
    // products and visitor facts unrecheckable.
    assert.ok(pages[0].rules.every(other=>other.digest===r.digest));
    assert.ok(!nordicReviewedArticles("is",exact,late,true).some(p=>p.rules.includes(r)));
  });
  test(r.sectionId+" preserves prior contrary or newer evidence and rejects wrong scope",()=>{
    for(const alter of [
      s=>s.address="Other address",s=>s.name="Other venue",s=>s.website="https://example.com/",
      s=>s.reservationOnly=!s.reservationOnly,s=>s.poolCount=99,s=>s.pools.push({name:"Other basin"}),
      s=>s.environment="different",
    ]){
      const s=seed(r).sections[0];alter(s);const b=structuredClone(s);
      assert.ok(!recordNordicVisitorFacts(s,r,source(r)));assert.deepEqual(s,b);
    }
    const original=seed(r).sections[0],base=structuredClone(original);
    for(const [review,proof] of [[{...r,digest:"0".repeat(64)},source(r)],
      [r,{url:"https://example.com/other",checkedAt:r.checkedAt}],
      [r,{url:r.url,checkedAt:late}],[r,{url:r.url,checkedAt:"2026-12-31T00:00:00Z"}]]){
      assert.ok(!recordNordicVisitorFacts(original,review,proof));assert.deepEqual(original,base);
    }
    for(const replacement of [{available:true,source:{url:"https://example.com/new",checkedAt:now}},
      {available:false,source:{url:"https://example.com/new",checkedAt:now}},
      {available:null,source:{url:"https://example.com/new",checkedAt:now}}]){
      const current=seed(r).sections[0];for(const k of keys)current.amenities[k]=structuredClone(replacement);
      const b=structuredClone(current);
      assert.ok(!recordNordicVisitorFacts(current,r,source(r)));assert.deepEqual(current,b);
    }
    const f=seed(r),section=f.sections[0];
    applyNordicVisitorReview("is",f,section,{facility:f,section},late);
    for(const k of keys)assert.equal(section.amenities[k].available,null);
  });
}
test("World Class separate Árbær venue has its own exact bounded browser projection, not a positive pool gym review",()=>{
  const url="https://www.worldclass.is/stodvar-og-sundlaugar/arbaer";
  const evidence={title:"Árbær | World Class",canonical:url,heading:"ÁRBÆR",address:"Fylkisvegi 6, 110 Reykjavík",
    text:"UM STÖÐINA World Class tækjasal. Árbæjarlaug er beint á móti og korthafar hafa aðgang að henni."};
  assert.ok(Buffer.isBuffer(worldClassGymEvidence(url,evidence)));
  assert.ok(!icelandWorldClassGymReviews.some(r=>r.sectionId==="is-arbaejarlaug"));
  assert.throws(()=>worldClassGymEvidence(url,{...evidence,address:"Fylkisvegi 9, 110 Reykjavík"}));
  assert.throws(()=>worldClassGymEvidence(url,{...evidence,text:"UM STÖÐINA World Class tækjasal."}));
  assert.throws(()=>worldClassGymEvidence("https://www.worldclass.is/stodvar-og-sundlaugar/other",evidence));
});
