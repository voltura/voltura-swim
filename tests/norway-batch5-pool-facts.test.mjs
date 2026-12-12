import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian fifth review restores measured pools and tariffs without losing existing visitor notes", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["jorekstad-fritidsbad", "lustrabadet", "melvold-svommehall", "moldebadet", "polarbadet", "riviera-pool-wellness"];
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

test("Molde sauna rates stay scoped to the booking type, age group and operator page", () => {
  const tariffs = slug => section("oppkok-" + slug).admission;
  const [shared, privateBooking] = tariffs("nausta");
  assert.notEqual(shared.url, privateBooking.url);
  assert.match(shared.prices[0], /under 18 år 90 kr/u);
  assert.match(privateBooking.prices[0], /1 800 kr for hele/u);
  assert.match(tariffs("padelsenteret")[0].prices[0], /under 16 år 90 kr/u);
  assert.match(tariffs("kviltorp-camping")[0].prices[0], /250 kr per person/u);
  assert.match(tariffs("molde-fjordhotell")[0].prices[0], /barn 100 kr/u);
  assert.notEqual(tariffs("lubbenes")[0].url, tariffs("molde-fjordhotell")[0].url);
});

test("Norwegian sister sites retain local schedules, price categories and different admission rules", () => {
  const fee = slug => section(slug).admission[0];
  assert.match(fee("skjetten-svommehall").prices[1], /fredag.*gratis/u);
  assert.match(fee("dalen-svommehall").prices[0], /30 kr/u);
  assert.match(fee("kjenn-folkebad").prices.at(-1), /Morgenbad.*67 kr/u);
  assert.match(fee("fjellhamar").terms[0], /bare på Fjellhamar/u);
  assert.match(fee("sorlandsbadet").prices[0], /195 \/ 240 \/ 285/u);
  assert.match(fee("polarbadet").prices[0], /205 \/ 250/u);
  assert.match(fee("lustrabadet").scope, /2026/u);
});

test("Norwegian basin evidence distinguishes depth, regional plans and approximate temperatures", () => {
  const [indoor, therapy, play] = section("jorekstad-fritidsbad").pools;
  assert.equal(indoor.lanes, 5);
  assert.deepEqual(indoor.temperature, [28, 29]);
  assert.equal(therapy.length, 12.5);
  assert.equal(play.length, undefined);
  const melvold = section("melvold-svommehall");
  assert.equal(melvold.pools[0].length, 25);
  assert.match(melvold.sources.poolMeasurements.url, /\.pdf#page=7$/u);
  const [sport, family, child, wellness, hot] = section("moldebadet").pools;
  assert.equal(sport.temperature, undefined, "28 °C is an upper bound");
  assert.deepEqual(family.temperature, [30.4, 31.5]);
  assert.deepEqual(child.temperature, [32.8, 34]);
  assert.equal(wellness.temperature, 33);
  assert.equal(hot.temperatureApproximate, 38);
  const [lap, warm] = section("oasen-svomme-og-miljosenter").pools;
  assert.equal(lap.length, 50);
  assert.equal(warm.temperature, 36);
});
