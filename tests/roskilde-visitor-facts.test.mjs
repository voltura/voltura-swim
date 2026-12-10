import { test } from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";
import { isCatalogue } from "../src/catalogue-schema.mjs";

const ids = ["dk-roskildebadet", "dk-maglegaardsbadet"];
const full = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const reviewedSeed = { ...full, facilities: full.facilities.filter(facility => ids.includes(facility.id)) };
const now = new Date("2026-12-10T23:40:00Z");
const getSections = catalogue => ids.map(id => catalogue.facilities.find(facility => facility.id === id).sections[0]);

test("Roskilde notes add exact basin and access evidence without changing public swim claims", async () => {
  assert.equal(isCatalogue(reviewedSeed), true);
  const old = structuredClone(reviewedSeed);
  const previous = getSections(old);
  for (const section of previous) {
    delete section.sources.visit;
    section.visit = { notes: ["Tidligere bekræftet note."], links: [] };
  }
  previous[0].pools[0].temperature = [26, 26];
  const options = { reviewedSeed, now, report: () => {}, fetchImpl: async () => new Response("", { status: 404 }) };
  const output = await refreshNordicCatalogue(old, options);
  assert.equal(isCatalogue(output), true);
  const [publicPool, prepaid] = getSections(output);
  for (const [actual, before] of [[publicPool, previous[0]], [prepaid, previous[1]]]) {
    for (const key of ["hours", "exceptions", "pools", "photos", "booking", "reservationOnly", "amenities"]) {
      assert.deepEqual(actual[key], before[key], key);
    }
    assert.deepEqual(actual.sources.hours, before.sources.hours);
    assert.deepEqual(actual.sources.poolMeasurements, before.sources.poolMeasurements);
    assert.ok(actual.visit.notes.includes("Tidligere bekræftet note."));
  }
  assert.ok(publicPool.visit.notes.some(note => note.includes("syv bassiner") && note.includes("34 °C")));
  assert.ok(publicPool.visit.notes.some(note => note.includes("Panda-liften") && note.includes("undtaget")));
  assert.ok(publicPool.visit.notes.some(note => note.includes("ikke et separat spabad")));
  assert.ok(prepaid.visit.notes.some(note => note.includes("klippekort") && note.includes("ikke almindelig drop-in")));
  assert.ok(prepaid.visit.notes.some(note => note.includes("separat lift til vandet")));
  assert.deepEqual(getSections(await refreshNordicCatalogue(output, options)), getSections(output));
});
