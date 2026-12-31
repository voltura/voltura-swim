import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { recordNordicTicket } from "../scripts/nordic-reviewed-tickets.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const url = "https://www.ffa.is/skalar/upplysingar/gjaldskra";
const at = "2027-01-01T00:00:00Z";
function fixture() {
  const facility=structuredClone(catalogue.facilities.find(f=>f.id==="is-laugafell"));
  return {facility,section:facility.sections[0]};
}
const pageFor=(facility,checkedAt)=>nordicReviewedArticles("is",facility,checkedAt,true).find(p=>p.url===url);
test("Laugafell 2027 price includes the explicitly free under-10 swimmers only from Icelandic New Year",()=>{
  const {facility,section}=fixture(),old=structuredClone(section);
  assert.equal(pageFor(facility,"2026-12-31T23:59:59Z"),undefined);
  const page=pageFor(facility,at),rule=page.rules[0];
  assert.ok(pageFor(facility,"2027-12-30T23:59:59Z"));
  assert.equal(pageFor(facility,"2027-12-31T00:00:00Z"),undefined);
  assert.equal(pageFor(facility,"2028-01-01T00:00:00Z"),undefined);
  assert.equal(recordNordicTicket(section,rule,{url,checkedAt:"2026-12-31T23:59:59Z"},true),false);
  assert.deepEqual(section,old);
  assert.equal(recordNordicTicket(section,rule,{url,checkedAt:at},true),true);
  assert.deepEqual(section.admission[0].prices,["Sund 1.000 ISK","Börn yngri en 10 ára frítt"]);
  assert.match(section.admission[0].terms[0],/hvorki innifalið í gistingu né þjónustugjaldi/);
  assert.deepEqual(section.hours,old.hours);
  section.admission=[{...rule.previousAlternatives[0]}];
  assert.equal(recordNordicTicket(section,rule,{url,checkedAt:at},true),true);
  section.admission=[{...rule.previousAlternatives[0],prices:["2.000 ISK"]}];
  assert.equal(recordNordicTicket(section,rule,{url,checkedAt:at},true),false);
});
test("Laugafell live Icelandic 2027 source has exact swimming fee and child exemption",{skip:process.env.IS_LAUGAFELL_ADMISSION_LIVE!=="1"},async()=>{
  const {facility,section}=fixture(),page=pageFor(facility,at);
  const response=await fetch(url,{signal:AbortSignal.timeout(20000)});
  assert.equal(response.status,200);assert.equal(response.url,url);
  const html=await response.text(),article=reviewedArticleFingerprint(html,url);
  assert.equal(article.digest,page.rules[0].digest);
  for(const proof of page.rules[0].proofs) assert.ok(article.text.includes(proof));
  applyNordicReviewedArticle(page,section,html,at);
  assert.equal(section.admission[0].prices[1],"Börn yngri en 10 ára frítt");
});
