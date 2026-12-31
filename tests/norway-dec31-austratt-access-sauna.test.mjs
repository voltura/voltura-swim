import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {recordNordicVisitorFacts} from "../scripts/nordic-reviewed-visitor-facts.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
const id="no-austratt-svommehall",at="2026-12-31T16:57:10Z";
const get=()=>structuredClone(seed.facilities.find(f=>f.id===id));
const lookup=f=>nordicReviewedArticles("no",f,at,true).filter(p=>p.rules.some(r=>r.amenities?.sauna||r.amenities?.accessible));
test("Austrått separately confirms installed sauna and wheelchair-specific programme; resident benefit survives",()=>{
  const f=get(),s=f.sections[0],before=structuredClone(s),pages=nordicReviewedArticles("no",f,at,true);
  const benefit=pages.find(p=>p.url.includes("gratis-svoemming-for-grunnskoleelever"));
  assert.ok(benefit);assert.equal(recordNordicVisitorFacts(s,benefit.rules[0],{url:benefit.url,checkedAt:benefit.rules[0].checkedAt}),true);
  const priorNotes=structuredClone(s.visit.notes);
  for(const p of lookup(f)){for(const r of p.rules){assert.equal(recordNordicVisitorFacts(s,r,{url:p.url,checkedAt:r.checkedAt}),true);}}
  assert.equal(s.amenities.sauna.available,true);assert.equal(s.amenities.accessible.available,true);
  assert.deepEqual(s.visit.notes.slice(0,priorNotes.length),priorNotes);
  assert.match(s.visit.notes.at(-1),/egen, rullestoltilrettelagt bassengøkt/u);
  assert.deepEqual(s.sources.visit,before.sources.visit);assert.deepEqual(s.hours,before.hours);
  assert.deepEqual(s.admission,before.admission);
  for(const p of lookup(f))for(const r of p.rules)assert.equal(recordNordicVisitorFacts(s,r,{url:p.url,checkedAt:r.checkedAt}),false);
  const wrong=get();wrong.sections[0].address="Another pool";assert.equal(lookup(wrong).length,0);
});
test("Current exact sources confirm installed sauna and wheelchair-adapted event",{skip:!process.env.VOLTURA_LIVE_NORWAY},async()=>{
  const f=get();for(const p of lookup(f)){const response=await fetch(p.url);assert.equal(response.url,p.url);assert.equal(response.status,200);const h=await response.text(),a=reviewedArticleFingerprint(h,p.url);for(const r of p.rules){assert.equal(a.digest,r.digest);for(const proof of Object.values(r.amenities??{}))assert.ok(a.text.includes(proof),proof);}applyNordicReviewedArticle(p,f.sections[0],h,at);}
  assert.equal(f.sections[0].amenities.sauna.available,true);assert.equal(f.sections[0].amenities.accessible.available,true);
});
