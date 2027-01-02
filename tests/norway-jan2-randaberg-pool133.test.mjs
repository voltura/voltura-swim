import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {randabergPool133Review as r,randabergPool133Tuple,readRandabergPool133} from "../scripts/norwegian-randaberg-pool133.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {documentedAmenity} from "../src/model.ts";
test("Randaberg current ordinary two-basin scope corroborates completed physical inventory without separate whirlpool",async()=>{
 const v=structuredClone(seed.facilities.find(f=>f.id===r.sectionId)),s=v.sections[0],at="2027-01-02T05:30:00Z";
 const source={url:r.url,checkedAt:r.checkedAt};
 s.amenities.hotTub={available:null};
 const before=structuredClone(v),page=nordicReviewedArticles("no",v,at,true).find(p=>p.rules.includes(r));
 assert.equal(page.readDocument,readRandabergPool133);
 await assert.rejects(readRandabergPool133("https://other.invalid",()=>assert.fail("wrong route")));
 await assert.rejects(readRandabergPool133(r.url,async()=>new Response("<main>Changed</main>",{status:200})));
 assert.equal(recordNordicVisitorFacts({...s,address:"Another building"},r,source),false);
 assert.equal(recordNordicVisitorFacts(s,r,source,false,r.until),false);
 const unexpected=structuredClone(s);unexpected.pools=[{name:"Other"}];assert.equal(recordNordicVisitorFacts(unexpected,r,source),false);
 const bytes=Buffer.from(JSON.stringify(randabergPool133Tuple));
 assert.equal(createHash("sha256").update(bytes).digest("hex"),r.digest);
 assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("other"),at));
 applyNordicReviewedArticle(page,s,bytes,at);
 before.sections[0].amenities.hotTub={available:false,source,validTo:r.validTo,guidance:r.amenityGuidance.hotTub};
 assert.deepEqual(v,before);assert.equal(documentedAmenity(s,"hotTub","2027-07-01").available,null);
 assert.equal(recordNordicVisitorFacts(s,r,source),false);
 for(const previous of [{available:true,source:{url:r.website,checkedAt:r.checkedAt}},{available:null,source:{url:"https://example.invalid",checkedAt:r.checkedAt}}]){
   s.amenities.hotTub=previous;const old=structuredClone(s);
   assert.equal(recordNordicVisitorFacts(s,r,source),false);assert.deepEqual(s,old);
 }
});
