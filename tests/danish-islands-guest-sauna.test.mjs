import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-islands-brygge"),rule=nordicVisitorReviews.get(retained.id).find(r=>r.physicalReviewValidTo);
const at="2027-01-01T13:47:00Z",after="2027-04-01T12:00:00Z",source={url:rule.url,checkedAt:rule.checkedAt};
function candidate(){const f=structuredClone(retained),s=f.sections[0];s.amenities.sauna={available:null};return {f,s};}
test("Island Brygge seasonal public guest sauna is separate from ordinary harbour access",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections[0]};
 assert.ok(nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(rule)));
 assert.ok(recordNordicVisitorFacts(s,rule,source));
 assert.deepEqual(s.amenities.sauna,{available:true,source,validTo:"2027-03-31",guidance:rule.amenityGuidance.sauna});
 prior.sections[0].amenities.sauna=structuredClone(s.amenities.sauna);assert.deepEqual(f,prior);
 assert.equal(documentedAmenity(s,"sauna","2027-03-31").available,true);
 assert.equal(documentedAmenity(s,"sauna","2027-04-01").available,null);
 assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(rule)));
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));assert.ok(health.queue.some(q=>q.section===s.id&&q.field==="sauna"));
 s.amenities.sauna={available:null};applyNordicVisitorReview("dk",f,s,entry,after);assert.equal(s.amenities.sauna.available,null);
 assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:after},true),false);
 assert.equal(recordNordicVisitorFacts(s,{...rule,digest:"0".repeat(64)},source),false);
 const independent={available:false,source:{url:"https://example.com/independent",checkedAt:at}};s.amenities.sauna=independent;
 assert.equal(recordNordicVisitorFacts(s,rule,source),false);assert.deepEqual(s.amenities.sauna,independent);
 s.address="Different harbour";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(rule)));
});
test("Island Brygge article visible scope and exact digest guard fail closed",()=>{
 const {f,s}=candidate(),page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
 const html=`<title>Gæster og private arrangementer</title><main><h1>Gæstebadedag og private arrangementer</h1><p>${rule.amenities.sauna}</p></main>`;
 assert.ok(reviewedArticleFingerprint(html,rule.url).text.includes(rule.amenities.sauna));
 const hidden=html.replace("<p>","<p hidden>");assert.ok(!reviewedArticleFingerprint(hidden,rule.url).text.includes(rule.amenities.sauna));
 for(const body of [html,hidden])assert.throws(()=>applyNordicReviewedArticle(page,s,body,at));
 assert.deepEqual(s.amenities.sauna,{available:null});
});
