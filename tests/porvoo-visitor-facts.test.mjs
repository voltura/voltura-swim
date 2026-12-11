import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { applyReviewedPhotos } from "../scripts/reviewed-photos.mjs";

registerHooks({ resolve(s, c, next) {
  return next(c.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(s) ? s + ".ts" : s, c);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const { normalizeCatalogueTemperatures } = await import("../src/model.ts");
const id = "fi-porvoon-uimahalli";
const date = "2026-12-14";
const now = new Date("2026-12-11T00:00:00Z");
const get = cat => cat.facilities[0].sections[0];
const legacy = { name: "Pääallas", kind: "lap", length: 31, temperature: 32,
  temperatureSource: { url: "https://api.lipas.fi/v1/sports-places/505944", checkedAt: "2026-12-07T17:43:22.149Z" } };
const legacy25 = { ...legacy, name: "Allas 2", length: 25, temperature: 28 };
const fixture = async () => {
  const cat = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  return { ...cat, facilities: cat.facilities.filter(f => f.id === id) };
};
const collect = (snapshot, reviewedSeed) => refreshNordicCatalogue(snapshot, { now, reviewedSeed,
  canStartSource: () => false, fetchImpl: async () => assert.fail("Facts-only refresh must not fetch hours"),
  report() {},
});
const find = (cat, length, plan = false, temperature = 0) => {
  const client = structuredClone(cat);
  normalizeCatalogueTemperatures(client);
  return findFacilities(client.facilities,
    { ...initialFilters(), length, temperature, ...(plan ? { plan: { date, minute: 720, duration: 30, length, temperature } } : {}) },
    "name", undefined, now, true).length;
};

test("Porvoo removes only the unsupported 31m LIPAS lap row without changing its planner or newer individual pool data", async () => {
  const reviewed = await fixture();
  const prior = structuredClone(reviewed);
  const old = get(prior);
  old.sources.poolMeasurements = { url: old.website, checkedAt: "2026-12-09T12:00:00Z" };
  old.pools[0] = { ...legacy25, temperature: [26, 26], temperatureSource: { url: old.website, checkedAt: "2026-12-09T12:00:00Z" } };
  old.pools.unshift(legacy);
  delete old.sources.visit;
  assert.equal(find(prior, 31), 1);
  assert.equal(find(prior, 25), 1);
  const published = structuredClone(prior);
  applyReviewedPhotos(published.facilities);
  const updated = await collect(prior, reviewed);
  assert.equal(find(updated, 31), 0);
  assert.equal(find(updated, 25), 1);
  for (const cat of [prior, updated]) {
    assert.equal(find(cat, 31, true), 0);
    assert.equal(find(cat, 25, true), 0, "actual unconfirmed public entry must stay unconfirmed");
  }
  assert.deepEqual(get(updated).pools, old.pools.slice(1));
  assert.deepEqual(get(updated).sources.poolMeasurements, old.sources.poolMeasurements);
  for (const key of ["hours", "exceptions", "holidays", "schedules", "booking", "photos", "reservationOnly"]) {
    assert.deepEqual(get(updated)[key], get(published)[key], key);
  }
  assert.ok(get(updated).visit.notes.some(note => /25 m altaassa ja hyppyaltaassa on allasnostin/u.test(note)));
  assert.equal(get(updated).amenities.hotTub.available, true);
  assert.equal(get(updated).amenities.accessible.available, true);

  const withExplicitGate = structuredClone(prior);
  get(withExplicitGate).hours.find(programme => programme.kind === "entry").week =
    Array.from({ length: 7 }, () => [{ start: 375, end: 1000 }]);
  assert.equal(find(withExplicitGate, 31, true), 1, "an independently confirmed entry window exposes the old false hit");
  assert.equal(find(withExplicitGate, 25, true), 1);
  const correctedWithGate = await collect(withExplicitGate, reviewed);
  assert.equal(find(correctedWithGate, 31, true), 0);
  assert.equal(find(correctedWithGate, 25, true), 1);
  assert.deepEqual(get(correctedWithGate).hours, get(withExplicitGate).hours);
});

test("Repeat Porvoo refresh is idempotent and preserves same-length rows with other or newer provenance", async () => {
  const reviewed = await fixture();
  const prior = structuredClone(reviewed);
  const old = get(prior);
  const independent = [
    { ...legacy, temperatureSource: { ...legacy.temperatureSource, checkedAt: "2026-12-11T00:00:00Z" } },
    { ...legacy, temperatureSource: { ...legacy.temperatureSource, url: "https://example.test/other-pool-source" } },
  ];
  old.pools.push(...independent, legacy);
  const first = await collect(prior, reviewed);
  assert.deepEqual(get(first).pools.slice(-2), independent);
  assert.deepEqual(get(await collect(first, reviewed)).pools, get(first).pools);
  get(first).pools.unshift(legacy);
  assert.deepEqual(get(await collect(first, reviewed)).pools, old.pools.slice(0, -1), "repeat must remove a revived legacy row");
});

test("Porvoo corrects the exactly matched historical 25m basin from 28 to 27 °C", async () => {
  const reviewed = await fixture();
  const prior = structuredClone(reviewed);
  get(prior).pools[0] = legacy25;
  assert.equal(find(prior, 25, false, 28), 1);
  const after = await collect(prior, reviewed);
  assert.equal(find(after, 25, false, 28), 0);
  assert.equal(find(after, 25, false, 27), 1);
  assert.equal(find(after, 25, false), 1);
  assert.equal(find(after, 25, true, 27), 0, "temperature correction cannot confirm unverified arrival");
  assert.deepEqual(get(after).pools.slice(1), get(prior).pools.slice(1));
  assert.deepEqual(get(after).sources.poolMeasurements, get(prior).sources.poolMeasurements);
  assert.deepEqual(get(after).pools[0], get(reviewed).pools[0]);
  assert.deepEqual(get(await collect(after, reviewed)).pools, get(after).pools);
  const independent = structuredClone(prior);
  get(independent).pools[0] = { ...legacy25, temperatureSource: { ...legacy25.temperatureSource, checkedAt: "2026-12-09T13:00:00Z" } };
  assert.deepEqual(get(await collect(independent, reviewed)).pools[0], get(independent).pools[0]);
});
