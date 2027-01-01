import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandOperatorAmenities} from "../scripts/iceland-operator-reviews.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";

test("Kría supplies water and snacks without a claim of a separate cafe or unrelated access",async()=>{
 const id="is-kria-fargufa",r=icelandOperatorAmenities.find(r=>r.sectionId===id&&r.amenities?.cafe);
 const now=new Date("2026-12-31T23:54:00Z");
 const f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections.find(s=>s.id===id),b=structuredClone(s);
 assert.ok(nordicReviewedArticles("is",f,now.toISOString(),true).some(p=>p.rules.includes(r)));
 assert.ok(!nordicReviewedArticles("is",f,"2026-12-31T23:50:00Z",true).some(p=>p.rules.includes(r)));
 assert.ok((await collectionHealth({...catalogue,facilities:[f]},now)).queue.some(q=>q.section===id&&q.field==="cafe"));
 const source={url:r.url,checkedAt:r.checkedAt};
 assert.ok(recordNordicVisitorFacts(s,r,source));
 assert.deepEqual(s.amenities.cafe,{available:true,source,guidance:r.amenityGuidance.cafe});
 assert.deepEqual({...s.amenities,cafe:b.amenities.cafe},{...b.amenities,cafe:b.amenities.cafe});
 for(const k of ["hours","exceptions","pools","admission","closure","sources","visit"])assert.deepEqual(s[k],b[k]);
 assert.ok(!(await collectionHealth({...catalogue,facilities:[f]},now)).queue.some(q=>q.section===id&&q.field==="cafe"));
 const other=structuredClone(b),independent={available:false,source:{url:"https://example.org/independent",checkedAt:now.toISOString()}};
 other.amenities.cafe=independent;recordNordicVisitorFacts(other,r,{url:r.url,checkedAt:now.toISOString()},true);
 assert.deepEqual(other.amenities.cafe,independent);
 const exact=structuredClone(b);f.sections[0]=exact;
 applyNordicVisitorReview("is",f,exact,{facility:f,section:exact},now.toISOString());
 assert.deepEqual(exact.amenities.cafe,s.amenities.cafe);
});
