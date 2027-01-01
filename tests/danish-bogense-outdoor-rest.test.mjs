import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {nordicVisitorReviews,recordNordicVisitorFacts,applyNordicVisitorReview} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {documentedAmenity} from "../src/model.ts";
import {collectionHealth} from "../scripts/collection-health.mjs";
const seed=JSON.parse(readFileSync(new URL("../public/pilots/dk/catalog.v1.json",import.meta.url),"utf8"));
const retained=seed.facilities.find(f=>f.id==="dk-bogense-soebad"),rule=nordicVisitorReviews.get(retained.id).find(r=>r.physicalReviewValidTo);
const at="2027-01-01T14:47:00Z",after="2027-07-01T12:00:00Z",source={url:rule.url,checkedAt:rule.checkedAt};
function candidate(){const f=structuredClone(retained),s=f.sections[0];s.amenities.relaxArea={available:null};return {f,s};}
test("Bogense purpose-built outdoor sand resting areas expire for conservative summer recheck",async()=>{
 const {f,s}=candidate(),prior=structuredClone(f),entry={facility:retained,section:retained.sections[0]};
 assert.ok(nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(rule)));
 assert.ok(recordNordicVisitorFacts(s,rule,source));
 assert.deepEqual(s.amenities.relaxArea,{available:true,source,validTo:"2027-06-30",guidance:rule.amenityGuidance.relaxArea});
 assert.match(rule.amenityGuidance.relaxArea,/liggestole, indendørs wellness og fremtidig udvidelse er ikke bekræftet/iu);
 prior.sections[0].amenities.relaxArea=structuredClone(s.amenities.relaxArea);assert.deepEqual(f,prior);
 assert.equal(documentedAmenity(s,"relaxArea","2027-06-30").available,true);
 assert.equal(documentedAmenity(s,"relaxArea","2027-07-01").available,null);
 assert.ok(!nordicReviewedArticles("dk",f,after,true).some(p=>p.rules.includes(rule)));
 const health=await collectionHealth({...seed,facilities:[f]},new Date(after));assert.ok(health.queue.some(q=>q.section===s.id&&q.field==="relaxArea"));
 s.amenities.relaxArea={available:null};applyNordicVisitorReview("dk",f,s,entry,after);assert.equal(s.amenities.relaxArea.available,null);
 assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:after},true),false);
 assert.equal(recordNordicVisitorFacts(s,{...rule,digest:"0".repeat(64)},source),false);
 const independent={available:false,source:{url:"https://example.com/independent",checkedAt:at}};s.amenities.relaxArea=independent;
 assert.equal(recordNordicVisitorFacts(s,rule,source),false);assert.deepEqual(s.amenities.relaxArea,independent);
 s.address="Different harbour";assert.ok(!nordicReviewedArticles("dk",f,at,true).some(p=>p.rules.includes(rule)));
});
test("Bogense article must match the exact current visible proof and digest",()=>{
 const {f,s}=candidate(),page=nordicReviewedArticles("dk",f,at,true).find(p=>p.rules.includes(rule));
 const html=`<title>Bogense Søbad</title><main><h1>Bogense Søbad</h1><p>${rule.amenities.relaxArea}</p></main>`;
 assert.ok(reviewedArticleFingerprint(html,rule.url).text.includes(rule.amenities.relaxArea));
 const hidden=html.replace("<p>","<p hidden>");assert.ok(!reviewedArticleFingerprint(hidden,rule.url).text.includes(rule.amenities.relaxArea));
 for(const body of [html,hidden])assert.throws(()=>applyNordicReviewedArticle(page,s,body,at));
 assert.deepEqual(s.amenities.relaxArea,{available:null});
});
