import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandOperatorAmenities } from "../scripts/iceland-operator-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";

const rule=icelandOperatorAmenities.find(r=>r.sectionId==="is-hreyfing-spa"&&r.amenities?.classes);
const now=new Date("2026-12-31T16:55:30Z");
function fixture(){
 const facility=structuredClone(catalogue.facilities.find(f=>f.id===rule.sectionId));
 const section=facility.sections[0];
 section.amenities.classes={available:null,source:rule.unknownPrior.classes};
 return {facility,section};
}
test("Hreyfing offers a separately booked group exercise and spa package; do not overwrite independent evidence",async()=>{
 const {facility,section}=fixture(),checkedAt=now.toISOString(),source={url:rule.url,checkedAt};
 assert.ok(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url)?.rules.includes(rule));
 assert.equal(recordNordicVisitorFacts(section,rule,source,true),true);
 assert.equal(section.amenities.classes.available,true);
 assert.ok(section.visit.links.some(l=>l.url===rule.url&&l.title===rule.visitLinkTitle));
 const health=await collectionHealth({...catalogue,facilities:[facility]},now);
 assert.ok(!health.queue.some(x=>x.facility===facility.id&&x.field==="classes"));
 section.amenities.classes={available:false,source:{url:"https://example.org/independent",checkedAt}};
 recordNordicVisitorFacts(section,rule,source,true);
 assert.equal(section.amenities.classes.available,false);
});
test("live operator article preserves the exact group booking claim",{skip:process.env.IS_HREYFING_GROUP_LIVE!=="1"},async()=>{
 const {facility,section}=fixture(),checkedAt=new Date().toISOString();
 const response=await fetch(rule.url,{signal:AbortSignal.timeout(20000)});
 assert.equal(response.status,200);assert.equal(response.url,rule.url);
 const html=await response.text(),article=reviewedArticleFingerprint(html,rule.url);
 assert.equal(article.digest,rule.digest);
 assert.ok(article.text.includes(rule.amenities.classes));
 assert.ok(article.text.includes(rule.visitProof));
 applyNordicReviewedArticle(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url),section,html,checkedAt);
 assert.equal(section.amenities.classes.available,true);
});
