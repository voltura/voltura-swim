import assert from "node:assert/strict";
import test from "node:test";
import seed from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { applyNordicVisitorReview } from "../scripts/nordic-reviewed-visitor-facts.mjs";
import { nordicReviewedArticles, applyNordicReviewedArticle } from "../scripts/nordic-reviewed-articles.mjs";
import { reviewedArticleFingerprint } from "../scripts/nordic-review-article-source.mjs";

const at="2026-12-31T12:00:00Z";
const cases=[
  ["no-sunndal-svommehall",[25,12.5],[6,6],[[28,28],[34,34]]],
  ["no-gullbringbadet",[25,undefined],[undefined,undefined],[undefined,undefined]],
  ["no-barentsbadet",[25,12.5,undefined,undefined],[undefined,undefined,undefined,undefined],[undefined,undefined,undefined,undefined]],
];
function target(id){
  const before=seed.facilities.find(f=>f.id===id);
  const facility=structuredClone(before);
  const section=facility.sections[0];
  return {facility,section,entry:{facility:before,section:before.sections[0]}};
}
for(const [id,length,lanes,temperature] of cases){
  test(id+" uses precise independently supported basin facts, not rounded register dimensions",()=>{
    const {facility,section,entry}=target(id);
    assert.deepEqual(section.pools,[]);
    const page=nordicReviewedArticles("no",facility,at,true).find(p=>p.keys.includes("dimensions"));
    assert.ok(page);
    const review=page.rules.find(r=>r.pools);
    const source={url:review.url,checkedAt:review.checkedAt};
    applyNordicVisitorReview("no",facility,section,entry,at);
    assert.deepEqual(section.pools.map(p=>p.length),length);
    assert.deepEqual(section.pools.map(p=>p.lanes),lanes);
    assert.deepEqual(section.pools.map(p=>p.temperature),temperature);
    assert.deepEqual(section.sources.poolMeasurements,source);
    for(const pool of section.pools){
      assert.equal(pool.depth,undefined);
      assert.equal(pool.width,undefined);
      if(pool.lanes) assert.deepEqual(pool.lanesSource,source);
      if(pool.temperature) assert.deepEqual(pool.temperatureSource,source);
    }
    const snapshot=structuredClone(section);
    applyNordicVisitorReview("no",facility,section,entry,at);
    assert.deepEqual(section,snapshot);
    const wrong=target(id);
    wrong.facility.operator="Other";
    applyNordicVisitorReview("no",wrong.facility,wrong.section,wrong.entry,at);
    assert.deepEqual(wrong.section.pools,[]);
    const independent=target(id);
    independent.section.pools=[{name:"Independently reviewed",length:24}];
    independent.section.sources.poolMeasurements={url:"https://example.test/other",checkedAt:at};
    applyNordicVisitorReview("no",independent.facility,independent.section,independent.entry,at);
    assert.deepEqual(independent.section.pools,[{name:"Independently reviewed",length:24}]);
    const html="<title>Pool</title><main><h1>Pool</h1><p>Verified dimensions.</p></main>";
    const synthetic={...page,rules:[{...review,digest:reviewedArticleFingerprint(html,review.url).digest}]};
    assert.throws(()=>applyNordicReviewedArticle(synthetic,section,html.replace("dimensions","closure"),at),/Operator article changed/u);
    assert.deepEqual(section,snapshot);
    applyNordicReviewedArticle(synthetic,section,html,at);
    assert.deepEqual(section.sources.poolMeasurements,{url:review.url,checkedAt:at});
    assert.deepEqual(section.pools.map(p=>p.length),length);
  });
}
