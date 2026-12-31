import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(x=>x.id==="is-natura-spa"), at="2026-12-31T14:13:38.460Z";
const url="https://www.reykjavikspa.is/is/reykjavik-spa-askja/";
const pageFor=f=>nordicReviewedArticles("is",f,at,true).find(p=>p.url===url&&p.keys.includes("visitor"));
test("Askja replaces only its exact historic child exception",()=>{
  const page=pageFor(f),s=structuredClone(f.sections[0]),before=structuredClone(s);
  assert.ok(page);
  assert.throws(()=>applyNordicReviewedArticle(page,s,"Changed",at),/changed|Missing or ambiguous/);
  assert.deepEqual(s,before);
  const wrong=structuredClone(f);wrong.sections[0].address="Other";
  assert.equal(pageFor(wrong),undefined);
  const independent=structuredClone(s);independent.sources.visit={url:"https://example.com/independent",checkedAt:at};
  assert.equal(recordNordicVisitorFacts(independent,page.rules.find(r=>r.replaceVisit),{url,checkedAt:at},true),false);
  assert.deepEqual(independent.visit,before.visit);
});
test("Current Askja operator specifies age16 and retains historical exception only as unverified",{skip:process.env.IS_ASKJA_AGE_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),before=structuredClone(s);
  const html=await fetchNordicSource(url,{timeoutMs:7000,retries:0});
  applyNordicReviewedArticle(pageFor(f),s,html,at);
  const rule=pageFor(f).rules.find(r=>r.replaceVisit);
  assert.ok(s.visit.notes.includes(rule.replaceVisit.note));
  assert.ok(!s.visit.notes.includes(rule.replaceVisit.old));
  // The very same operator article also re-verifies the existing structured
  // ticket and retires only its exact duplicate price note.
  const ticket=pageFor(f).rules.find(r=>r.offer);
  assert.deepEqual(s.visit.notes,before.visit.notes.filter(n=>n!==ticket.retiredPriceNote).map(n=>n===rule.replaceVisit.old?rule.replaceVisit.note:n));
  assert.deepEqual(s.admission,[{url,checkedAt:at,...ticket.offer}]);
  assert.deepEqual(s.sources.visit,before.sources.visit);
  assert.deepEqual(s.amenities,before.amenities);
  assert.deepEqual(s.hours,before.hours);
});
