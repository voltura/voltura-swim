import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews, recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
import { nordicReviewedArticles } from "../scripts/nordic-reviewed-articles.mjs";

test("dedicated Norwegian physical pool articles add only reviewed geometry and retain lane and temperature provenance",()=>{
  const at="2026-12-31T14:00:08Z";
  for(const [id,expected] of [
    ["no-fjellhamar",[[25,21,[1.3,2]],[12,8.5,[0,1.6]]]],
    ["no-bjorkebadet",[[25,undefined,[1,1.8]],[12.5,8.5,[0,1.6]],[undefined,undefined,[0.2,0.2]],[undefined,undefined,undefined],[undefined,undefined,[1.4,1.4]]]],
  ]){
    const f=structuredClone(catalogue.facilities.find(x=>x.id===id)),s=f.sections[0],before=structuredClone(s);
    const rule=nordicPoolReviews.get(id).find(x=>x.geometryPrior);
    const page=nordicReviewedArticles("no",f,at,true).find(p=>p.rules.includes(rule));assert.ok(page);
    const newer=structuredClone(s);newer.sources.poolMeasurements.checkedAt="2026-12-31T13:59:30Z";
    assert.equal(recordNordicPoolReview(newer,rule,{url:rule.url,checkedAt:at},true),false);
    const changed=structuredClone(s);changed.pools[0].length=50;
    assert.equal(recordNordicPoolReview(changed,rule,{url:rule.url,checkedAt:at},true),false);
    assert.equal(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:at}),false);
    assert.deepEqual(s,before);
    assert.equal(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:at},true),true);
    assert.deepEqual(s.pools.map(p=>[p.length,p.width,p.depth]),expected);
    for(const [i,pool] of s.pools.entries()){
      for(const field of ["temperature","temperatureApproximate","temperatureSource","lanes","lanesSource"]) assert.deepEqual(pool[field],before.pools[i][field]);
    }
    assert.equal(recordNordicPoolReview(s,rule,{url:rule.url,checkedAt:"2026-12-31T14:00:09Z"},true),true);
    for(const field of ["hours","exceptions","admission","booking","amenities","visit"])assert.deepEqual(s[field],before[field]);
  }
});
