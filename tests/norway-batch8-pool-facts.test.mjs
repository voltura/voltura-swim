import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian eighth review restores measured pools and tariffs without losing existing visitor notes", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["saudahallen", "heidal-svommehall", "otta-svommehall"];
  for (const slug of slugs) {
    const s = section(slug, prior);
    if (slug === "saudahallen") s.pools = [];
    s.visit.notes = ["Existing visitor note"];
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    delete s.admission;
  }
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-12T14:00:00Z"), true);
  validateMarketCatalogue("no", prior, true);
  for (const slug of slugs) {
    const active = section(slug, prior);
    const seed = section(slug);
    assert.deepEqual(active.pools, seed.pools);
    assert.deepEqual(active.admission, seed.admission);
    assert.ok(active.visit.notes.includes("Existing visitor note"));
    assert.deepEqual(active.sources.hours, seed.sources.hours);
  }
  const first = structuredClone(prior);
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-14T12:00:00Z"), false);
  assert.deepEqual(prior, first);
});

test("Sel rates stay local and Sauda distinguishes indoor and year-round outdoor water", () => {
  const heidal = section("heidal-svommehall").admission[0];
  const otta = section("otta-svommehall").admission[0];
  assert.equal(heidal.url, otta.url);
  assert.match(heidal.prices[0], /77 kr.*21 kr/u);
  assert.match(otta.prices[0], /95 kr.*26 kr/u);
  assert.deepEqual(section("saudahallen").pools.map(p => p.temperature), [29.6, undefined, undefined, [32, 33]]);
});
