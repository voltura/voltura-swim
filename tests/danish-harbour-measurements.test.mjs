import assert from "node:assert/strict";
import test from "node:test";
import denmark from "../public/pilots/dk/catalog.v1.json" with {type:"json"};
import {recordNordicPoolReview} from "../scripts/nordic-reviewed-pools.mjs";
import {danishPoolReviews} from "../scripts/danish-pool-reviews.mjs";

const fixture=id=>structuredClone(denmark.facilities.find(f=>f.id===id).sections[0]);
const rule=id=>danishPoolReviews.find(r=>r.sectionId===id&&r.checkedAt.startsWith("2026-12-31T12:2"));

test("Copenhagen harbour inventory expands only the exact earlier unproven lap basin",()=>{
  const id="dk-fisketorvet", review=rule(id), original=fixture(id);
  const source={url:review.url,checkedAt:review.checkedAt},section=structuredClone(original);
  const lanesSource=structuredClone(section.pools[0].lanesSource);
  assert.equal(recordNordicPoolReview(section,review,source,true),true);
  assert.deepEqual(section.pools.map(p=>p.length),[50,12.5,4]);
  assert.equal(section.pools[0].lanes,3);
  assert.deepEqual(section.pools[0].lanesSource,lanesSource);
  assert.equal(recordNordicPoolReview(section,review,source,true),true);
  const corrected=structuredClone(original);
  corrected.pools[0].temperature=[18,19];
  corrected.pools[0].temperatureSource={url:"https://example.org/other",checkedAt:review.checkedAt};
  const before=structuredClone(corrected);
  assert.equal(recordNordicPoolReview(corrected,review,source,true),false);
  assert.deepEqual(corrected,before);
});

test("Outdoor city temperature estimates replace only the exact older point-temperature proof",()=>{
  const id="dk-bavnehoej",review=rule(id),source={url:review.url,checkedAt:review.checkedAt},section=fixture(id);
  assert.equal(recordNordicPoolReview(section,review,source,true),true);
  assert.deepEqual(section.pools.map(p=>p.temperatureApproximate),[22,20]);
  assert.ok(section.pools.every(p=>p.temperature===undefined));
  const other=fixture(id),different={...other.pools[0].temperatureSource,checkedAt:"2026-12-30T08:00:00Z"};
  other.pools[0].temperatureSource=different;
  recordNordicPoolReview(other,review,source,true);
  assert.deepEqual(other.pools[0].temperature,[22,22]);
  assert.deepEqual(other.pools[0].temperatureSource,different);
});
