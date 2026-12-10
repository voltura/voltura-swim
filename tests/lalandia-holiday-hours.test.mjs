import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { availability, plannedSwimWindows } from "../src/availability.ts";
import { lalandiaPools } from "../scripts/lalandia-holiday-hours.mjs";
import { refreshNordicCatalogue } from "../scripts/prepare-nordic-catalogue.mjs";

const now = new Date("2026-12-10T21:36:00Z");
const names = ["Thursday 24. December", "Friday 25. December", "Saturday 26. December", "Sunday 27. December",
  "Monday 28. December", "Tuesday 29. December", "Wednesday 30. December", "Thursday 31. December", "Friday 1. January"];
const hours = [
  ["09:30 - 16:30", "09:30 - 19:30", "09:30 - 19:30", "09:30 - 20:00", "09:30 - 20:00", "09:30 - 20:00", "09:30 - 20:00", "09:30 - 16:30", "10:00 - 19:30"],
  ["08:00 - 15:30", "09:00 - 18:30", "09:00 - 18:30", "09:00 - 18:30", "09:00 - 18:30", "09:00 - 18:30", "09:00 - 18:30", "08:00 - 15:30", "09:00 - 18:30"],
  ["10:00 - 15:30", "10:00 - 19:30", "10:00 - 19:30", "10:00 - 19:30", "10:00 - 19:30", "10:00 - 19:30", "10:00 - 19:30", "10:00 - 15:30", "10:00 - 19:30"],
];
const row = (title, when) => `<div class="opening_hours_column_wrapper">
  <div class="opening_hours_column"><p>${title}</p></div><div class="opening_hours_column opening_hours_right"><p>${when}</p></div>
</div>`;
const fixtures = hours.map((times, resort) => `<section class="opening-hours-events">${names.map((date, i) =>
  `<div class="oh_date"><p class="dark manchet">${date}</p></div><div class="opening_hours_bg">
  ${row("The Aquadome Shop", "07:00 - 22:00")}
  ${row((resort === 0 ? "The Aquadome™" : "The Aquadome<sup>™</sup>") + " <sup>3)</sup>", times[i])}</div>`).join("")}</section>`);
const getSeed = async () => {
  const snapshot = JSON.parse(await readFile(new URL("../public/pilots/dk/catalog.v1.json", import.meta.url), "utf8"));
  return { ...snapshot, facilities: lalandiaPools.map(entry => snapshot.facilities.find(f => f.id === entry.id)) };
};
const refresh = (data, input, time = now) => refreshNordicCatalogue(data, {
  now: time, report: () => {},
  fetchImpl: async url => new Response(input[lalandiaPools.findIndex(entry => entry.url === url)], { status: 200 }),
});
test("Lalandia selects the resort-specific Aquadome and never the shop or an inferred last admission", async () => {
  const result = await refresh(await getSeed(), fixtures);
  const byResort = result.facilities.map(({ sections: [s] }) => s);
  const expected = [[570, 990], [480, 930], [600, 930]];
  for (const [i,s] of byResort.entries()) {
    assert.equal(s.hours.length, 1);
    assert.ok(s.hours[0].week.every(day => day === null));
    const [interval] = s.exceptions[0].intervals;
    assert.deepEqual([interval.start, interval.end], expected[i]);
    assert.equal(interval.restricted, true);
    assert.equal(s.exceptions[8].from, "2027-01-01");
    assert.ok(s.exceptions.every(e => e.kind === "swim"));
  }
});
test("Lalandia keeps last-good data if the endpoint mixes resorts or date headings change", async () => {
  const prior = await refresh(await getSeed(), fixtures);
  const bad = [fixtures[1], fixtures[1].replace("Thursday 24.", "Friday 24."), fixtures[2]];
  const result = await refresh(prior, bad, new Date("2026-12-11T21:36:00Z"));
  assert.deepEqual(result.facilities[0].sections[0], prior.facilities[0].sections[0]);
  assert.deepEqual(result.facilities[1].sections[0], prior.facilities[1].sections[0]);
  assert.notEqual(result.facilities[2].sections[0].sources.hours.checkedAt, prior.facilities[2].sections[0].sources.hours.checkedAt);
});

test("Aquadome operating hours do not confirm whether day tickets are available", async () => {
  const snapshot = await refresh(await getSeed(), fixtures);
  const pools = snapshot.facilities.map(({ sections: [s] }) => s);
  const plan = { date: "2026-12-24", minute: 660, duration: 30 };
  for (const [i,pool] of pools.entries()) {
    assert.equal(plannedSwimWindows(pool, pool.hours[0], now, plan).length, 0);
    assert.equal(availability(snapshot.facilities[i], now, true, [pool], plan).kind, "unconfirmed");
    assert.ok(pool.visit.notes.some(note => note.includes("Aquadomes driftstider")));
  }
});
