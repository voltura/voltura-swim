import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFileSync} from "node:fs";
import {sofiebadetScopeUrl,sofiebadetOwnerUrl,sofiebadetScopeDigest,sofiebadetScopeReview as r,inspectSofiebadetScope,readSofiebadetScope} from "../scripts/danish-sofiebadet-scope.mjs";
import {recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";

const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const at="2027-01-01T17:35:00Z",after="2027-07-01T12:00:00Z";
const tuple=Buffer.from(JSON.stringify(["04bc0527be0c8c2c0dc418caa3053d73e0da5fa8ba9f6172597f8567b2adc89b","eaad69dbaddadd3b2b1b1de0fb1568e45940df4c11fdebece9fb19766f3b105b","3f28089a61c408d43c131654a039cffef854c3d104f15971c84a9c3e8cf0f6dd"]));
test("Sofiebadet full reviewed source tuple requires current operator and both building sources",async()=>{
 assert.equal(createHash("sha256").update(tuple).digest("hex"),sofiebadetScopeDigest);
 assert.throws(()=>inspectSofiebadetScope(sofiebadetOwnerUrl,"<main>Vi har ikke pools eller boblebade.</main>"));
 assert.throws(()=>inspectSofiebadetScope("https://other.invalid/",""));
 let calls=0;
 await assert.rejects(readSofiebadetScope(sofiebadetScopeUrl,async()=>{calls++;return new Response("<main>Det ombyggede badeanlæg består af 270 m²</main>",{status:200})}));
 assert.equal(calls,1);
 await assert.rejects(readSofiebadetScope(sofiebadetOwnerUrl,()=>assert.fail("Wrong source must not fetch")));
});
test("Sofiebadet only resolves the two finite facility absences without overwriting existing source",async()=>{
 const retained=seed.facilities.find(f=>f.id===r.sectionId),f=structuredClone(retained),s=f.sections[0];
 const entry={facility:retained,section:retained.sections[0]},source={url:r.url,checkedAt:r.checkedAt};
 s.amenities.gym={available:null};s.amenities.divingTower={available:null};
 const baseline=structuredClone(f);
 const page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(r));
 assert.equal(page.readDocument,readSofiebadetScope);
 assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("changed"),at));
 assert.equal(recordNordicVisitorFacts(s,{...r,digest:"0".repeat(64)},source),false);
 const protectedSection=structuredClone(s);
 protectedSection.amenities.gym={available:true,source:{url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"}};
 protectedSection.amenities.divingTower={available:null,source:{url:"https://other.invalid/",checkedAt:"2026-12-30T08:40:11.287Z"}};
 assert.equal(recordNordicVisitorFacts(protectedSection,r,source),false);
 assert.equal(recordNordicVisitorFacts({...s,address:"Other address"},r,source),false);
 applyNordicReviewedArticle(page,s,tuple,at);
 for(const key of ["gym","divingTower"]){
  assert.deepEqual(s.amenities[key],{available:false,source,validTo:"2027-06-30",guidance:r.amenityGuidance[key]});
  baseline.sections[0].amenities[key]=structuredClone(s.amenities[key]);
  assert.equal(documentedAmenity(s,key,"2027-06-30").available,false);
  assert.equal(documentedAmenity(s,key,"2027-07-01").available,null);
 }
 assert.deepEqual(f,baseline);
 assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(r)));
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));
 assert.ok(health.queue.some(q=>q.section===s.id&&q.field==="gym"));
 assert.ok(health.queue.some(q=>q.section===s.id&&q.field==="divingTower"));
 s.amenities.gym={available:null};s.amenities.divingTower={available:null};
 applyNordicVisitorReview("dk",f,s,entry,after);
 assert.equal(s.amenities.gym.available,null);assert.equal(s.amenities.divingTower.available,null);
 assert.equal(recordNordicVisitorFacts(s,r,{url:r.url,checkedAt:after}),false);
});
