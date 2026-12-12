import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const id = "fi-tampereen-kehraamon-kylpyla";
const fixture = async () => {
  const catalogue = JSON.parse(await readFile(new URL("../public/pilots/fi/catalog.v1.json", import.meta.url), "utf8"));
  const venue = catalogue.facilities.find(facility => facility.id === id);
  assert.ok(venue);
  return { ...catalogue, facilities: [venue] };
};
const now = new Date("2026-12-11T08:00:00Z");
const collect = (snapshot, reviewedSeed) => refreshNordicCatalogue(snapshot, { now, reviewedSeed,
  canStartSource: () => false, fetchImpl: async () => assert.fail("A visitor-facts-only review must not fetch hours"),
  report: () => {},
});

test("Kehräämö visitor facts carry to live without creating a swim timetable", async () => {
  const reviewed = await fixture();
  const prior = structuredClone(reviewed);
  const old = prior.facilities[0].sections[0];
  const before = structuredClone(old);
  old.visit.notes = ["Previous visitor note."];
  delete old.sources.visit;
  old.amenities.hotTub = { available: null };
  delete old.amenities.accessible;
  const next = (await collect(prior, reviewed)).facilities[0].sections[0];
  assert.deepEqual(next.hours, []);
  assert.deepEqual(next.exceptions, before.exceptions);
  assert.ok(next.exceptions.every(e=>e.unconfirmed && !e.intervals));
  assert.deepEqual(next.holidays, []);
  assert.deepEqual(next.pools, before.pools);
  assert.deepEqual(next.sources.hours, before.sources.hours);
  assert.equal(next.amenities.hotTub.available, true);
  assert.equal(next.amenities.hotTub.source.url, "https://loma.holidayclubresorts.com/destinations/79261/services/79889/details");
  assert.equal(next.amenities.accessible.available, true);
  assert.match(next.amenities.accessible.source.url, /tampereen-kehraamo\/hyva-tietaa\/$/u);
  assert.ok(next.visit.notes.includes("Previous visitor note."));
  assert.ok(next.visit.notes.some(note => /Pääaltaaseen pääsee luiskaa pitkin/u.test(note)));
  assert.ok(next.visit.notes.some(note => /Poikkeuspäivien aukioloja.*ei ole vahvistettu/u.test(note)));
  assert.ok(next.visit.notes.some(note => /Ma–to 14–21, pe 12–21, la 10–21, su 10–19/u.test(note)));
});

test("Kehräämö static facts preserve independently refreshed schedules and newer evidence", async () => {
  const reviewed = await fixture();
  const prior = structuredClone(reviewed);
  const section = prior.facilities[0].sections[0];
  section.hours = [{ label: "Existing swim programme", kind: "swim", notes: [],
    week: Array(7).fill([{ start: 720, end: 840 }]), source: { url: section.website, checkedAt: now.toISOString() } }];
  section.sources.hours = section.hours[0].source;
  section.amenities.accessible = { available: false, source: { url: section.website, checkedAt: now.toISOString() } };
  const actual = (await collect(prior, reviewed)).facilities[0].sections[0];
  assert.deepEqual(actual.hours, section.hours);
  assert.deepEqual(actual.sources.hours, section.sources.hours);
  assert.deepEqual(actual.amenities.accessible, section.amenities.accessible);
});
