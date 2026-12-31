import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const at="2026-12-31T12:00:00Z";
const cases=[["no-ballangen-svommehall","gym","Trening og drop-in betales hos treningssenteret."],["no-kjenn-folkebad","cafe","Kiosken selger drikke og småvarer."]];
function target(id){
  const before=seed.facilities.find(f=>f.id===id);
  const facility=structuredClone(before);
  const section=facility.sections[0];
  return {facility,section,entry:{facility:before,section:before.sections[0]}};
}
for(const [id,key,note] of cases){
  test(id+" exposes the confirmed filter without changing admission, closure, or the limited service guidance",()=>{
    const {facility,section,entry}=target(id);
    const original=structuredClone(section);
    if(key==="gym") section.closure={text:"Stengt",url:section.website,ongoing:true};
    const closure=structuredClone(section.closure);
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes(key));
    assert.ok(page);
    const rule=page.rules.find(r=>r.amenities?.[key]);
    assert.ok(rule);
    const source={url:rule.url,checkedAt:rule.checkedAt};
    applyNordicVisitorReview("no",facility,section,entry,at);
    assert.deepEqual(section.amenities[key],{available:true,source});
    assert.ok(section.visit.notes.some(x=>x.includes(note)));
    assert.deepEqual(section.closure,closure);
    assert.deepEqual(section.hours,original.hours);
    assert.deepEqual(section.exceptions,original.exceptions);
    assert.equal(section.amenities.divingTower?.available,original.amenities.divingTower?.available);
    const wrong=target(id);wrong.facility.operator="Other";
    applyNordicVisitorReview("no",wrong.facility,wrong.section,wrong.entry,at);
    assert.notEqual(wrong.section.amenities[key]?.available,true);
    const independent=target(id);
    independent.section.amenities[key]={available:false,source:{url:"https://example.test/other",checkedAt:at}};
    applyNordicVisitorReview("no",independent.facility,independent.section,independent.entry,at);
    assert.equal(independent.section.amenities[key].available,false);
    const html="<title>Operator</title><main><h1>Operator</h1><p>Verified offer.</p></main>";
    const synthetic={...page,rules:[{...rule,digest:reviewedArticleFingerprint(html,rule.url).digest}]};
    assert.throws(()=>applyNordicReviewedArticle(synthetic,section,html.replace("offer","closure"),at),/Operator article changed/u);
    applyNordicReviewedArticle(synthetic,section,html,at);
    assert.deepEqual(section.amenities[key].source,{url:rule.url,checkedAt:at});
    assert.deepEqual(section.closure,closure);
  });
}
