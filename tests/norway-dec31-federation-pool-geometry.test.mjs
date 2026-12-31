import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { readNordicVisitorDocument } from "../scripts/nordic-visitor-document.mjs";

const at="2026-12-31T12:00:00Z";
const ids=["no-eid-svommehall","no-vardo-svommehall","no-ueneshallen"];
function target(id){
  const before=seed.facilities.find(f=>f.id===id);
  const facility=structuredClone(before);
  const section=facility.sections[0];
  return {facility,section,entry:{facility:before,section:before.sections[0]}};
}
for(const id of ids){
  test(id+" uses the exact federation-hosted physical pool specification, without inferring public temperature or schedules",()=>{
    const {facility,section,entry}=target(id);
    const original=structuredClone(section);
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes("dimensions"));
    assert.ok(page);
    assert.equal(page.readDocument,readNordicVisitorDocument);
    const review=page.rules.find(r=>r.pools);
    assert.equal(review.pdfPage,2);
    assert.match(review.url,/2026/u);
    applyNordicVisitorReview("no",facility,section,entry,at);
    const source={url:review.url,checkedAt:review.checkedAt};
    assert.deepEqual(section.pools,[{name:"Hovedbasseng",kind:"lap",length:25,lanes:6,lanesSource:source}]);
    assert.deepEqual(section.sources.poolMeasurements,source);
    assert.deepEqual(section.hours,original.hours);
    assert.deepEqual(section.exceptions,original.exceptions);
    const snapshot=structuredClone(section);
    const wrong=target(id);wrong.facility.operator="Other";
    applyNordicVisitorReview("no",wrong.facility,wrong.section,wrong.entry,at);
    assert.deepEqual(wrong.section.pools,[]);
    const independent=target(id);
    independent.section.pools=[{name:"Independently reviewed",length:24}];
    independent.section.sources.poolMeasurements={url:"https://example.test/other",checkedAt:at};
    applyNordicVisitorReview("no",independent.facility,independent.section,independent.entry,at);
    assert.deepEqual(independent.section.pools,[{name:"Independently reviewed",length:24}]);
    const bytes=Buffer.from("Synthetic document bytes");
    const synthetic={...page,rules:[{...review,digest:createHash("sha256").update(bytes).digest("hex")}]};
    assert.throws(()=>applyNordicReviewedArticle(synthetic,section,Buffer.from("Changed document"),at),/Operator article changed/u);
    assert.deepEqual(section,snapshot);
    applyNordicReviewedArticle(synthetic,section,bytes,at);
    assert.deepEqual(section.sources.poolMeasurements,{url:review.url,checkedAt:at});
    assert.equal(section.pools[0].lanes,6);
    assert.equal(section.pools[0].temperature,undefined);
  });
}
