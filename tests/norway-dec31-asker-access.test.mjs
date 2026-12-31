import test from "node:test";
import assert from "node:assert/strict";
import {load} from "cheerio";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {includeReviewedPanels} from "../scripts/nordic-reviewed-panels.mjs";
const at="2026-12-31T15:57:20.000Z";
const ids=["no-holmen-svommehall","no-risenga-svommehall","no-roykenbadet"];
const card="/idrett/svommekort/";
const lift="https://verkis.gl/";
const faq="/info-om-bad-/-faq";
function fixture(id,url){
 const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicVisitorReviews.get(id).find(r=>r.url.includes(url));
 return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};
}
function preserved(s,before){
 for(const field of ["hours","pools","admission","exceptions","booking"])assert.deepEqual(s[field],before[field]);
 assert.deepEqual(s.sources.visit,before.sources.visit);
}
test("Asker school card applies only at the three official venues, without changing ordinary admission",()=>{
 for(const id of ids){
  const {f,s,rule,page}=fixture(id,card),before=structuredClone(s);
  assert.ok(page.keys.includes("visitor"));assert.ok(!page.keys.includes("admission"));
  if(id==="no-risenga-svommehall")s.visit.notes.push("Other current pool note");
  const original=structuredClone(s);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.deepEqual(s.visit.notes,[...original.visit.notes,rule.supplementalVisit.note]);
  assert.ok(s.visit.links.some(l=>l.url===rule.url));assert.deepEqual(s.amenities,before.amenities);preserved(s,before);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
  const wrong=structuredClone(f);wrong.sections[0].address="Other building";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
  const newer=structuredClone(original);newer.sources.visit={url:"https://example.invalid",checkedAt:at};
  recordNordicVisitorFacts(newer,rule,{url:rule.url,checkedAt:at},true);assert.deepEqual(newer.visit.notes,original.visit.notes);
 }
});
test("Holmen's named pool lift adds partial accessible evidence; Røyken's unspecified aids remain unknown",()=>{
 for(const [id,url] of [[ids[0],lift],[ids[2],faq]]){
  const {s,rule,page}=fixture(id,url),before=structuredClone(s);
  recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt});preserved(s,before);
  assert.deepEqual(s.visit.notes,[...before.visit.notes,rule.supplementalVisit.note]);
  if(id===ids[0]){assert.ok(page.keys.includes("accessible"));assert.equal(s.amenities.accessible.available,true);}
  else {assert.ok(!page.keys.includes("accessible"));assert.deepEqual(s.amenities.accessible,before.amenities.accessible);}
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
 }
});
test("Røyken FAQ opens exactly its reviewed public accordion and no neighboring answer",()=>{
 const title="Spørsmål: Kan ledsagere som er avhengig av rullestol etc. benytte egne tilpassede hjelpemidler i svømmehallen?";
 const html='<main><div role="button" tabindex="0" id="c-a1"><h3 class="accordion-title" id="i-a1">'+title+'</h3></div><div class="accordion-item smart-child-wrapper" id="w-a1"><div class="flex-element group" id="a1" aria-hidden="true">Reviewed answer</div></div><div aria-hidden="true" id="unrelated">Other answer</div></main>';
 const {rule}=fixture(ids[2],faq);const $=load(html);includeReviewedPanels($,rule.url);assert.equal($("#a1").attr("aria-hidden"),undefined);assert.equal($("#unrelated").attr("aria-hidden"),"true");
 for(const mutation of [html.replace('id="w-a1"','id="wrong"'),html.replace('role="button"','role="presentation"'),html.replace('id="c-a1"','id="c-a1" hidden'),html.replace('id="c-a1"','id="c-a1" style="display:none"'),html.replace('aria-hidden="true">Reviewed','aria-hidden="true" hidden>Reviewed'),html+'<div id="a1"></div>']){
  assert.throws(()=>includeReviewedPanels(load(mutation),rule.url),/accessibility panel/u);
 }
});
test("Live municipal card, engineering lift and Røyken FAQ proof replay exact guarded rules", {skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const entries=[[ids[0],lift],[ids[2],faq],...ids.map(id=>[id,card])];
 const documents=new Map();
 for(const [id,url] of entries){
  const {s,rule,page}=fixture(id,url);
  if(!documents.has(rule.url)){const r=await fetch(rule.url,{signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.url,rule.url);documents.set(rule.url,await r.text());}
  const html=documents.get(rule.url),article=reviewedArticleFingerprint(html,rule.url);
  assert.equal(article.digest,rule.digest);
  for(const proof of [rule.visitProof,rule.supplementalVisit.proof,...Object.values(rule.amenities??{})])assert.ok(article.text.includes(proof),proof);
  const before=structuredClone(s);applyNordicReviewedArticle(page,s,html,at);preserved(s,before);
  assert.ok(s.visit.notes.includes(rule.supplementalVisit.note));
 }
});
