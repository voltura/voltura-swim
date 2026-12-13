import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const day = "2026-12-13";
const stamp = day + "T02:25:00Z";
const byId = id => venues.find(venue => venue.id === id);
const interval = (start, end) => [{ start, end }];
const poolHours = (section, d) => section.hours.map(group => hoursFor(section, group, d));
const gottsunda = (poolHoliday = "8.00-20.00", gymHoliday = poolHoliday, wording = "Lör- sön- och helgdag") =>
  "<main>" + ["Simhall", "Gym", "Avvikelser från ovanstående tider"].map((heading, i) => {
    const rows = i < 2
      ? [["Måndag - fredag", "6.30-21.00"], [wording, i ? gymHoliday : poolHoliday]]
      : [["Julafton", "Öppet till 13.00"], ["Nyårsafton", "Öppet till 18.00"]];
    return `<h2>${heading}</h2><ul>${rows.map(([name, value]) => `<li><div>${name}</div><div>${value}</div></li>`).join("")}</ul>`;
  }).join("") + "</main>";

test("Gottsundabadet uses the verified public-holiday clock without changing eves or ordinary weekdays", () => {
  const section = parseRegistered(byId("gottsundabadet"), gottsunda(), undefined, day, stamp).sections[0];
  for (const date of ["2026-12-25", "2027-01-01", "2027-01-06"]) {
    assert.deepEqual(poolHours(section, date), [interval(480, 1200), interval(480, 1200)]);
  }
  assert.deepEqual(poolHours(section, "2026-12-24"), [interval(390, 780), interval(390, 780)]);
  assert.deepEqual(poolHours(section, "2026-12-29"), [interval(390, 1260), interval(390, 1260)]);
  assert.throws(() => parseRegistered(byId("gottsundabadet"), gottsunda("8.00-20.00", "9.00-20.00"), undefined, day, stamp),
    /conflicting public holiday/iu);
  assert.throws(() => parseRegistered(byId("gottsundabadet"), gottsunda(undefined, undefined, "Lördag och söndag"), undefined, day, stamp),
    /missing source-backed public holiday/iu);
  const partial = gottsunda().replace(/<h2>Avvikelser från ovanstående tider[^]*?(?=<\/main>)/u, "");
  assert.throws(() => parseRegistered(byId("gottsundabadet"), partial, undefined, day, stamp, undefined, section),
    /missing previously verified/iu);
});

const scheduleTable = (headers, rows) => `<table><thead><tr>${headers.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${
  rows.map(row => `<tr>${row.map(c => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const haga = (modified = "2026-12-11T08:33:22Z", firstDay = "Torsdag 24 december") =>
  `<meta name="rek:moddate" content="${modified}"><main>` +
  scheduleTable(["Dag", "Simhall", "Reception", "Gym"],
    ["Måndag","Tisdag","Onsdag","Torsdag","Fredag","Lördag","Söndag"].map(d => [d,"8–18","8–17","6–21"])) +
  scheduleTable(["Dag", "Simhall och reception", "Gym", "Anläggning tom"],
    [[firstDay,"Stängt","Stängt","Stängt"],["Lördag 2 januari","10–16.30","8.30–17.30","17.30"]]) + "</main>";

test("Örebro Hagabadet reads the combined holiday swim/reception column, separate from gym", () => {
  const venue = byId("hagabadet-orebro");
  const section = parseRegistered(venue, haga(), undefined, day, stamp).sections[0];
  assert.deepEqual(poolHours(section, "2026-12-24"), [[], [], []]);
  assert.deepEqual(poolHours(section, "2027-01-02"), [interval(600, 990), interval(600, 990), interval(510, 1050)]);
  assert.deepEqual(poolHours(section, "2026-12-28"), [interval(480, 1080), interval(480, 1020), interval(360, 1260)]);
  const stale = parseRegistered(venue, haga("2025-12-11T00:00:00Z"), undefined, day, stamp).sections[0];
  assert.equal(stale.exceptions.length, 0);
  const wrongDay = parseRegistered(venue, haga(undefined, "Fredag 24 december"), undefined, day, stamp).sections[0];
  assert.equal(wrongDay.exceptions.some(row => row.from === "2026-12-24"), false);
  const partial = haga().replace(/<tr><td>Lördag 2 januari<\/td>[^]*?<\/tr>/u, "");
  assert.throws(() => parseRegistered(venue, partial, undefined, day, stamp, undefined, section),
    /previously published pool hours/iu);
});
