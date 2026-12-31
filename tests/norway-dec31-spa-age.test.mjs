import assert from "node:assert/strict";
import test from "node:test";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type:"json" };
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { applyNordicReviewedArticle, nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";
const at="2026-12-31T12:00:00Z";
const ids=["no-hotel-norge-pool-spa","no-riviera-pool-wellness","no-sola-strand-spa"];
function target(id) {
  const seed=catalogue.facilities.find(f=>f.id===id);
  const facility=structuredClone(seed), section=facility.sections[0];
  return {facility,section,entry:{facility:seed,section:seed.sections[0]}};
}
for(const id of ids) {
  test(id+" excludes baby swimming only for this reviewed public spa and preserves access and prices",()=>{
    const {facility,section,entry}=target(id);
    const before=structuredClone(section);
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes("babysim"));
    const rule=page.rules.find(r=>r.absent?.includes("babysim"));
    assert.ok(rule);
    const proof={url:rule.url,checkedAt:rule.checkedAt};
    assert.ok(applyNordicVisitorReview("no",facility,section,entry,at));
    assert.deepEqual(section.amenities.babysim,{available:false,source:proof});
    for(const k of ["hours","exceptions","notices","booking","reservationOnly"])assert.deepEqual(section[k],before[k]);
    const after=structuredClone(section);
    const wrong=target(id);wrong.facility.operator="A different operator";
    assert.equal(nordicReviewedArticles("no",wrong.facility,at,true).some(p=>p.rules.includes(rule)),false);
    const other=target(id);const independent={available:true,source:{url:"https://example.test/other",checkedAt:at}};
    other.section.amenities.babysim=independent;
    applyNordicVisitorReview("no",other.facility,other.section,other.entry,at);
    assert.deepEqual(other.section.amenities.babysim,independent);
    const h="<title>Reviewed spa</title><main><h1>Age limits</h1><p>Minimum age applies to this public spa.</p></main>";
    const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(h,rule.url).digest}]};
    for(const changed of [h.replace("Minimum age","Family admission"),h.replace("<p>","<p hidden>")])assert.throws(()=>applyNordicReviewedArticle(synthetic,section,changed,at),/Operator article changed/u);
    assert.deepEqual(section,after);
    applyNordicReviewedArticle(synthetic,section,h,at);
    assert.deepEqual(section.amenities.babysim,{available:false,source:{url:rule.url,checkedAt:at}});
  });
}
