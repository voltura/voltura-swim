import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { availability } from "../src/availability.ts";

const id = "dk-water-wellness-randers";
const now = new Date("2026-12-10T22:45:00Z");
const readSeed = async () => {
  const seed = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  seed.facilities = seed.facilities.filter(venue => venue.id === id);
  delete seed.cardThumbnails;
  return seed;
};

function checkUnconfirmed(venue) {
  const section = venue.sections[0];
  assert.deepEqual(section.hours, []);
  assert.deepEqual(section.exceptions, []);
  assert.deepEqual(section.schedules, []);
  assert.equal(section.sources.hours.checkedAt, "");
  const cases = [["2026-12-14", 420], ["2026-12-14", 720], ["2026-12-24", 600], ["2026-12-25", 600],
    ["2026-12-26", 600], ["2026-12-31", 600], ["2027-01-01", 600]];
  for (const [date, minute] of cases) assert.equal(availability(venue, now, true, [section], { date, minute }).kind, "unconfirmed", date);
}

test("Randers separates ticketed pool and waterpark times as visitor facts without implying 50 m access", async () => {
  const { facilities: [venue] } = await readSeed();
  const section = venue.sections[0];
  assert.ok(section.visit.notes.some(note => note.startsWith("Konkurrencebassinet") && note.includes("06:00–20:30") &&
    note.includes("25 eller 50 m afhænger af opdelingen")));
  assert.ok(section.visit.notes.some(note => note.startsWith("Badeland har en anden billet") && note.includes("11:00–19:30")));
  assert.ok(section.visit.notes.some(note => note.includes("30 minutter før afdelingen lukker") && note.includes("ikke en oplyst sidste indgangstid")));
  assert.ok(section.visit.notes.some(note => note.startsWith("Wellness har sin egen adgang")));
  checkUnconfirmed(venue);
});

test("Randers facts refresh without fetching public hours, retaining previous records against missing or stale reviews", async () => {
  const seed = await readSeed();
  const existing = structuredClone(seed);
  const old = existing.facilities[0].sections[0];
  old.visit = { notes: [], links: [] };
  delete old.sources.visit;
  const requests = [];
  const wellness = "https://www.waterwellness.dk/wellness";
  const options = {
    now, report: assert.fail,
    fetchImpl: async requested => {
      requests.push(requested);
      return new Response("<title>Wellnessområdet i - Water & Wellness Randers</title><p>Oplev total afslapning med vores fem unikke saunaer.</p>");
    },
  };
  const fresh = await refreshNordicCatalogue(existing, { ...options, reviewedSeed: seed });
  const expected = structuredClone(seed.facilities);
  expected[0].sections[0].amenities.sauna = { available: true, source: { url: wellness, checkedAt: now.toISOString() } };
  assert.deepEqual(fresh.facilities, expected);
  checkUnconfirmed(fresh.facilities[0]);
  assert.deepEqual((await refreshNordicCatalogue(fresh, options)).facilities, fresh.facilities);
  const stale = structuredClone(seed);
  stale.facilities[0].sections[0].sources.visit.checkedAt = "2026-12-09T14:00:00Z";
  stale.facilities[0].sections[0].visit.notes = ["Older notes"];
  assert.deepEqual((await refreshNordicCatalogue(fresh, { ...options, reviewedSeed: stale })).facilities, fresh.facilities);
  assert.deepEqual(requests, [wellness, wellness, wellness]);
});
