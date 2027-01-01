import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import { alandPoolReviews, alandPoolVisitorReviews } from "../scripts/aland-pool-reviews.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const rules=alandPoolReviews.filter(r=>r.sectionId==="ax-mariebad");
const venue=rule=>{const f=structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));f.sections[0].website=rule.website;return f;};
const pageFor=(f,rule)=>nordicReviewedArticles("ax",f,rule.checkedAt,true).find(p=>p.url===rule.url);
test("Exact legacy and current Mariebad website identities share one prior-owned city geometry source",()=>{
  for(const rule of rules){
    const f=venue(rule),s=f.sections[0],before=structuredClone(s),page=pageFor(f,rule);
    assert.ok(page);
    assert.throws(()=>page.readDocument(rule.url.replace("#page=2","#page=3"),fetch),/Wrong Mariebad guide citation/);
    assert.equal(nordicReviewedArticles("ax",f,rule.checkedAt,true).filter(p=>p.url===rule.url).length,1);
    assert.deepEqual(page.rules,rules);
    assert.deepEqual(page.rules.map(r=>r.website),[
      "https://www.mariehamn.ax/idrott-och-fritid/badhuset-mariebad",
      "https://www.mariehamn.ax/uppleva-och-gora/idrott-motion-och-anlaggningar/badhuset-mariebad"
    ]);
    const [{website:oldWebsite,...oldProof},{website:currentWebsite,...currentProof}]=page.rules;
    assert.notEqual(oldWebsite,currentWebsite);
    assert.deepEqual(oldProof,currentProof);
    assert.throws(()=>applyNordicReviewedArticle(page,s,Buffer.from("Changed PDF"),rule.checkedAt),/changed/);
    assert.deepEqual(s,before);
    const wrong=venue(rule);wrong.sections[0].address="Wrong address";
    assert.equal(pageFor(wrong,rule),undefined);
    s.sources.poolMeasurements={url:"https://example.com/independent",checkedAt:rule.checkedAt};
    assert.equal(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:rule.checkedAt},true),false);
    assert.deepEqual(s.pools,before.pools);
  }
});
test("Live guide identifies the main basin depth; current city article describes adjustable therapy pool only",{skip:process.env.AX_MARIEBAD_DEPTH_LIVE!=="1"},async()=>{
  const r=rules[0],page=pageFor(venue(r),r);
  const bytes=await page.readDocument(r.url,fetch);
  const visitor=alandPoolVisitorReviews[0],html=await fetchNordicSource(visitor.url,{timeoutMs:7000,retries:0});
  for(const rule of rules){
    const f=venue(rule),s=f.sections[0],old=structuredClone(s);
    applyNordicReviewedArticle(pageFor(f,rule),s,bytes,rule.checkedAt);
    assert.deepEqual(s.pools[0].depth,[1.2,2]);
    assert.equal(s.pools[1].depth,undefined);
    assert.equal(s.pools[1].temperature,undefined);
    assert.equal(s.pools[0].width,undefined);
    assert.deepEqual(s.pools[0].temperatureSource,old.pools[0].temperatureSource);
    assert.deepEqual(s.pools[0].lanesSource,old.pools[0].lanesSource);
    const vr=alandPoolVisitorReviews.find(v=>v.website===rule.website);
    applyNordicReviewedArticle(pageFor(f,vr),s,html,vr.checkedAt);
    assert.ok(s.visit.notes.some(n=>n.includes("vattennivån i terapibassängen kan anpassas")));
    assert.deepEqual(s.sources.visit,old.sources.visit);
    for(const key of ["hours","exceptions","amenities","admission"]) assert.deepEqual(s[key],old[key],key);
    const replay=structuredClone(s);
    applyNordicReviewedArticle(pageFor(f,rule),s,bytes,rule.checkedAt);
    applyNordicReviewedArticle(pageFor(f,vr),s,html,vr.checkedAt);
    assert.deepEqual(s,replay);
  }
});
