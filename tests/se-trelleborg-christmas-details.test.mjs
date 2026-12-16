import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { addDays, weekday, hoursFor } from "../src/availability.ts";
import registry from "../data/registered-venues.json" with { type: "json" };

const venue = registry.find(v => v.id === "trelleborgs-badhus");
const date = "2026-12-16", stamp = date + "T11:52:00Z";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const details = (summary, rows) => '<details><summary class="c-accordion__item__heading">'
  + '<span class="c-accordion__item__heading-item">' + summary + '</span></summary>'
  + '<div class="c-accordion__item__content"><ul>' + rows.map(row => '<li>' + row + '</li>').join("") + '</ul></div></details>';
const ordinary = days.map(day => details(day + " klockan 10.00–19.00", ["Motionssim klockan 10.00–19.00"])).join("");
const published = ["Motionssim kl. 09.00–15.00", "Äventyrsbad kl. 10.00–19.00", "Rehabbassängen (varmvattenbassängen):",
  "kl. 09.00–10.30 1.35m", "kl. 10.30–12.00 1.20m"];
const dates = Array.from({ length: 16 }, (_, i) => addDays("2026-12-17", i));
const holiday = dates.flatMap(day => {
  if (day === "2026-12-25") return [];
  if (day === "2026-12-24") return [details("Julafton-Juldagen stängt", [])];
  const heading = days[weekday(day)] + " " + Number(day.slice(-2)) + (day.startsWith("2027") ? " januari" : " december");
  if (day === "2027-01-01") return [details(heading + ", stängt", [])];
  if (day === "2026-12-17") return [details(heading + ", kassan stänger kl. 18.00", published.slice(1).concat("Morgonbad kl. o6.30-8.00"))];
  if (day === "2026-12-30") return [details(heading + ", kassan stänger kl. 18.00", published.map(row =>
    row.startsWith("Äventyrsbad") ? row + " (vuxenkväll efter kl. 17.00 18+)" : row))];
  return [details(heading + ", kassan stänger kl. 14.00", published)];
}).join("");
const page = '<link rel="canonical" href="' + venue.url + '"><main><h1>Trelleborgs badhus</h1>'
  + '<div class="c-card"><h2>Ordinarie öppettider</h2>' + ordinary + '</div>'
  + '<div class="c-card"><h2>Öppettider under julen</h2>' + holiday + '</div>'
  + '<time>15 december 2026</time></main>';
const read = (html, at = date) => parseRegistered(venue, html, undefined, at, stamp).sections[0];

test("Trelleborg's dated holiday layout separates swim programmes and doesn't guess admission", () => {
  const section = read(page);
  const on = (name, day) => hoursFor(section, section.hours.find(group => group.label === name), day);
  assert.equal(on("Motionssim", "2026-12-17"), null);
  assert.deepEqual(on("Motionssim", "2026-12-18"), [{ start: 540, end: 900 }]);
  assert.deepEqual(on("Äventyrsbad", "2026-12-30"), [
    { start: 600, end: 1020 }, { start: 1020, end: 1140, restricted: true, note: "vuxenkväll efter kl. 17.00 18+" },
  ]);
  assert.equal(on("Insläpp", "2026-12-30"), null);
  assert.deepEqual(on("Motionssim", "2026-12-25"), []);
  assert.equal(read(page, "2027-01-02").exceptions.some(row => row.from === "2027-01-01"), false);
  assert.throws(() => read(page.replace("Fredag 18 december", "Söndag 18 december")), /Invalid Trelleborg/u);
});
