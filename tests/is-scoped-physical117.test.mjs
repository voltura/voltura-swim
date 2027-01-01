import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandScopedPhysical117Reviews as rules} from "../scripts/iceland-scoped-physical117.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T20:30:00Z";
const seed=r=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
const source=r=>({url:r.url,checkedAt:r.checkedAt});
for(const r of rules){
  const keys=Object.keys(r.amenities),late=r.until;
  test(r.sectionId+" exact scoped physical questions "+keys.join(", "),async()=>{
    const f=seed(r),s=f.sections[0],before=structuredClone(s),cat={...catalogue,facilities:[f]};
    const pre=await collectionHealth(cat,new Date(now));
    for(const k of keys)assert.ok(pre.queue.some(q=>q.section===s.id&&q.field===k),k);
    assert.ok(recordNordicVisitorFacts(s,r,source(r)));
    for(const k of keys)assert.deepEqual(s.amenities[k],{available:!r.absent?.includes(k),source:source(r),validTo:r.validTo,guidance:r.amenityGuidance[k]});
    const unchanged=structuredClone(s);for(const k of keys){if(before.amenities[k]===undefined)delete unchanged.amenities[k];else unchanged.amenities[k]=before.amenities[k];}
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
    for(const k of keys)assert.equal(section.amenities[k]?.available??null,null);
  });
}

import {stokkseyriCafeCorrection117 as correction} from "../scripts/iceland-scoped-physical117.mjs";

test("Stokkseyri coffee tradition is retained; only exact two old source-owned cafe claims reopen",async()=>{
  for(const [stamp,oldGuidance] of [["2026-12-31T15:57:30.000Z",undefined],
    ["2026-12-31T16:47:00.000Z","Drykkir/veitingar í boði samkvæmt rekstraraðila; sérstakt kaffihús er ekki staðfest."]]){
    const f=seed(correction),s=f.sections[0];
    s.amenities.cafe={available:true,source:{url:correction.url,checkedAt:stamp},...(oldGuidance?{guidance:oldGuidance}:{})};
    const before=structuredClone(s),cat={...catalogue,facilities:[f]};
    assert.ok(!(await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="cafe"));
    assert.ok(applyNordicVisitorReview("is",f,s,{facility:f,section:s},now));
    assert.deepEqual(s.amenities.cafe,{available:null});
    assert.ok(s.visit.notes.includes(correction.note));
    assert.ok(s.visit.links.some(l=>l.url===correction.url&&l.title===correction.visitLinkTitle));
    const unchanged=structuredClone(s);unchanged.amenities.cafe=before.amenities.cafe;unchanged.visit=before.visit;assert.deepEqual(unchanged,before);
    assert.ok((await collectionHealth(cat,new Date(now))).queue.some(q=>q.section===s.id&&q.field==="cafe"));
    const page=nordicReviewedArticles("is",f,now,true).find(p=>p.rules.includes(correction));
    assert.ok(page);
    assert.ok(page.rules.every(r=>!r.amenities?.cafe&&r.digest===correction.digest));
    assert.ok(isCatalogue(cat));
  }
  for(const old of [
    {available:true,source:{url:"https://example.com/independent",checkedAt:now}},
    {available:true,source:{url:correction.url,checkedAt:now}},
    {available:false,source:{url:correction.url,checkedAt:"2026-12-31T15:57:30.000Z"}},
    {available:true,source:{url:correction.url,checkedAt:"2026-12-31T15:57:30.000Z"},guidance:"Independent cafe proof on same page"},
  ]){
    const f=seed(correction),s=f.sections[0];s.amenities.cafe=structuredClone(old);
    applyNordicVisitorReview("is",f,s,{facility:f,section:s},now);assert.deepEqual(s.amenities.cafe,old);
  }
  const f=seed(correction),s=f.sections[0];s.address="Other address";const before=structuredClone(s);
  assert.ok(!recordNordicVisitorFacts(s,correction,source(correction)));assert.deepEqual(s,before);
});
