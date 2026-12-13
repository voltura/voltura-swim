import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor, publicHoursFor } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(v => v.id === "palsjobaden");
const today = "2026-12-13", mark = today + "T02:25:00Z";
const entryRule = "Entré och café stänger en timme innan kallbadhuset stänger. " +
  "Observera att insläpp för separata bastugäster (dam respektive herr) stänger 17.00 på torsdagar på grund av mixbastu.";
const page = (modified = "2026-12-08", next = "Lördag 26 december: 09.00–18.00") =>
  `<link rel="canonical" href="${venue.url}"><meta property="article:modified_time" content="${modified}T10:00:00Z">` +
  "<main><h1>Pålsjöbaden</h1><h2>Öppettider</h2><p>" +
  ["Måndag: 09.00–20.00", "Tisdag: 09.00–20.00", "Onsdag: 09.00–20.00",
   "Torsdag: 09.00–17.00 (ute 17.30), 18.00–20.00 mixbastu",
   "Fredag: 09.00–18.00 (sista insläpp 17.30)", "Lördag: 09.00–18.00", "Söndag: 09.00–18.00"].join("<br>") +
  `</p><p>${entryRule}</p><h2>Öppettider under jul och nyår</h2>` +
  "<p>Entré stänger en timme innan kallbadhuset stänger.</p><p>Julafton, torsdag 24 december: 09.00–13.00<br>" +
  `Juldagen, fredag 25 december: stängt<br>${next}</p><h2>Mixbastu på Pålsjöbaden</h2>` +
  "<p>Vid dessa tillfällen kan män och kvinnor basta tillsammans om de kommer i sällskap.</p></main>";
const parse = (html, date = today, prior) => parseRegistered(venue, html, undefined, date, mark, undefined, prior).sections[0];

test("Pålsjöbaden separates swim, last entry, mixed sauna and dated holiday schedules", () => {
  const section = parse(page()), [swim, entry] = section.hours;
  assert.equal(section.pools.length, 0);
  assert.deepEqual(publicHoursFor(section, swim, "2026-12-17"), [{ start: 540, end: 1020 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-17")[1], {
    start: 1080, end: 1200, restricted: true, note: "Mixbastu (sällskap)",
  });
  assert.deepEqual(hoursFor(section, entry, "2026-12-18"), [{ start: 540, end: 1050 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-24"), [{ start: 540, end: 780 }]);
  assert.deepEqual(hoursFor(section, entry, "2026-12-24"), [{ start: 540, end: 720 }]);
  assert.deepEqual(hoursFor(section, swim, "2026-12-25"), []);
});

test("Pålsjöbaden rejects wrong identity, changed weekday and a withdrawn current holiday block", () => {
  assert.throws(() => parse(page().replace(venue.url, "https://helsingborg.se/")), /wrong.*venue/iu);
  assert.throws(() => parse(page(undefined, "Söndag 26 december: 09.00–18.00")), /unverified.*holiday day/iu);
  assert.equal(parse(page(), "2027-12-13").exceptions.length, 0);
  const html = page(), prior = parse(html);
  assert.throws(() => parse(html.replace(/<h2>Öppettider under jul[^]*?(?=<h2>Mixbastu)/u, ""), today, prior),
    /unverified withdrawal/iu);
});
