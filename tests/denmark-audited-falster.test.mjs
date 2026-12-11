import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { hoursFor, plannedSwimWindows } from "../src/availability.ts";

const catalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const sectionFor = id => catalogue.facilities.find(facility => facility.id === id).sections[0];

test("Falster centres retain distinct public swim and holiday schedules without promising entry", () => {
  const north = sectionFor("dk-svoemmecenter-nordfalster");
  const south = sectionFor("dk-svommecenter-falster");
  const ordinary = section => section.hours.find(group => group.kind === "swim");
  assert.deepEqual(hoursFor(north, ordinary(north), "2026-12-11"), [{ start: 390, end: 540 }, { start: 900, end: 1020 }]);
  assert.deepEqual(hoursFor(south, ordinary(south), "2026-12-11"), [{ start: 360, end: 480 }, { start: 840, end: 1080 }]);
  assert.deepEqual(hoursFor(north, ordinary(north), "2026-12-27"), []);
  assert.deepEqual(hoursFor(south, ordinary(south), "2026-12-27"), [{ start: 600, end: 930 }]);
  for (const section of [north, south]) {
    const group = ordinary(section);
    assert.deepEqual(section.hours.find(hours => hours.kind === "entry")?.week, Array(7).fill(null));
    assert.deepEqual(plannedSwimWindows(section, group, new Date(section.sources.hours.checkedAt),
      { date: "2026-12-11", minute: 915, duration: 30 }), []);
    assert.equal(hoursFor(section, group, "2027-01-04"), null);
  }
});
