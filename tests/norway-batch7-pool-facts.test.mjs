import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian seventh review restores measured pools and tariffs without losing existing visitor notes", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["stridsklevhallen", "andalsnes-svommehall", "mjosbadet"];
  for (const slug of slugs) {
    const s = section(slug, prior);
    s.pools = [];
    s.visit.notes = ["Existing visitor note"];
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    delete s.admission;
  }
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-12T13:00:00Z"), true);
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

test("Shared Porsgrunn tariffs do not transfer basin temperatures or activity rules", () => {
  const kjolnes = section("kjolnesbadet");
  const stridsklev = section("stridsklevhallen");
  assert.deepEqual(kjolnes.admission[0].prices, stridsklev.admission[0].prices);
  assert.match(kjolnes.visit.notes.join(" "), /Hinderløypa/u);
  assert.doesNotMatch(stridsklev.visit.notes.join(" "), /Hinderløypa/u);
  assert.equal(stridsklev.pools[0].length, 16.7);
  assert.equal(stridsklev.pools[0].temperature, undefined);
  assert.match(section("andalsnes-svommehall").admission[0].prices[1], /per familiemedlem/u);
  assert.match(section("randaberghallen").admission[0].prices[1], /med Barnas badekort/u);
  assert.deepEqual(section("mjosbadet").pools.map(p => [p.length, p.temperature]), [[25, [27, 28]], [25, [33, 34]]]);
});
