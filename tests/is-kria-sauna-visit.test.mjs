import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const f=seed.facilities.find(f=>f.id==="is-kria-fargufa"),at="2026-12-31T14:30:38.441Z";
const pages=f=>nordicReviewedArticles("is",f,at,true).filter(p=>p.url.startsWith("https://www.kriafargufa.is/"));
test("Kría current reviewed price is venue-scoped and not an early historical edition",()=>{
  const old=nordicReviewedArticles("is",f,"2026-12-31T10:46:00Z",true).find(p=>p.keys.includes("admission"));
  assert.equal(old.rules.find(r=>r.offer).offer.prices.length,3);
  const current=pages(f).find(p=>p.keys.includes("admission"));
  assert.equal(current.rules.filter(r=>r.offer).length,1);
  assert.equal(current.rules.find(r=>r.offer).offer.prices.length,5);
  const wrong=structuredClone(f);wrong.sections[0].address="Other";
  assert.deepEqual(pages(wrong),[]);
  const s=structuredClone(f.sections[0]),before=structuredClone(s);
  assert.throws(()=>applyNordicReviewedArticle(current,s,"<h1>Other</h1>",at),/Missing or ambiguous venue article identity/);
  assert.deepEqual(s,before);
});
test("Live Kría official tariff, access conditions and seating; no fixed programme claimed",{skip:process.env.IS_KRIA_VISIT_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),before=structuredClone(s),independent=structuredClone(s);
  independent.admission[0].title="Independent tariff";
  for(const p of pages(f)){
    const html=await fetchNordicSource(p.url,{timeoutMs:7000,retries:0});
    applyNordicReviewedArticle(p,s,html,at);
    applyNordicReviewedArticle(p,independent,html,at);
  }
  assert.equal(s.amenities.relaxArea.available,true);
  assert.equal(s.amenities.cafe,undefined);
  assert.deepEqual(s.admission[0].prices.slice(-2),["6 skipta kort (60 mín almenn gufa) 24.300 ISK","12 skipta kort (60 mín almenn gufa) 43.200 ISK"]);
  assert.match(s.visit.notes.join(" "),/18 ára aldurstakmark/);
  assert.match(s.visit.notes.join(" "),/11:30, 12:00 og 12:30/);
  assert.ok(before.visit.notes.every(n=>s.visit.notes.includes(n)));
  assert.deepEqual(independent.admission,[{...before.admission[0],title:"Independent tariff"}]);
  assert.deepEqual(s.hours,before.hours);assert.deepEqual(s.pools,before.pools);
  assert.deepEqual(s.sources.visit,before.sources.visit);
  assert.equal(s.reservationOnly,true);
});
