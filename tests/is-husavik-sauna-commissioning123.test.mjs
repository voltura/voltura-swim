import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {husavikSaunaCommissioning123 as r} from "../scripts/iceland-husavik-sauna-commissioning123.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
import {isCatalogue} from "../src/catalogue-schema.mjs";
const now="2027-01-01T23:30:00Z",source={url:r.url,checkedAt:r.checkedAt};
const site=()=>structuredClone(catalogue.facilities.find(f=>f.id===r.sectionId));
test("Húsavík installed sauna commissioning guidance does not imply a public opening",async()=>{
 const f=site(),s=f.sections[0],cat={...catalogue,facilities:[f]},before=structuredClone(s),q=await collectionHealth(cat,new Date(now));
 assert.ok(recordNordicVisitorFacts(s,r,source));assert.ok(s.visit.notes.includes(r.note));assert.ok(s.visit.links.some(l=>l.url===r.url));
 assert.deepEqual(s.amenities,before.amenities);assert.deepEqual(s.notices,before.notices);assert.deepEqual(s.hours,before.hours);
 const restored=structuredClone(s);restored.visit=before.visit;assert.deepEqual(restored,before);assert.ok(isCatalogue(cat));
 assert.deepEqual((await collectionHealth(cat,new Date(now))).queue,q.queue);assert.ok(!recordNordicVisitorFacts(s,r,source));
 const f2=site(),s2=f2.sections[0];assert.ok(applyNordicVisitorReview("is",f2,s2,{facility:f2,section:s2},now));assert.ok(s2.visit.notes.includes(r.note));
 assert.ok(nordicReviewedArticles("is",f2,now,true).some(p=>p.rules.includes(r)));assert.ok(!nordicReviewedArticles("is",f2,r.until,true).some(p=>p.rules.includes(r)));
});
test("Húsavík note rejects changed scope, expired receipt and independently confirmed sauna",()=>{
 const altered=[s=>s.address="Other address",s=>s.website="https://example.com/",s=>s.pools.push({name:"Other pool"}),s=>s.amenities.sauna={available:true,source:{url:"https://example.com/other",checkedAt:now}}];
 for(const alter of altered){const s=site().sections[0];alter(s);const b=structuredClone(s);assert.ok(!recordNordicVisitorFacts(s,r,source));assert.deepEqual(s,b);}
 const s=site().sections[0],b=structuredClone(s);for(const proof of [{url:r.url,checkedAt:r.until},{url:"https://example.com/",checkedAt:r.checkedAt}]){assert.ok(!recordNordicVisitorFacts(s,r,proof));assert.deepEqual(s,b);}
});
