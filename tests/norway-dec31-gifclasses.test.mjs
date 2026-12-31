import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

test("GIF names two existing public Nittedal course venues without transferring a third pool's access or classes",()=>{
  const at="2026-12-31T13:53:34Z",url="https://www.gif-svomming.no/kursinfo";
  const html="<title>Course guidance</title><article><h1>Nittedal venues</h1><p>Courses at named pools; programme varies</p></article>";
  for(const id of ["no-libadet","no-elvetangenbadet"]){
    const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.url===url);assert.ok(page);
    const synthetic={...page,rules:page.rules.map(rule=>({...rule,digest:reviewedArticleFingerprint(html,url).digest}))};
    applyNordicReviewedArticle(synthetic,s,html,at);
    assert.deepEqual(s.amenities.classes,{available:true,source:{url,checkedAt:at}});
    assert.deepEqual(s.amenities.babysim,before.amenities.babysim);
    assert.ok(s.visit.links.some(x=>x.url===url));
    for(const field of ["hours","exceptions","admission","booking","pools"])assert.deepEqual(s[field],before[field]);
    assert.deepEqual(s.visit.notes,before.visit.notes);
    const wrong=structuredClone(f);wrong.sections[0].address="Rotnesbadet";
    assert.ok(!nordicReviewedArticles("no",wrong,at,true).some(p=>p.url===url));
    assert.throws(()=>applyNordicReviewedArticle(synthetic,s,html.replace("named","other"),at),/Operator article changed/u);
  }
});
