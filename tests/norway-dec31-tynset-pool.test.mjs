import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews,recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
const id="no-tynset-svommehall",at="2026-12-31T13:10:03.614Z";
test("Tynset gains its verified 12.5 by 10 metre pool without assumed depth or temperature",()=>{
  const rule=nordicPoolReviews.get(id)[0],f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],source={url:rule.url,checkedAt:at};
  const before=structuredClone(s);
  assert.equal(recordNordicPoolReview(s,rule,source,true),true);
  assert.deepEqual(s.pools,[{name:"Svømmebasseng",length:12.5,width:10}]);
  assert.deepEqual(s.sources.poolMeasurements,source);
  assert.deepEqual(s.hours,before.hours);
  const mismatch=structuredClone(before);mismatch.pools=[{name:"Different pool"}];
  assert.equal(recordNordicPoolReview(mismatch,rule,source,true),false);
});
