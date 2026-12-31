import test from "node:test";
import assert from "node:assert/strict";
import {extractText} from "unpdf";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {nordicVisitorReviews,recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const at="2026-12-31T16:06:10.000Z";
const cases=[["no-kjolnesbadet","visittelemark.info/porsgrunn/ting-a-gjore/kjolnesbadet-p5536063"],["no-rjukanbadet","visitrjukan.com/p/rjukanbadet/"],["no-rjukanbadet","/docs/baderegler.pdf"]];
function fixture([id,suffix]){
 const f=structuredClone(seed.facilities.find(x=>x.id===id)),s=f.sections[0],rule=nordicVisitorReviews.get(id).find(r=>r.url.includes(suffix));
 return {f,s,rule,page:nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule))};
}
function preserved(s,before){
 for(const field of ["hours","pools","admission","exceptions","booking"])assert.deepEqual(s[field],before[field]);
}
test("Two named Telemark halls gain only current food kiosk/café evidence and independently scoped visitor notes",()=>{
 for(const item of cases){
  const {f,s,rule,page}=fixture(item),before=structuredClone(s);
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),true);preserved(s,before);
  if(rule.amenities){assert.ok(page.keys.includes("cafe"));assert.equal(s.amenities.cafe.available,true);}
  if(rule.supplementalVisit){assert.deepEqual(s.visit.notes,[...before.visit.notes,rule.supplementalVisit.note]);assert.deepEqual(s.sources.visit,before.sources.visit);}
  if(rule.note){assert.ok(page.readDocument);assert.deepEqual(s.visit.notes,[rule.note]);assert.equal(s.sources.visit.url,rule.url);}
  assert.equal(recordNordicVisitorFacts(s,rule,{url:rule.url,checkedAt:rule.checkedAt}),false);
  const wrong=structuredClone(f);wrong.sections[0].address="Other building";assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.rules.includes(rule)));
 }
});
test("Live exact café sources and operator safety document prove current facts without storing downloaded data",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
 for(const item of cases){
  const {s,rule,page}=fixture(item),before=structuredClone(s);
  if(page.readDocument){const bytes=await page.readDocument(page.url,fetch),{text}=await extractText(bytes.slice(),{mergePages:false});assert.ok(text[0].replace(/\s+/gu," ").includes(rule.visitProof));assert.ok(text[0].includes("Medbrakt mat og drikke er ikke tillatt"));applyNordicReviewedArticle(page,s,bytes,at);assert.deepEqual(s.visit.notes,[rule.note]);}
  else {const r=await fetch(page.url,{signal:AbortSignal.timeout(15000)});assert.equal(r.status,200);assert.equal(r.url,page.url);const html=await r.text(),article=reviewedArticleFingerprint(html,r.url);assert.equal(article.digest,rule.digest);for(const proof of Object.values(rule.amenities))assert.ok(article.text.includes(proof));if(rule.supplementalVisit)assert.ok(article.text.includes(rule.supplementalVisit.proof));applyNordicReviewedArticle(page,s,html,at);assert.equal(s.amenities.cafe.available,true);}
  preserved(s,before);
 }
});
test("Kjølnes regional listing pins its own article, not rotating neighboring offers",()=>{
 const {rule}=fixture(cases[0]);
 const html='<html><head><title>Kjølnesbadet - Innendørs svømmebasseng in Porsgrunn, Porsgrunn - Porsgrunn</title></head><body><h1>Kjølnesbadet</h1><div class="productDetailDescription p5536063"><div class="description"><p>Kjølnesbadet er Porsgrunns moderne bad.</p><p>Food kiosk</p></div></div><div>Different attraction</div></body></html>';
 const first=reviewedArticleFingerprint(html,rule.url);
 assert.deepEqual(reviewedArticleFingerprint(html.replace("Different attraction","More restaurants"),rule.url),first);
 assert.notEqual(reviewedArticleFingerprint(html.replace("Food kiosk","No kiosk"),rule.url).digest,first.digest);
 for(const mutation of [html.replace("p5536063","p23"),html.replace("<h1>Kjølnesbadet","<h1>Different"),html.replace('class="description"','class="description" hidden'),html.replace('class="description"','class="description" style="visibility:hidden"')])assert.throws(()=>reviewedArticleFingerprint(mutation,rule.url),/listing/u);
});
