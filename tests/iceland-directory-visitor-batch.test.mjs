import test from "node:test";
import assert from "node:assert/strict";
import seed from "../public/pilots/is/catalog.v1.json" with {type:"json"};
import {icelandDirectoryVisitorBatch as visitor,icelandDirectoryPoolBatch as pools} from "../scripts/iceland-directory-visitor-batch.mjs";
import {nordicReviewedArticles,applyNordicReviewedArticle} from "../scripts/nordic-reviewed-articles.mjs";
import {reviewedArticleFingerprint} from "../scripts/nordic-review-article-source.mjs";
import {refreshNordicCatalogue} from "../scripts/prepare-nordic-catalogue.mjs";
import {collectionHealth} from "../scripts/collection-health.mjs";
const at="2026-12-31T16:16:00Z",rules=[...visitor,...pools],site=r=>structuredClone(seed.facilities.find(f=>f.id===r.sectionId));
const pageFor=(r,f=site(r))=>nordicReviewedArticles("is",f,at,true).find(p=>p.rules.includes(r));
test("only exact new directory fields and measured layout are applied, pinned to venue",async()=>{
 const snapshot={...seed,facilities:[...new Set(rules.map(r=>r.sectionId))].map(id=>site({sectionId:id}))};
 const result=await refreshNordicCatalogue(snapshot,{now:new Date(at),reviewedSeed:snapshot,canStartSource:()=>false,report:()=>{}});
 const health=await collectionHealth(result,new Date(at));
 for(const r of rules){const f=site(r),[s]=f.sections,p=pageFor(r,f),[fresh]=result.facilities.find(f=>f.id===r.sectionId).sections;assert.ok(p);
  assert.throws(()=>applyNordicReviewedArticle(p,s,"<main>unreviewed page</main>",at));
  f.sections[0].address="Other";assert.equal(pageFor(r,f),undefined);
  if(r.amenities){for(const k of Object.keys(r.amenities)){assert.deepEqual(fresh.amenities[k],{available:true,source:{url:r.url,checkedAt:r.checkedAt}});assert.ok(!health.queue.some(x=>x.facility===r.sectionId&&x.field===k));}}
  else {assert.equal(fresh.pools[0].length,16.7);assert.equal(fresh.pools[1].name,"Vaðlaug");assert.ok(!health.queue.some(x=>x.facility===r.sectionId&&x.field==="dimensions"));}
 }
});
test("live reviewed source pages exactly match retained proof and preserve independent facts",{skip:process.env.IS_DIRECTORY_VISITOR_LIVE!=="1"},async()=>{
 for(const r of rules){const response=await fetch(r.url,{signal:AbortSignal.timeout(15000)});assert.equal(response.status,200);assert.equal(response.url,r.url);const html=await response.text(),a=reviewedArticleFingerprint(html,r.url);
  assert.equal(a.digest,r.digest,r.url);
  for(const proof of r.amenities?Object.values(r.amenities):r.pools.map(p=>p.proof))assert.ok(a.text.includes(proof),r.url);
  const f=site(r),[s]=f.sections,p=pageFor(r,f);applyNordicReviewedArticle(p,s,html,at);
  if(r.amenities){for(const k of Object.keys(r.amenities))assert.deepEqual(s.amenities[k],{available:true,source:{url:r.url,checkedAt:at}});const k=Object.keys(r.amenities)[0];if(k!==undefined){const independent=site(r).sections[0];independent.amenities[k]={available:false,source:{url:"https://independent.example/",checkedAt:at}};applyNordicReviewedArticle(p,independent,html,at);assert.equal(independent.amenities[k].available,false);}else assert.ok(s.visit.links.some(l=>l.url===r.url));}
  else assert.equal(s.pools[0].length,16.7);
 }
});
