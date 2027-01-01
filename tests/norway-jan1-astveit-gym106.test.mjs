import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {fetchNordicSource} from "../scripts/nordic-source-resilience.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {nordicReviewedArticles} from "../scripts/nordic-reviewed-articles.mjs";
import {validateMarketCatalogue} from "../scripts/market-catalogue.mjs";
const id="no-astveit-svommehall",rule=nordicVisitorReviews.get(id).find(r=>r.amenities?.gym);
const seed=()=>structuredClone(catalogue.facilities.find(f=>f.id===id)),at="2027-01-01T16:17:00Z";
const canonical='<link rel="canonical" href="https://aavk.no//om-oss/om-asane-vektlofterklubb">',body='<div id="t3-content"><div class="item-page"><article><h1>Treningssenter vektløfting og styrketrening</h1><section class="article-content clearfix"><p>'+rule.amenities.gym+'</p><p>Betalt medlemskap.</p></section></article></div></div>';
const document='<html><head><title>Om Åsane vektløfterklubb</title>'+canonical+canonical+'</head><body>'+body+'</body></html>';
test("Åstveit club projection accepts only the exact duplicate canonical and visible unique club article",()=>{
 const a=reviewedArticleFingerprint(document,rule.url);assert.ok(a.text.includes(rule.amenities.gym));
 for(const html of [document.replace(canonical,canonical.replace("aavk.no","example.invalid")),document.replace(canonical,""),
  document.replace("Treningssenter vektløfting og styrketrening","Other venue"),document.replace("<article>","<article hidden>"),document.replace(body,body+body)])
    assert.throws(()=>reviewedArticleFingerprint(html,rule.url));
 const changed=reviewedArticleFingerprint(document.replace("Betalt medlemskap.","Annet vilkår."),rule.url);
 assert.notEqual(changed.digest,a.digest);
});
test("Åstveit club gym is separate membership and does not change ordinary swim or accessibility",()=>{
 const f=seed(),s=f.sections[0],before=structuredClone(s),page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));
 assert.ok(page);
 assert.ok(!nordicReviewedArticles("no",f,"2027-01-01T15:59:54.230Z",true).some(p=>p.rules.includes(rule)));
 assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
 assert.equal(s.amenities.gym.available,true);assert.match(s.amenities.gym.guidance,/betalt medlemskap.*ikkje inkludert/u);
 before.amenities.gym=structuredClone(s.amenities.gym);
 assert.deepEqual(s,before);
 f.sections[0].address="Other building";assert.ok(!nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
});
if(process.env.VOLTURA_NORWAY_SNAPSHOT)test("Actual Åstveit previously unanswered independent gym scope is now known",()=>{
 const c=JSON.parse(readFileSync(process.env.VOLTURA_NORWAY_SNAPSHOT,"utf8")),f=c.facilities.find(f=>f.id===id),s=f.sections[0],before=structuredClone(s);
 assert.equal(s.amenities.gym.available,null);assert.ok(nordicReviewedArticles("no",f,at,true).some(p=>p.rules.includes(rule)));
 assert.ok(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}));
 before.amenities.gym=structuredClone(s.amenities.gym);assert.deepEqual(s,before);validateMarketCatalogue("no",c,true);
});
if(process.env.VOLTURA_LIVE_NORWAY)test("Live exact club gym article digest matches",async()=>{
 const a=reviewedArticleFingerprint(await fetchNordicSource(rule.url),rule.url);assert.equal(a.digest,rule.digest);assert.ok(a.text.includes(rule.amenities.gym));
});
