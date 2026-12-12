import { test } from "node:test";
import assert from "node:assert/strict";
import catalogue from "../public/pilots/no/catalog.v1.json" with { type: "json" };
import { applyReviewedSections } from "../scripts/nordic-reviewed-sections.mjs";
import { validateMarketCatalogue } from "../scripts/market-catalogue.mjs";

const at = "2026-12-12T12:00:00Z";
const venue = (slug, data = catalogue) => data.facilities.find(f => f.id === "no-" + slug);
const section = (slug, data) => venue(slug, data).sections[0];

test("Norwegian reviewed prices, pool facts and visit notes replay without refreshing their evidence", () => {
  const prior = structuredClone(catalogue);
  for (const slug of ["holmen-svommehall", "risenga-svommehall", "nordlandsbadet", "osbadet"]) {
    const s = section(slug, prior);
    s.pools = [];
    s.visit.notes = ["Existing visitor note"];
    delete s.sources.visit;
    delete s.sources.poolMeasurements;
    delete s.admission;
  }
  assert.equal(applyReviewedSections(prior, catalogue, at), true);
  validateMarketCatalogue("no", prior, true);
  const holmen = section("holmen-svommehall", prior);
  assert.equal(holmen.pools[0].lanes, 8);
  assert.deepEqual(holmen.pools[0].temperature, [27.5, 27.5]);
  assert.equal(holmen.pools[1].temperatureApproximate, 34);
  assert.equal(holmen.pools[1].temperature, undefined);
  assert.ok(holmen.visit.notes.includes("Existing visitor note"));
  assert.match(holmen.admission[0].prices[0], /140 kr/u);
  assert.match(section("risenga-svommehall", prior).admission[0].prices[0], /185 \/ 200 kr/u);
  assert.deepEqual(holmen.admission, section("holmen-svommehall").admission);
  const stored = structuredClone(prior);
  assert.equal(applyReviewedSections(prior, catalogue, "2026-12-14T12:00:00Z"), false);
  assert.deepEqual(prior, stored);
});

test("Norwegian municipal tariffs require the exact destination and never replace live or future-dated proof", () => {
  const prior = structuredClone(catalogue);
  const pool = section("garnes", prior);
  const link = pool.website;
  assert.equal(link, section("stemmemyren-svommehall").website);
  delete pool.admission;
  const address = pool.address;
  pool.address = section("stemmemyren-svommehall").address;
  applyReviewedSections(prior, catalogue, at);
  assert.equal(pool.admission, undefined);
  pool.address = address;
  applyReviewedSections(prior, catalogue, "2026-12-11T12:00:00Z");
  assert.equal(pool.admission, undefined);
  applyReviewedSections(prior, catalogue, at);
  assert.match(pool.admission[0].prices[0], /145 kr/u);
  pool.admission[0].prices = ["Newer local tariff"];
  pool.admission[0].checkedAt = "2026-12-13T10:00:00Z";
  applyReviewedSections(prior, catalogue, "2026-12-13T12:00:00Z");
  assert.deepEqual(pool.admission[0].prices, ["Newer local tariff"]);
});

test("Norwegian pool records distinguish reserved basins, swim lanes and conflicting temperatures", () => {
  const nordland = section("nordlandsbadet").pools;
  const therapy = nordland.find(pool => pool.name === "Terapibasseng");
  assert.equal(therapy.restricted, true);
  assert.equal(therapy.length, 12.5);
  assert.match(therapy.temperatureSource.url, /terapibassenget/u);
  const circuit = nordland.find(pool => pool.name === "Mosjonsbasseng");
  assert.equal(circuit.swimLength, 25);
  assert.equal(circuit.length, undefined);
  for (const pool of section("nordlysbadet").pools.filter(p => ["Plaskebasseng", "Barnebasseng"].includes(p.name))) {
    assert.equal(pool.temperature, undefined);
  }
  assert.equal(section("folkebadet-hemnes").pools[0].length, 12.5);
  assert.equal(section("hotel-norge-pool-spa").admission, undefined);
});
