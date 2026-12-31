import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

test("Oppdal's new children's course is separate from public admissions and does not imply adult-course availability",()=>{
  const id="no-oppdal-kulturhus-badeanlegg",url="https://oppdalkulturhus.no/kurstilbud",at="2026-12-31T14:11:28Z";
  const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],prior=structuredClone(s);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(page);
  const rule=page.rules[0];assert.match(rule.amenities.classes,/2\. mars 2027/u);
  const html="<title>Course offer</title><article><h1>Oppdal</h1><p>Child course</p></article>";
  const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,url).digest}]};
  applyNordicReviewedArticle(synthetic,s,html,at);
  assert.deepEqual(s.amenities.classes,{available:true,source:{url,checkedAt:at}});
  assert.deepEqual(s.amenities.babysim,prior.amenities.babysim);
  assert.ok(s.visit.links.some(x=>x.url===url));
  for(const field of ["hours","exceptions","admission","booking","pools"])assert.deepEqual(s[field],prior[field]);
  assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("Child","Adult"),at),/Operator article changed/u);
});
