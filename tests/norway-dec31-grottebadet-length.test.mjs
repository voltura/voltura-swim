import test from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with {type:"json"};
import { nordicPoolReviews,recordNordicPoolReview } from "../scripts/nordic-reviewed-pools.mjs";
const id="no-grottebadet",at="2026-12-31T13:00:10Z";

test("Grottebadet federation length attaches only to the exact predecessor sports pool",()=>{
  const rule=nordicPoolReviews.get(id)[0],f=structuredClone(catalogue.facilities.find(f=>f.id===id)),s=f.sections[0],source={url:rule.url,checkedAt:at};
  const before=structuredClone(s);
  assert.equal(recordNordicPoolReview(s,rule,source,true),true);
  assert.equal(s.pools[0].length,25);
  assert.equal(s.pools[0].temperature,undefined);
  assert.equal(s.pools[0].lanes,6);
  assert.deepEqual(s.pools.slice(1),before.pools.slice(1));
  assert.deepEqual(s.sources.poolMeasurements,source);
  const wrong=structuredClone(before);wrong.pools[3].quantity=1;
  assert.equal(recordNordicPoolReview(wrong,rule,source,true),false);
  const changed=structuredClone(before);changed.sources.poolMeasurements.checkedAt="2026-12-31T12:00:00Z";
  assert.equal(recordNordicPoolReview(changed,rule,source,true),false);
});
