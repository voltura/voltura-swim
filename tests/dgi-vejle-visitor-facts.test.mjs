import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability } from "../src/availability.ts";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const id = "dk-dgi-huset-vejle";
const page = new URL("../public/pilots/dk/catalog.v1.json", import.meta.url);
const poolUrl = "https://dgihusetvejle.dk/om-os/aabningstider/aabningstider-svoemmehallen";
const ticketsUrl = "https://dgihusetvejle.dk/om-os/aabningstider/aabningstider-receptionen";

test("DGI Vejle keeps sourced pool and staffed ticket times distinct without confirming a walk-up arrival", async () => {
  const snapshot = JSON.parse(await readFile(page, "utf8"));
  const venue = snapshot.facilities.find(candidate => candidate.id === id);
  const section = venue.sections[0];
  assert.ok(section.hours.some(group => group.kind === "swim"));
  assert.deepEqual(section.hours.find(group => group.kind === "entry")?.week, Array(7).fill(null));
  assert.ok(section.visit.links.some(link => link.url === poolUrl));
  assert.ok(section.visit.links.some(link => link.url === ticketsUrl));
  assert.ok(section.visit.notes.some(note => note.startsWith("Bassinområdets juleprogram 2026:") && note.includes("31. december 08:00–12:00")));
  assert.ok(section.visit.notes.some(note => note.startsWith("Betjent billetsalg") && note.includes("31. december 08:00–11:00")));
  for (const [date, minute] of [["2026-12-24", 600], ["2026-12-26", 600], ["2026-12-28", 480], ["2026-12-31", 690]]) {
    assert.equal(availability(venue, new Date("2026-12-10T18:00:00Z"), true, [section], { date, minute }).kind,
      "unconfirmed", date);
  }
  assert.equal(section.pools.length, 5);
  assert.equal(section.amenities.accessible.available, true);
});

test("DGI visitor facts carry through a catalogue refresh without inferring pool hours", async () => {
  const seed = JSON.parse(await readFile(page, "utf8"));
  seed.facilities = seed.facilities.filter(venue => venue.id === id);
  delete seed.cardThumbnails;
  const before = structuredClone(seed);
  const old = before.facilities[0].sections[0];
  old.pools = [];
  delete old.poolCount;
  delete old.sources.poolMeasurements;
  delete old.sources.visit;
  delete old.amenities.accessible;
  old.visit = { notes: [], links: [] };
  const out = await refreshNordicCatalogue(before, {
    reviewedSeed: seed, now: new Date("2026-12-11T00:00:00Z"),
    canStartSource: () => false,
    fetchImpl: async () => assert.fail("An offline facts refresh must not fetch hours"),
  });
  const result = out.facilities[0].sections[0];
  assert.deepEqual(result.hours, old.hours);
  assert.deepEqual(result.sources.hours, old.sources.hours);
  assert.equal(result.visit.notes.length, seed.facilities[0].sections[0].visit.notes.length);
  assert.equal(result.pools.length, 5);
  assert.equal(result.amenities.accessible.available, true);
  assert.deepEqual(result.photos, old.photos);
});
