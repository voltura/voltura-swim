import assert from "node:assert/strict";
import { test } from "node:test";
import seed from "../public/pilots/fi/catalog.v1.json" with { type: "json" };
import { applyFinnishPlace, finnishPlaces } from "../scripts/finnish-places.mjs";
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const now = "2026-12-30T12:00:00Z";
test("reviewed Finnish venue identities fill missing operator and visitor address without changing verification dates", () => {
  const snapshot = structuredClone(seed);
  const owners = new Map(snapshot.facilities.map(f => [f.id, f]));
  const before = new Map();
  for (const [id, review] of Object.entries(finnishPlaces)) {
    const f = owners.get(id), s = f.sections[0];
    assert.equal(s.website, review.website);
    assert.ok(review.operator || review.address);
    if (review.operator) f.operator = "";
    if (review.address) delete s.address;
    before.set(id, structuredClone(s.sources.facts));
  }
  applyReviewedSections(snapshot, seed, now);
  for (const [id, review] of Object.entries(finnishPlaces)) {
    const f = owners.get(id), s = f.sections[0];
    if (review.operator) assert.equal(f.operator, review.operator, id);
    if (review.address) assert.equal(s.address, review.address, id);
    assert.deepEqual(s.sources.facts, before.get(id), id);
  }
  validateMarketCatalogue("fi", snapshot);
});

test("Finnish addresses and operators do not follow a moved venue, changed source, or future review", () => {
  const original = seed.facilities.find(f => f.id === "fi-apian-sauna-valkeakoski");
  const owner = structuredClone(original);
  const f = structuredClone(original);
  const s = f.sections[0];
  const entry = {facility:owner, section:owner.sections[0]};
  delete s.address;
  f.operator = "";
  const apply = date => applyFinnishPlace(f, s, entry, date ?? now);
  assert.equal(apply("2026-12-01T00:00:00Z"), false);
  for (const [target,key,value] of [[s,"address","Another street"], [s,"website","https://example.org/"],
    [f,"name","Elsewhere"], [f,"operator","New management"], [s,"location",[60,22]], [owner,"municipalityCode","000"]]) {
    const previous = target[key];
    target[key] = value;
    assert.equal(apply(), false, key);
    target[key] = previous;
  }
  assert.equal(apply(), true);
  assert.equal(s.address,original.sections[0].address);
  assert.equal(f.operator,original.operator);
  assert.equal(apply(), false);
});
