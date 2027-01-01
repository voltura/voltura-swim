import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {kriaLicensedSaunaReview as r} from "../scripts/iceland-kria-licensed-sauna.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const id=r.sectionId,at="2027-01-01T17:14:00Z",late="2027-07-01T00:00:00Z",source={url:r.url,checkedAt:r.checkedAt};
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id));
test("Exact licensed mobile sauna offers natural sea cooling but no separate artificial warm pot in the licensed unit",async()=>{
 const f=seed(),s=f.sections[0],before=structuredClone(s),cat={...catalogue,facilities:[f]};
 assert.ok((await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="hotTub"));
 assert.ok(recordNordicVisitorFacts(s,r,source));
 assert.deepEqual(s.amenities.hotTub,{available:false,source,validTo:"2027-06-30",guidance:r.amenityGuidance.hotTub});
 assert.deepEqual({...s.amenities,hotTub:before.amenities.hotTub},before.amenities);
 for(const k of ["hours","exceptions","pools","admission","closure","sources","visit","reservationOnly"])assert.deepEqual(s[k],before[k],k);
 assert.ok(isCatalogue(cat));
 assert.ok(!(await collectionHealth(cat,new Date(at))).queue.some(q=>q.section===id&&q.field==="hotTub"));
 assert.ok((await collectionHealth(cat,new Date(late))).queue.some(q=>q.section===id&&q.field==="hotTub"));
 const exact=seed(),section=exact.sections[0];
 assert.ok(applyNordicVisitorReview("is",exact,section,{facility:exact,section},at));
 assert.deepEqual(section.amenities.hotTub,s.amenities.hotTub);
 assert.ok(nordicReviewedArticles("is",exact,at,true).some(p=>p.rules.includes(r)&&p.keys.includes("hotTub")));
 assert.ok(!nordicReviewedArticles("is",exact,late,true).some(p=>p.rules.includes(r)));
});
test("Mobile sauna absence proof requires exact licensed venue, blank slot, source and finite review window",()=>{
 for(const change of [
  s=>s.address="Other place",s=>s.name="Other sauna",s=>s.website="https://example.com/other",
  s=>s.environment="indoor",s=>s.reservationOnly=false,s=>s.poolCount=1,s=>s.pools.push({name:"Pool"}),
  s=>s.amenities.sauna.available=false,s=>s.amenities.sauna.source.url="https://example.com/other",
  s=>s.amenities.hotTub={available:true,source:{url:"https://example.com/new",checkedAt:at}},
  s=>s.amenities.hotTub={available:null,source:{url:"https://example.com/new",checkedAt:at}}
 ]){
  const s=seed().sections[0];change(s);const b=structuredClone(s);
  assert.ok(!recordNordicVisitorFacts(s,r,source));assert.deepEqual(s,b);
 }
 const s=seed().sections[0],b=structuredClone(s);
 for(const [review,proof] of [[{...r,digest:"0".repeat(64)},source],[r,{url:r.url,checkedAt:late}],[r,{url:r.url,checkedAt:"2026-12-31T00:00:00Z"}]]){
  assert.ok(!recordNordicVisitorFacts(s,review,proof));assert.deepEqual(s,b);
 }
 const f=seed(),section=f.sections[0];
 applyNordicVisitorReview("is",f,section,{facility:f,section},late);
 assert.equal(section.amenities.hotTub.available,null);
});
