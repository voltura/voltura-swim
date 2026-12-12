import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian second review restores scoped pool and admission facts without rechecking the tariffs", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["drammensbadet", "raholt-bad", "bolgen-badebyen-drobak", "frolandia-bad", "grimstad-svommehall"];
  for (const slug of slugs) {
    const s = section(slug, prior);
    s.pools = [];
    s.visit.notes = ["Existing visitor note"];
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    delete s.admission;
  }
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-12T12:00:00Z"), true);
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

test("Norway scopes public, rental and renovation rates to the reviewed destination", () => {
  assert.match(section("stordal-skule-symjebasseng").admission[0].scope, /Leige/u);
  assert.match(section("oppkok-drammen").admission[0].scope, /Privat/u);
  assert.match(section("oltedal-svommehall").admission[0].scope, /Oltedal/u);
  assert.equal(section("algard-svommehall").admission, undefined);
  const sent = section("tropicana-badeland").admission[0];
  assert.match(sent.scope, /uten overnatting/u);
  assert.match(sent.prices[0], /300 \/ 150/u);
  assert.match(section("grimstad-svommehall").admission[0].terms[0], /2026/u);
});

test("Norway keeps qualified measurements distinct and avoids nearby pools or conflicting temperatures", () => {
  const [sport, therapy, child] = section("frolandia-bad").pools;
  assert.equal(sport.temperature, undefined);
  assert.equal(sport.temperatureMinimum, 27);
  assert.equal(sport.lanes, 6);
  assert.equal(therapy.length, undefined, "The area of the therapy pool is not a length");
  assert.deepEqual(therapy.temperature, [34, 35]);
  assert.deepEqual(child.temperature, [32, 34]);
  const bolgen = section("bolgen-badebyen-drobak").pools;
  assert.equal(bolgen[0].temperatureApproximate, 27);
  assert.equal(bolgen[0].temperature, undefined);
  assert.equal(bolgen.find(pool => pool.name === "Barnebasseng").quantity, 3);
  assert.deepEqual(section("kongstenbadet").pools.map(p => p.temperature), [undefined, undefined]);
  assert.deepEqual(section("grimstad-svommehall").pools.map(p => p.temperature), [[28, 28]]);
  assert.equal(section("fla-svommehall").pools[0].temperatureApproximate, 28.3);
  assert.equal(section("eknes-svommehall").pools[0].temperature, undefined);
});
