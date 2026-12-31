import test from "node:test";
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { nordicVisitorReviews, recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
const at="2026-12-31T15:38:45.000Z";
const cases=["no-leknes-svommehall","no-sunndal-svommehall","no-nordlandsbadet"];
function fixture(id){
 const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicVisitorReviews.get(id).find(r=>r.amenities?.sauna);
 return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};
}
function verify(s,before,rule){
 assert.deepEqual(s.amenities.sauna,{available:true,source:{url:rule.url,checkedAt:at}});
 for(const field of ["hours","pools","admission","exceptions","booking"]) assert.deepEqual(s[field],before[field]);
 if(rule.note){assert.deepEqual(s.visit.notes,[rule.note]);assert.ok(s.visit.links.some(l=>l.url===rule.url));}
 else {
  assert.deepEqual(s.visit.notes,before.visit.notes);
  if(rule.visitLinkTitle)assert.ok(s.visit.links.some(l=>l.url===rule.url));
  else assert.deepEqual(s.visit,before.visit);
  assert.deepEqual(s.sources.visit,before.sources.visit);
 }
}
for(const id of cases){
 test(id+" sauna is independently verified without changing public access or tariffs",()=>{
  const {f,s,rule,page}=fixture(id),before=structuredClone(s);
  assert.ok(page.keys.includes("sauna"));
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
  const next=structuredClone(before);recordNordicVisitorFacts(next,rule,{url:rule.url,checkedAt:at},true);verify(next,before,rule);
  const wrong=structuredClone(f);wrong.sections[0].address="Other building";
  assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
  if(page.readDocument){
    const sample=Buffer.from(rule.visitProof),fixturePage={...page,rules:[{...rule,digest:createHash("sha256").update(sample).digest("hex")}]};
    assert.throws(()=>applyNordicReviewedArticle(fixturePage,structuredClone(before),Buffer.from("Wrong PDF"),at),/Operator article changed/u);
  }
 });
 test(id+" exact live operator confirms sauna",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const {s,rule,page}=fixture(id),before=structuredClone(s);
  if(page.readDocument){
   const b=await page.readDocument(page.url,fetch),{text}=await extractText(b.slice(),{mergePages:false}),body=text[rule.pdfPage-1].replace(/\s+/gu," ");
   assert.ok(body.includes("Ordensregler for bassenget i Lofoten Arena."));assert.ok(body.includes(rule.amenities.sauna));assert.ok(body.includes(rule.visitProof));assert.ok(body.includes("Babyer skal benytte tette badebukser eller badebleier"));
   applyNordicReviewedArticle(page,s,b,at);
  }else{
   const r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.url,page.url);
   const html=await r.text(),article=reviewedArticleFingerprint(html,r.url);assert.ok(article.text.includes(rule.amenities.sauna));applyNordicReviewedArticle(page,s,html,at);
  }
  verify(s,before,rule);
 });
}
