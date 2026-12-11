import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { aarhusPoolFilterSource, applyAarhusPoolFilters } from "../scripts/aarhus-pool-filters.mjs";

const catalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const now = "2026-12-11T18:00:00Z";
const venue = catalogue.facilities.find(facility => facility.id === "dk-badeanstalten-spanien");
const source = aarhusPoolFilterSource("dk", venue, venue.sections[0]);
const page = `<head><link rel="canonical" href="${source.url}"></head><main><h1>${source.title}</h1>
  <p>Vi har koldtvandsbrusere og sauna i både herre- og dameomklædningen.</p>
  <ul><li>Svømmebassin: 25 meters trænings- og motionsbassin, 28 grader varmt vand.</li>
  <li>Børnebassin: Børnebassin med lille rutsjebane for de yngste børn, 28 grader varmt vand.</li>
  <li>Baby- og varmtvandsbassin: 34 grader varmt vand.</li>
  <li>Spabad: Vandtemperatur på 34 grader.</li></ul></main>`;

test("Aarhus city facts add warm basins and keep swimming length and its own source scoped to the lap pool", () => {
  const section = structuredClone(venue.sections[0]);
  const existingLanes = section.pools[0].lanesSource;
  applyAarhusPoolFilters(source, section, page, now);
  assert.deepEqual(section.pools.map(pool => [pool.length, pool.temperature[0]]),
    [[25, 28], [undefined, 28], [undefined, 34], [undefined, 34]]);
  assert.deepEqual(section.pools[0].lanesSource, existingLanes);
  assert.deepEqual(section.amenities.hotTub, { available: true, source: { url: source.url, checkedAt: now } });
  assert.deepEqual(section.hours, venue.sections[0].hours);
});

test("Aarhus collector retains the existing pools when the article's evidence is incomplete", () => {
  const section = structuredClone(venue.sections[0]);
  assert.throws(() => applyAarhusPoolFilters(source, section, page.replace("varmtvandsbassin: 34 grader", "varmtvandsbassin: varmt"), now),
    /Aarhus temperature missing for Babybassin/u);
  assert.deepEqual(section, venue.sections[0]);
});
