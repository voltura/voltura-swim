import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {recordNorwegianCafeScope125,norwegianCafeScope125Reviews} from "../scripts/norwegian-cafe-scope125.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const at="2027-01-02T00:30:00Z";
const f=r=>structuredClone(seed.facilities.find(f=>f.id===(r.facilityId??r.sectionId)));
for(const r of norwegianCafeScope125Reviews)test(r.sectionId+" retires only exact bar/package café; no late reviewed positive or other evidence mutation",()=>{
 const venue=f(r),s=venue.sections.find(s=>s.id===r.sectionId),p=r.withdraw.cafe;
 s.amenities.cafe={available:true,source:{url:p.url,checkedAt:p.checkedAt},...(p.guidance?{guidance:p.guidance}:{})};
 const independent=structuredClone(s),receipt={url:r.url,checkedAt:r.checkedAt};
 assert.equal(recordNorwegianCafeScope125(s,r,receipt),true);
 independent.amenities.cafe={available:null};independent.visit.notes.push(r.note);
 if(!independent.visit.links.some(a=>a.url===r.visitLinkUrl))independent.visit.links.push({url:r.visitLinkUrl,title:r.visitLinkTitle});
 assert.deepEqual(s,independent);
 // Collection order: previously active same-article generic legacy
 // café interpretation must not be reasserted in later article refresh.
 for(const other of nordicVisitorReviews.get(s.id).filter(v=>v.url===r.url)){
   assert.equal(other.amenities?.cafe,undefined);
   recordNordicVisitorFacts(s,other,{url:other.url,checkedAt:at},true,at);
 }
 assert.equal(s.amenities.cafe.available,null);
 const wrong=structuredClone(s);wrong.address+=" wrong";assert.equal(recordNorwegianCafeScope125(wrong,r,receipt),false);
 const realCafe=structuredClone(s);realCafe.amenities.cafe={available:true,source:{url:"https://example.test/independent",checkedAt:at}};
 const before=structuredClone(realCafe);assert.equal(recordNorwegianCafeScope125(realCafe,r,receipt),false);assert.deepEqual(realCafe,before);
 const changedMeaning=structuredClone(s);changedMeaning.amenities.cafe={available:true,source:{url:p.url,checkedAt:p.checkedAt},guidance:"Independent verified café description"};
 assert.equal(recordNorwegianCafeScope125(changedMeaning,r,receipt),false);assert.equal(changedMeaning.amenities.cafe.available,true);
});
