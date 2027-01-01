import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {danishVisitorReviews} from "../scripts/danish-visitor-reviews.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const r=danishVisitorReviews.find(r=>r.url==="https://gudenaacenteret.dk/oversigt-parkering/");
test("Gudenåcenteret exact current linked center-level route is a scoped physical adaptation",()=>{
 const f=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=f.sections[0];s.amenities.accessible={available:null};const old=structuredClone(s);
 assert.ok(nordicReviewedArticles("dk",f,r.checkedAt,true).some(p=>p.rules.includes(r)));
 assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:r.checkedAt}),true);
 assert.deepEqual(s.amenities.accessible,{available:true,source:{url:r.url,checkedAt:r.checkedAt},guidance:r.amenityGuidance.accessible});
 assert.deepEqual(s.pools,old.pools);assert.deepEqual(s.hours,old.hours);assert.deepEqual(s.admission,old.admission);
 assert.match(r.amenityGuidance.accessible,/ikke er bekræftet/u);
 s.address="Another site";assert.ok(!nordicReviewedArticles("dk",f,r.checkedAt,true).some(p=>p.rules.includes(r)));
});
