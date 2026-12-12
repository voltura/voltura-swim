import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const section = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug).sections[0];

test("Norwegian third review restores measured pools and tariffs without losing existing visitor notes", () => {
  const prior = structuredClone(catalogue);
  const slugs = ["sanitetsbadet-hammerfest", "grottebadet", "ringeriksbadet", "sunnmorsbadet-fosnavag-as", "hoyangerbadet"];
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

test("Norwegian shared operators and ticket tables preserve admission conditions", () => {
  const fee = slug => section(slug).admission[0];
  for (const hall of ["breidablikk-svommebasseng", "isbjornhallen", "sanitetsbadet-hammerfest"]) {
    assert.match(fee(hall).prices[0], /Gratis.*2025/u);
  }
  assert.match(fee("sanitetsbadet-hammerfest").url, /\/sanitetsbadet\//u);
  assert.match(fee("drag-svommebasseng").scope, /Leie av Drag/u);
  assert.match(fee("drag-svommebasseng").prices[0], /270 kr per time/u);
  const anker = fee("ankerskogen-svommehall-og-idrettspark");
  assert.match(anker.scope, /^Hverdag \/ helg/u);
  assert.match(anker.prices[0], /200 \/ 220/u);
  assert.match(fee("bakkenteigen-svommehall").terms[0], /dagen før/u);
  assert.match(fee("fyri-pool-club").prices[0], /fra 250/u);
});

test("Norwegian pool measurements distinguish areas, temperatures, quantities and open basins", () => {
  const [lap, child, therapy] = section("ringeriksbadet").pools;
  assert.equal(lap.temperature, 27.5);
  assert.equal(child.length, undefined, "The children's pool measures 27 square metres");
  assert.deepEqual(child.temperature, [32, 34]);
  assert.equal(therapy.length, 12.5);
  assert.equal(section("remmen-svommehall").pools[0].temperatureApproximate, 28);
  assert.equal(section("grottebadet").pools.find(p => p.name === "Plaskebasseng").quantity, 2);
  assert.ok(section("ankerskogen-svommehall-og-idrettspark").pools.some(p => p.length === 25 && p.lanes === 5));
  const [, warm, small] = section("hoyangerbadet").pools;
  assert.equal(warm.temperature, 34);
  assert.equal(small.temperature, 33);
  assert.notEqual(warm.temperatureSource.url, small.temperatureSource.url);
});
