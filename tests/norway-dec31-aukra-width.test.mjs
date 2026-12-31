import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews,recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
const id="no-djupet-aukra-kulturhus",at="2026-12-31T13:06:00Z";
test("Djupet's divisible pool keeps its single identity and gains only its stated width",()=>{
  const rule=nordicPoolReviews.get(id)[0],f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],source={url:rule.url,checkedAt:at};
  const before=structuredClone(s);
  assert.equal(recordNordicPoolReview(s,rule,source,true),true);
  assert.deepEqual(s.pools,[{...before.pools[0],width:12}]);
  assert.deepEqual(s.sources.poolMeasurements,source);
  assert.deepEqual(s.visit,before.visit);
  assert.deepEqual(s.hours,before.hours);
  const mismatch=structuredClone(before);mismatch.pools[0].length=20;
  assert.equal(recordNordicPoolReview(mismatch,rule,source,true),false);
  const newer=structuredClone(before);newer.sources.poolMeasurements={url:"https://other.invalid",checkedAt:at};
  assert.equal(recordNordicPoolReview(newer,rule,source,true),false);
});
