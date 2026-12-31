import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/ax/catalog.v1.json" with {type:"json"};
import { alandPoolReviews } from "../scripts/aland-pool-reviews.mjs";
import { recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { fetchNordicSource } from "../scripts/nordic-source-resilience.mjs";
const venue=rule=>structuredClone(seed.facilities.find(f=>f.id===rule.sectionId));
const pageFor=(f,rule)=>nordicReviewedArticles("ax",f,rule.checkedAt,true).find(p=>p.url===rule.url&&p.keys.includes("dimensions"));
test("Åland depth and width reviews require exact geometry and venue, preserving other independent measurements",()=>{
  for(const rule of alandPoolReviews.filter(r=>r.sectionId!=="ax-mariebad")){
    const f=venue(rule),s=f.sections[0],before=structuredClone(s),page=pageFor(f,rule);
    assert.ok(page);
    assert.throws(()=>applyNordicReviewedArticle(page,s,"Changed article",rule.checkedAt),/changed|Missing or ambiguous/);
    assert.deepEqual(s,before);
    const wrong=venue(rule);wrong.sections[0].address="Other address";
    assert.equal(pageFor(wrong,rule),undefined);
    const edited=structuredClone(s);edited.pools[0].length++;
    assert.equal(recordNordicPoolReview(edited,rule,{url:rule.url,checkedAt:rule.checkedAt},true),false);
    const independent=structuredClone(s); independent.sources.poolMeasurements={url:"https://example.com/independent",checkedAt:rule.checkedAt};
    assert.equal(recordNordicPoolReview(independent,rule,{url:rule.url,checkedAt:rule.checkedAt},true),false);
    assert.deepEqual(independent.pools,before.pools);
  }
});
test("Live Godby and Mariehamn operator measurements add only three depths and one width",{skip:process.env.AX_POOL_DIMENSIONS_LIVE!=="1"},async()=>{
  for(const rule of alandPoolReviews.filter(r=>r.sectionId!=="ax-mariebad")){
    const f=venue(rule),s=f.sections[0],old=structuredClone(s);
    const html=await fetchNordicSource(rule.url,{timeoutMs:7000,retries:0});
    applyNordicReviewedArticle(pageFor(f,rule),s,html,rule.checkedAt);
    assert.deepEqual(s.sources.poolMeasurements,{url:rule.url,checkedAt:rule.checkedAt});
    if(rule.sectionId==="ax-alands-idrottscenter"){
      assert.deepEqual(s.pools.map(p=>p.depth),[[1.2,1.8],[1.2,1.6],[0.4,0.8]]);
      assert.ok(s.pools.every(p=>p.width===undefined));
    }else{
      assert.equal(s.pools[0].width,6);
      assert.equal(s.pools[0].length,13.5);
      assert.equal(s.pools[0].depth,undefined);
      assert.equal(s.reservationOnly,true);
    }
    for(let i=0;i<s.pools.length;i++)for(const key of ["temperature","temperatureSource","lanes","lanesSource"]){
      assert.deepEqual(s.pools[i][key],old.pools[i][key],key);
    }
    for(const key of ["hours","amenities","visit","admission","exceptions"]) assert.deepEqual(s[key],old[key],key);
    const replay=structuredClone(s);
    applyNordicReviewedArticle(pageFor(f,rule),s,html,rule.checkedAt);
    assert.deepEqual(s,replay);
  }
});
