import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";

const id = "dk-odense-havnebad";
const url = "https://odense-idraetspark.dk/aabningstider-og-info/odense-havnebad";
const now = new Date("2026-12-10T22:35:00Z");
const readSeed = async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(venue => venue.id === id);
  delete seed.cardThumbnails;
  return seed;
};

function checkUnconfirmed(venue) {
  const section = venue.sections[0];
  assert.equal(section.outdoorStatusRequired, true);
  assert.deepEqual(section.hours, []);
  assert.deepEqual(section.holidays, []);
  assert.deepEqual(section.exceptions, []);
  assert.equal(section.sources.hours.checkedAt, "");
  assert.equal(section.sources.status, undefined);
  assert.equal(section.sources.directory, undefined);
  for (const date of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    assert.equal(availability(venue, now, true, [section], { date, minute: 540 }).kind, "unconfirmed", date);
  }
}

test("Odense Havnebad publishes visit guidance without confirming a swim or an entry cutoff", async () => {
  const { facilities: [venue] } = await readSeed();
  const section = venue.sections[0];
  assert.equal(section.sources.visit.url, url);
  assert.ok(section.visit.notes.some(note => note.includes("24., 26. og 31. december 08:00–10:30") &&
    note.includes("lukket 25. december og 1. januar")));
  assert.ok(section.visit.notes.some(note => note.includes("30 minutter efter opkald fra bassinet")));
  assert.ok(section.visit.notes.some(note => note.includes("et klorbassin") && note.includes("adskilt fra havnevandet")));
  assert.ok(section.visit.notes.some(note => note.includes("Det er ikke tilladt at hoppe i havnevandet fra Havnebadets område.")));
  assert.ok(section.visit.links.some(link => link.url === "https://odense-idraetspark.dk/oredensregler-for-odense-havnebad"));
  assert.deepEqual(section.pools, [{ name: "Motionsbassin", kind: "lap", length: 33.3 }]);
  assert.equal(section.amenities.sauna.available, true);
  checkUnconfirmed(venue);
});

test("Odense Havnebad visitor facts survive publisher refresh without bypassing the outdoor gate", async () => {
  const seed = await readSeed();
  const existing = structuredClone(seed);
  const old = existing.facilities[0].sections[0];
  old.pools = [];
  old.amenities.sauna = { available: null };
  old.visit = { notes: [], links: [] };
  delete old.sources.visit;
  delete old.sources.poolMeasurements;
  const requests = [];
  const refreshed = await refreshNordicCatalogue(existing, {
    now, reviewedSeed: seed, report: assert.fail,
    fetchImpl: async requested => {
      requests.push(requested);
      return new Response("<title>Information om Odense Havnebad</title><h1>Odense Havnebad</h1><p>Handicapvenlig trappe</p>");
    },
  });
  assert.deepEqual(requests, [url]);
  const [venue] = refreshed.facilities;
  const reviewed = structuredClone(seed.facilities[0].sections[0]);
  reviewed.amenities.accessible = { available: true, source: { url, checkedAt: now.toISOString() } };
  assert.deepEqual(venue.sections[0], reviewed);
  checkUnconfirmed(venue);
});
