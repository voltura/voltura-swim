import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";

test("Nærøysund Arena publishes a baby bathing session, not an inferred course or broader opening hours",()=>{
  const id="no-naeroysund-arena-svommehall",at="2026-12-31T12:00:00Z";
  const before=seed.facilities.find(f=>f.id===id),f=structuredClone(before),s=f.sections[0],entry={facility:before,section:before.sections[0]};
  const original=structuredClone(s);
  const page=nordicReviewedArticles("no",f,at,true).find(p=>p.keys.includes("babysim"));
  assert.ok(page);
  const rule=page.rules.find(r=>r.amenities?.babysim);
  applyNordicVisitorReview("no",f,s,entry,at);
  assert.deepEqual(s.amenities.babysim,{available:true,source:{url:rule.url,checkedAt:rule.checkedAt}});
  assert.equal(s.amenities.classes.available,original.amenities.classes.available);
  assert.deepEqual(s.hours,original.hours);
  assert.deepEqual(s.exceptions,original.exceptions);
  assert.deepEqual(s.visit.notes,original.visit.notes);
  const other=structuredClone(before);other.operator="Other";
  applyNordicVisitorReview("no",other,other.sections[0],entry,at);
  assert.notEqual(other.sections[0].amenities.babysim?.available,true);
  const html="<title>Operator</title><main><h1>Operator</h1><p>Baby bathing.</p></main>";
  assert.throws(()=>applyNordicReviewedArticle(page,s,html,at),/Missing or changed public panel/u);
  assert.equal(s.amenities.babysim.source.checkedAt,rule.checkedAt);
});
