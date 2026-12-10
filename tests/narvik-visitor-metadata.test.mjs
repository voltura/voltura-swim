import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { registerHooks } from "node:module";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z0-9-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const metadata = JSON.parse(await readFile(new URL("../public/pilots/no/catalog.v1.json", import.meta.url), "utf8"));
metadata.facilities = metadata.facilities.filter(facility => facility.municipality === "Narvik");
delete metadata.cardThumbnails;
const select = (data, slug) => data.facilities.find(({ id }) => id === "no-" + slug + "-svommehall").sections[0];
const names = ["ballangen", "bjerkvik", "narvik"];
const now = new Date("2026-12-10T23:12:00Z");
const collect = snapshot => refreshNordicCatalogue(snapshot, { now, reviewedSeed: metadata,
  download: async () => { throw new Error("hour sources unavailable"); }, report() {},
  fetchImpl: async () => new Response(null, { status: 503 }),
});

test("Narvik metadata migrates independently without opening formerly unconfirmed pool-specific time matches", async () => {
  const snapshot = { ...structuredClone(metadata), facilities: structuredClone(metadata.facilities.filter(f => f.municipality === "Narvik")) };
  delete snapshot.cardThumbnails;
  for (const slug of names) {
    const section = select(snapshot, slug);
    section.visit = { notes: ["Existing visitor note"], links: [] };
    delete section.sources.visit;
  }
  const mainPool = select(snapshot, "narvik");
  mainPool.pools = [];
  delete mainPool.sources.poolMeasurements;
  delete mainPool.amenities.babysim;
  // Keep the old programme valid/fresh in this fixture so the assertions
  // exercise a real generic match, rather than passing only on stale hours.
  for (const slug of ["ballangen", "bjerkvik"]) {
    const section = select(snapshot, slug);
    section.sources.hours.checkedAt = now.toISOString();
    section.hours[0].source.checkedAt = now.toISOString();
  }
  const refreshed = await collect(snapshot);
  const ballangen = select(refreshed, "ballangen");
  const bjerkvik = select(refreshed, "bjerkvik");
  const narvik = select(refreshed, "narvik");
  assert.match(ballangen.visit.notes.join(" "), /31 °C.*drives separat.*betales hos treningssenteret/u);
  assert.equal(ballangen.amenities.gym.available, null);
  assert.equal(ballangen.pools.length, 0);
  assert.match(bjerkvik.visit.notes.join(" "), /ca\. 27,5 °C.*varierer/u);
  assert.equal(bjerkvik.pools[0].temperature, undefined);
  assert.equal(bjerkvik.pools[0].temperatureApproximate, undefined);
  assert.deepEqual(narvik.pools.map(pool => [pool.length ?? null, pool.temperature]), [[25, [28, 28]], [null, [32, 32]]]);
  assert.equal(narvik.amenities.babysim.available, true);
  assert.ok(narvik.visit.notes.some(note => note.includes("1, 3 og 5 m")));
  for (const slug of names) {
    const prior = select(snapshot, slug);
    const next = select(refreshed, slug);
    for (const key of ["hours", "exceptions", "holidays", "schedules", "notices", "booking", "reservationOnly", "photos"]) {
      assert.deepEqual(next[key], prior[key]);
    }
    assert.deepEqual(next.sources.hours, prior.sources.hours);
    assert.ok(next.visit.notes.includes("Existing visitor note"));
    assert.ok(next.visit.links.some(link => link.url.endsWith("/priser-og-kontaktinformasjon/")));
  }
  const plan = { date: "2026-12-15", minute: 1050, duration: 30 };
  const lookup = (data, extra) => findFacilities(data.facilities, { ...initialFilters(), ...extra }, "availability", undefined, now, true)
    .map(result => result.facility.id);
  assert.ok(lookup(snapshot, { plan }).includes("no-bjerkvik-svommehall"));
  assert.deepEqual(lookup(refreshed, { plan, temperature: 27 }), []);
  for (const extra of [{ plan }, { plan, length: 25 }, { plan: { ...plan, length: 25 } }, { plan, temperature: 27 },
    { plan: { ...plan, temperature: 31 } }, { plan, temperature: 31 }]) {
    assert.deepEqual(lookup(refreshed, extra), lookup(snapshot, extra));
  }
  assert.ok(lookup(refreshed, { length: 25 }).includes("no-narvik-svommehall"));
  assert.deepEqual(await collect(refreshed), refreshed);
});

test("Narvik metadata does not overwrite more recently sourced pool, activity or visitor details", async () => {
  const snapshot = { ...structuredClone(metadata), facilities: structuredClone(metadata.facilities.filter(f => f.municipality === "Narvik")) };
  delete snapshot.cardThumbnails;
  const section = select(snapshot, "narvik");
  const newer = { url: section.website, checkedAt: "2026-12-10T23:11:00Z" };
  section.sources.poolMeasurements = newer;
  section.sources.visit = newer;
  section.pools = [{ name: "Newer pool inventory" }];
  section.visit = { notes: ["Newer visitor review"], links: [] };
  section.amenities.babysim = { available: false, source: newer };
  const next = select(await collect(snapshot), "narvik");
  assert.deepEqual(next.pools, section.pools);
  assert.deepEqual(next.visit, section.visit);
  assert.deepEqual(next.amenities.babysim, section.amenities.babysim);
});
