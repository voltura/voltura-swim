import assert from "node:assert/strict";
import { test } from "node:test";
import { parseRegistered } from "../scripts/registered.mjs";
import { addDays, weekday, hoursFor } from "../src/availability.ts";
import registry from "../data/registered-venues.json" with { type: "json" };

const venue = registry.find(v => v.id === "fagerstahallen");
const stamp = "2026-12-16T11:54:00Z";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const head = "<tr><th></th><th>Huset / Gymmet</th><th>Simhallen</th><th>Omklädningsrum och bastu</th></tr>";
const row = (label, hours) => "<tr><td>" + label + "</td><td>07.15-20.50</td><td>" + hours + "</td><td>09.00-20.50</td></tr>";
const closures = { "2026-12-24": "Julafton", "2026-12-25": "Juldagen", "2026-12-31": "Nyårsafton", "2027-01-01": "Nyårsdagen" };
const dated = Array.from({ length: 21 }, (_, i) => addDays("2026-12-21", i)).map(date => {
  const num = Number(date.slice(-2)) + "/" + Number(date.slice(5, 7));
  const end = date === "2026-12-23" ? "18.00" : weekday(date) >= 5 ? "16.00" : "19.00";
  return row((closures[date] ?? days[weekday(date)]) + " " + num + (date === "2027-01-01" ? " - 27" : ""),
    closures[date] ? "Stängt" : "10.00-" + end);
}).join("");
const page = '<link rel="canonical" href="' + venue.hoursUrl + '"><meta name="rek:moddate" content="2026-12-14T15:31:49Z"><main>'
  + '<h1>Öppettider och kontakt Fagerstahallen</h1><h2>Höstens öppettider från 2 september - 20 december</h2>'
  + '<table>' + head + days.map(day => row(day, "10.00-19.00")).join("") + '</table>'
  + '<h2>Jul öppettider - 21 december till 10 januari</h2><table>' + head + dated + '</table></main>';
const read = html => parseRegistered(venue, html, undefined, "2026-12-16", stamp).sections[0];

test("Fagerstahallen Christmas rows use only the pool column and stop on January 10", () => {
  const s = read(page), [publicSwim, laps] = s.hours;
  assert.equal(s.exceptions.length, 42);
  assert.equal(publicSwim.validTo, "2026-12-20");
  assert.deepEqual(hoursFor(s, publicSwim, "2026-12-23"), [{ start: 600, end: 1080 }]);
  assert.deepEqual(hoursFor(s, publicSwim, "2027-01-01"), []);
  assert.equal(hoursFor(s, laps, "2027-01-06"), null);
  assert.equal(hoursFor(s, publicSwim, "2027-01-11"), null);
  assert.throws(() => read(page.replace("Onsdag 23/12", "Söndag 23/12")), /Conflicting/u);
  assert.throws(() => read(page.replace("1/1 - 27", "1/1 - 28")), /Unclear/u);
});
