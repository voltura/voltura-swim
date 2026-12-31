import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
import { recordNordicVisitorFacts } from "../scripts/nordic-reviewed-visitor-facts.mjs";
const f=seed.facilities.find(x=>x.id==="is-silfra-spa"), at="2026-12-31T14:11:51.143Z";
const pages=f=>nordicReviewedArticles("is",f,at,true).filter(p=>p.keys.includes("classes")||p.keys.includes("cafe"));
test("Silfra Spa class and meal filters are exact venue evidence, not access or timetable inference",()=>{
  assert.equal(pages(f).length,2);
  const wrong=structuredClone(f);wrong.sections[0].address="Other";
  assert.deepEqual(pages(wrong),[]);
  for(const page of pages(f)){
    const s=structuredClone(f.sections[0]),before=structuredClone(s),key=page.keys.includes("classes")?"classes":"cafe";
    assert.throws(()=>applyNordicReviewedArticle(page,s,"Changed",at),/changed|Missing or ambiguous/);
    assert.deepEqual(s,before);
    const independent={available:false,source:{url:"https://example.com/independent",checkedAt:at}};
    s.amenities[key]=independent;
    recordNordicVisitorFacts(s,page.rules.find(r=>r.amenities?.[key]),{url:page.url,checkedAt:at},true);
    assert.deepEqual(s.amenities[key],independent);
  }
});
test("The live operator confirms separate fitness courses and meals in the spa lounge",{skip:process.env.IS_SILFRA_FILTERS_LIVE!=="1"},async()=>{
  const s=structuredClone(f.sections[0]),old=structuredClone(s);
  for(const page of pages(f)){
    const html=await fetchNordicSource(page.url,{timeoutMs:7000,retries:0});
    applyNordicReviewedArticle(page,s,html,at);
  }
  assert.equal(s.amenities.classes.available,true);
  assert.equal(s.amenities.cafe.available,true);
  assert.match(s.visit.notes.join(" "),/þurrlendisþjálfun, ekki sundkennslu/);
  assert.equal(s.amenities.classes.source.url,"https://www.hotelisland.is/fitnness-facilities-silfraspa");
  assert.equal(s.amenities.cafe.source.url,"https://www.hotelisland.is/hours-prices-silfraspa");
  for(const k of ["pools","hours","exceptions"]) assert.deepEqual(s[k],old[k],k);
  // The same verified spa tariff page also refreshes its already-reviewed identical ticket.
  assert.deepEqual(s.admission,old.admission.map(ticket=>({...ticket,checkedAt:at})));
  for(const [k,v] of Object.entries(old.amenities)) if(k!=="classes") assert.deepEqual(s.amenities[k],v);
  assert.deepEqual(s.sources.visit,old.sources.visit);
});
