import { readFile } from "node:fs/promises";
import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import test from "node:test";

import { availability, hoursFor, plannedSwimWindows, publicHoursFor } from "../src/availability.ts";
import { isCatalogue } from "../src/catalogue-schema.mjs";

registerHooks({ resolve(specifier, context, next) {
  return next(context.parentURL?.includes("/src/") && /^\.\/[a-z-]+$/u.test(specifier) ? specifier + ".ts" : specifier, context);
} });
const { findFacilities, initialFilters } = await import("../src/directory.ts");
const sourceCatalogue = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
const sourceFacility = sourceCatalogue.facilities.find(entry => entry.id === "dk-kastrup-svoemmehal");
const now = new Date("2026-12-10T23:40:00Z");
const date = "2026-12-15";
const source = { ...sourceFacility.sections[0].sources.hours, checkedAt: now.toISOString() };
const pair = () => [{ start: 1080, end: 1260 }, {
  start: 1260, end: 1290, restricted: true, ticketSalesClosed: true, note: "Billetsalget er slut. Bassinet er fortsat åbent.",
}];

function fixture() {
  const facility = structuredClone(sourceFacility), section = facility.sections[0];
  const hours = { label: "25 meter bassin", kind: "swim", poolName: "25 meter bassin", poolLength: 25,
    source, notes: [], week: [[], pair(), [], [], [], [], []] };
  section.hours = [hours];
  section.sources.hours = source;
  section.exceptions = [];
  section.holidays = [];
  return { facility, section, hours };
}
const plan = ({ section, hours }, minute, duration, check = now, day = date) =>
  plannedSwimWindows(section, hours, check, { date: day, minute, duration });

test("ticket-sale tail extends only swimming finish, never walk-up arrival or generic Last entry", () => {
  const context = fixture(), { facility, section, hours } = context;
  const windows = plan(context, 1255, 20);
  assert.deepEqual(windows, [{ start: 1080, end: 1290, swimFrom: 1255, lastEntry: undefined }]);
  assert.equal(plan(context, 1255, 35).length, 1);
  assert.equal(plan(context, 1255, 36).length, 0);
  assert.deepEqual(plan(context, 1260, 1), []);
  assert.deepEqual(plan(context, 1265, 10), []);
  assert.deepEqual(hoursFor(section, hours, date), pair());
  assert.deepEqual(publicHoursFor(section, hours, date), pair());
  assert.equal(availability(facility, now, true, [section], { date, minute: 1255 }).end, 1260);

  const search = (which, filters) => findFacilities([which], { ...initialFilters(), ...filters }, "nearest-open", { lat: 55.65, lon: 12.62 }, now, true);
  const old = structuredClone(facility);
  delete old.sections[0].hours[0].week[1][1].ticketSalesClosed;
  for (const filters of [{}, { open: true }, { length: 25 }]) assert.deepEqual(
    search(facility, filters).map(row => [row.facility.id, row.status, row.km]), search(old, filters).map(row => [row.facility.id, row.status, row.km]));
  const options = { length: 25, plan: { date, minute: 1255, duration: 20, length: 25 } };
  assert.equal(search(facility, options).length, 1);
  assert.equal(search(old, options).length, 0);
  assert.equal(search(facility, { ...options, plan: { ...options.plan, minute: 1260 } }).length, 0);
});

test("restricted tails do not extend stale, overlapping, gated, adjacent-group, clipped, or dated sessions", () => {
  for (const adjust of [
    ({ hours }) => { hours.week[1][1].start = 1261; },
    ({ hours }) => { hours.week[1][1].end = 1440; },
    ({ hours }) => { hours.week[1][1].note = ""; },
    ({ hours }) => { hours.week[1].push({ start: 1280, end: 1300, restricted: true }); },
    ({ hours }) => { delete hours.week[1][1].ticketSalesClosed; },
    ({ hours, section }) => {
      const tail = hours.week[1].pop();
      section.hours.push({ ...hours, label: "Different basin", week: [[], [tail], [], [], [], [], []] });
    },
    ({ hours, section }) => { section.hours.push({ ...hours, kind: "entry", week: [[], [{ start: 1080, end: 1258 }], [], [], [], [], []] }); },
    ({ section }) => { section.exceptions.push({ from: date, to: date, label: "25 meter bassin", kind: "swim", cap: 1280 }); },
    ({ section }) => { section.exceptions.push({ from: date, to: date, label: "25 meter bassin", kind: "swim", intervals: pair() }); },
    ({ section }) => { section.exceptions.push({ from: date, to: date, kind: "swim", intervals: [] }); },
  ]) {
    const context = fixture();
    adjust(context);
    assert.deepEqual(plan(context, 1255, 20), []);
  }
  assert.deepEqual(plan(fixture(), 1255, 20, new Date("2026-12-11T09:00:00Z")), []);
});

test("catalogue accepts only explained, consecutive swim tails on regular weeks", () => {
  function valid(adjust) {
    const context = fixture();
    adjust?.(context);
    return isCatalogue({ ...sourceCatalogue, facilities: [context.facility] });
  }
  assert.equal(valid(), true);
  for (const bad of [
    ({ hours }) => { hours.kind = "entry"; },
    ({ hours }) => { hours.week[1][1].restricted = false; },
    ({ hours }) => { hours.week[1][1].ticketSalesClosed = false; },
    ({ hours }) => { hours.week[1][1].note = ""; },
    ({ hours }) => { hours.week[1][1].end = 1440; },
    ({ hours }) => { hours.week[1][1].start = 1265; },
    ({ hours }) => { hours.week[1].shift(); },
    ({ hours }) => { hours.week[1].push({ start: 1280, end: 1300, restricted: true }); },
    ({ section }) => { section.exceptions = [{ from: date, to: date, kind: "swim", intervals: pair() }]; },
  ]) assert.equal(valid(bad), false);
});
