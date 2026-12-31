import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { icelandOperatorAmenities } from "../scripts/iceland-operator-reviews.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { collectionHealth } from "../scripts/collection-health.mjs";

const rule=icelandOperatorAmenities.find(r=>r.sectionId==="is-sundlaug-budardals"&&r.amenities?.classes);
const now=new Date("2026-12-31T17:02:00Z");
function fixture(){
 const facility=structuredClone(catalogue.facilities.find(f=>f.id===rule.sectionId));
 const section=facility.sections[0];
 return {facility,section};
}
test("municipal Búðardalur programme identifies 60+ fitness classes, not current 2027 times or swim admission",async()=>{
 const {facility,section}=fixture(),checkedAt=now.toISOString(),source={url:rule.url,checkedAt};
 const old=structuredClone(section);
 assert.ok(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url)?.rules.includes(rule));
 assert.equal(recordNordicVisitorFacts(section,rule,source,true),true);
 assert.equal(section.amenities.classes.available,true);
 assert.ok(section.visit.links.some(l=>l.url===rule.url&&l.title===rule.visitLinkTitle));
 assert.deepEqual(section.hours,old.hours);
 assert.deepEqual(section.admission,old.admission);
 const health=await collectionHealth({...catalogue,facilities:[facility]},now);
 assert.ok(!health.queue.some(x=>x.facility===facility.id&&x.field==="classes"));
 section.amenities.classes={available:false,source:{url:"https://example.org/independent",checkedAt}};
 recordNordicVisitorFacts(section,rule,source,true);
 assert.equal(section.amenities.classes.available,false);
});
test("live municipal programme has the exact place and age restriction",{skip:process.env.IS_BUDARDALUR_CLASSES_LIVE!=="1"},async()=>{
 const {facility,section}=fixture(),checkedAt=new Date().toISOString();
 const response=await fetch(rule.url,{signal:AbortSignal.timeout(20000)});
 assert.equal(response.status,200);assert.equal(response.url,rule.url);
 const html=await response.text(),article=reviewedArticleFingerprint(html,rule.url);
 assert.equal(article.digest,rule.digest);
 assert.ok(article.text.includes(rule.amenities.classes));
 applyNordicReviewedArticle(nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===rule.url),section,html,checkedAt);
 assert.equal(section.amenities.classes.available,true);
});
