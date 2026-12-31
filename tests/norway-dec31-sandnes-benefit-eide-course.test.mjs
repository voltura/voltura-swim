import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const at="2026-12-31T15:44:16.000Z";
const ids=["no-austratt-svommehall","no-forsand-svommehall","no-giskehallen-svommehall","no-riska-svommehall"];
function fixture(id){
 const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicVisitorReviews.get(id).find(r=>r.url.includes(id==="no-eide-svommehall"?"senior-i-hustadvika":"gratis-svoemming-for-grunnskoleelever"));
 return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};
}
function preserved(s,before){
 for(const field of ["hours","pools","admission","exceptions","booking"]) assert.deepEqual(s[field],before[field]);
 assert.deepEqual(s.sources.visit,before.sources.visit);
}
function verifySandnes(s,before,rule){
 preserved(s,before);
 assert.deepEqual(s.visit.notes,[...before.visit.notes,rule.supplementalVisit.note]);
 assert.ok(s.visit.links.some(l=>l.url===rule.url));assert.deepEqual(s.amenities,before.amenities);
}
test("Each exact Sandnes municipal venue gets the explicitly conditional announced 2027 benefit only",()=>{
 for(const id of ids){
  const {f,s,rule,page}=fixture(id),before=structuredClone(s);
  assert.ok(page.keys.includes("visitor"));assert.ok(!page.keys.includes("admission"));
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  verifySandnes(s,before,rule);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
  const wrong=structuredClone(f);wrong.sections[0].address="Other building";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
  const newer=structuredClone(before);newer.visit.notes.push("Newer guidance");newer.sources.visit={url:"https://example.invalid",checkedAt:at};
  recordNordicVisitorFacts(newer,rule,{url:rule.url,checkedAt:at},true);assert.deepEqual(newer.visit.notes,[...before.visit.notes,"Newer guidance"]);
 }
});
test("Live municipal page identifies four halls and conditional 2027 eligibility",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {rule,page}=fixture(ids[0]);const r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.url,page.url);
 const html=await r.text(),article=reviewedArticleFingerprint(html,r.url);
 for(const proof of [rule.visitProof,rule.supplementalVisit.proof,"Austråtthallen har ofte mange besøkende i helgene.","Vi minner om at Giske, Riska og Forsand er flotte svømmehaller med god kapasitet.","Selv om du har reservert billett i Friskus, gir det ikke garantert plass i svømmehallen.","Aktiver gavekort-billett"])assert.ok(article.text.includes(proof),proof);
 for(const id of ids){const {s,rule,page}=fixture(id),before=structuredClone(s);applyNordicReviewedArticle(page,s,html,at);verifySandnes(s,before,rule);}
});
test("Eide member-only water exercise does not change public admission or other venues",()=>{
 const {f,s,rule,page}=fixture("no-eide-svommehall"),before=structuredClone(s);assert.ok(page.keys.includes("classes"));
 assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:at},true),true);
 assert.deepEqual(s.amenities.classes,{available:true,source:{url:rule.url,checkedAt:at}});
 preserved(s,before);assert.deepEqual(s.visit.notes,before.visit.notes);assert.ok(s.visit.links.some(l=>l.url===rule.url));
 const other=structuredClone(f);other.sections[0].address="Different school";assert.ok(!nordicReviewedArticles("no",other,at,true).some(p=>p.rules.includes(rule)));
});
test("Live Hustadvika municipality confirms exact Eide water exercise membership",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 const {s,rule,page}=fixture("no-eide-svommehall"),before=structuredClone(s);const r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.url,page.url);
 const html=await r.text(),article=reviewedArticleFingerprint(html,r.url);assert.ok(article.text.includes(rule.amenities.classes));applyNordicReviewedArticle(page,s,html,at);
 assert.deepEqual(s.amenities.classes,{available:true,source:{url:rule.url,checkedAt:at}});preserved(s,before);assert.deepEqual(s.visit.notes,before.visit.notes);
});
