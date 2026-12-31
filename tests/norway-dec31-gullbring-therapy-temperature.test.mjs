import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {applyNordicPoolReview,recordNordicPoolReview,nordicPoolReviews} from "../scripts/nordic-reviewed-pools.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";

const id="no-gullbringbadet",at="2026-12-31T19:16:00.000Z";
function fixture(){
  const f=structuredClone(seed.facilities.find(f=>f.id===id)),s=f.sections[0];
  const prior=nordicPoolReviews.get(id).find(r=>r.inventory?.length===0);
  assert.equal(recordNordicPoolReview(s,prior,{url:prior.url,checkedAt:prior.checkedAt}),true);
  const rule=nordicPoolReviews.get(id).find(r=>r.pools.some(p=>p.temperature));
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
  return {f,s,rule,page};
}
function verify(section,before,rule,checkedAt){
  const pools=structuredClone(before.pools),entry=pools.find(p=>p.name==="Terapibasseng");
  assert.ok(entry);
  entry.temperature=[34,34];entry.temperatureSource={url:rule.url,checkedAt};
  assert.deepEqual(section,{...before,pools});
}
test("Gullbring's municipal therapy provider proves only the named Heitehølen pool temperature",()=>{
  const {f,s,rule,page}=fixture(),before=structuredClone(s),old=structuredClone(f);
  assert.equal(applyNordicPoolReview("no",f,s,{facility:old,section:old.sections[0]},at),true);
  verify(s,before,rule,rule.checkedAt);
  const wrong=structuredClone(old);wrong.sections[0].address="Other street";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
  const html="<title>Basseng</title><article><h1>Basseng</h1><p>"+rule.pools[0].proof+"</p></article>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]},copy=structuredClone(before);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,copy,html.replace("34","32"),at),/Operator article changed/u);
  assert.deepEqual(copy,before);
  applyNordicReviewedArticle(synthetic,copy,html,at);verify(copy,before,rule,at);
});
test("Municipal physiotherapy site names Gullbring and Heitehølen at 34 degrees",{
  skip:!process.env.VOLTURA_LIVE_NORWAY,
},async()=>{
  const {s,rule,page}=fixture(),copy=structuredClone(s);
  const response=await fetch(page.url,{signal:AbortSignal.timeout(16000)});
  assert.equal(response.status,200);assert.equal(response.url,page.url);
  const html=await response.text(),a=reviewedArticleFingerprint(html,page.url);
  assert.equal(a.digest,rule.digest);
  assert.ok(a.text.includes("terapibassenget Heitehølen på Gullbring kulturanlegg"));
  assert.ok(a.text.includes(rule.pools[0].proof));
  applyNordicReviewedArticle({...page,rules:[rule]},copy,html,at);verify(copy,s,rule,at);
});
