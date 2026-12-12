import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian fourth review restores measured pools and tariffs without losing existing visitor notes", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["ostfoldbadet", "aquarama", "atlanterhavsbadet", "hardangerbadet", "kvinabadet", "tronderhallen"];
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

test("Norwegian day spa bookings retain duration, age, package and source distinctions", () => {
  const resort = section("kragero-resort-spa").admission[0];
  const municipal = section("kragero-svommehall").admission[0];
  assert.equal(new URL(resort.url).hostname, "krageroresort.try.be");
  assert.match(resort.scope, /180 minutter/u);
  assert.match(resort.prices[0], /310 kr/u);
  assert.match(municipal.scope, /per time/u);
  assert.match(municipal.prices[0], /95 kr/u);
  const spa = section("norefjell-velvaere-spa").admission[0];
  assert.equal(new URL(spa.url).hostname, "norefjellskiogspa.try.be");
  assert.match(spa.scope, /to timer fra 18 år/u);
  assert.match(spa.prices[0], /fra 399 kr/u);
  assert.match(section("farris-bad").admission[0].scope, /Dagpakker/u);
  assert.match(section("farrishallen").admission[0].prices[0], /fra 15 år 80 kr/u);
  assert.match(section("hedrum-svommehall").admission[0].scope, /Hedrum.*torsdager/u);
});

test("Norwegian pool records preserve the correct basin for each temperature and lane count", () => {
  const [training, second, therapy, teaching, waves] = section("ostfoldbadet").pools;
  assert.equal(training.lanes, 6);
  assert.equal(second.length, 25);
  assert.equal(second.lanes, undefined);
  assert.equal(therapy.length, 10.5);
  assert.equal(teaching.length, 12.5);
  assert.equal(waves.temperature, 31);
  assert.notEqual(waves.temperatureSource.url, therapy.temperatureSource.url);
  const [sport, wave, hot] = section("atlanterhavsbadet").pools;
  assert.deepEqual([sport, wave, hot].map(p => p.temperature), [27, 31, 38]);
  const hardanger = section("hardangerbadet").pools.find(p => p.length === 12.5);
  assert.equal(hardanger.temperatureApproximate, 33);
  assert.equal(hardanger.temperature, undefined);
  const aquarama = section("aquarama").pools;
  assert.equal(aquarama.find(p => p.kind === "lap").length, 50);
  assert.deepEqual(aquarama.find(p => p.name === "Utestamp 3").temperature, [28, 32]);
  assert.equal(section("tronderhallen").pools.find(p => p.kind === "diving").temperature, 28);
});
test("Karasjok keeps construction closure distinct from published basin specifications", () => {
  const hall = section("karasjok-svommehall");
  assert.match(hall.sources.visit.url, /folkebadet-er-stengt/u);
  assert.ok(hall.visit.notes.some(note => note.includes("høsten 2027")));
  assert.equal(hall.pools.length, 1, "The shallow 12.5 m zone is part of the full basin");
  assert.equal(hall.pools[0].length, 25);
  assert.equal(hall.pools[0].temperature, 28, "Use water temperature, not the 30 °C air temperature");
  assert.match(hall.pools[0].temperatureSource.url, /\/idrett\/$/u);
});
