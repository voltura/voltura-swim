import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { medleyHours } from "../scripts/medley.mjs";
import { publicHoursFor } from "../src/availability.ts";

const day = "2026-12-12";
const at = day + "T11:05:36.368Z";
const venue = { id: "logarangsbadet", url: "https://www.medley.se/logarangsbadet/" };
const times = [
  ["24/12 Julafton 08:00-12:00", "2026-12-24", 480, 720],
  ["25/12 Juldagen 09:00-17:00", "2026-12-25", 540, 1020],
  ["26/12 Annandag jul 08:00-17:00", "2026-12-26", 480, 1020],
  ["27/12 08:00-17:00 (Gäller även gymmet)", "2026-12-27", 480, 1020],
  ["31/12 Nyårsafton 08:00-16:00", "2026-12-31", 480, 960],
  ["1/1 Nyårsdagen 09:00-17:00", "2027-01-01", 540, 1020],
  ["6/1 trettondedag jul 08:00-17:00", "2027-01-06", 480, 1020],
];
const tableRow = label => "<tr><td>" + label + "</td>" +
  '<td><time datetime="08:00">08:00</time><time datetime="20:00">20:00</time></td>'.repeat(7) + "</tr>";
const rows = times.map(([line]) => "<li>" + line + "</li>").join("");
const page = '<link rel="canonical" href="' + venue.url + 'oppettider/"><main><h1>Öppettider på Lögarängsbadet</h1>' +
  "<table><tbody>" + ["Simhall","Gym","Reception","Utomhusbad"].map(tableRow).join("") + "</tbody></table>" +
  '<div class="fact-box"><h3>Information</h3><div><h4>Simhall</h4><div class="fact-box">' +
  "<h2>AVVIKANDE ÖPPETTIDER 2026/2027</h2><ul>" + rows + "</ul></div></div></div>" +
  '<div class="fact-box"><h3>Information 50 m banor</h3><ul><li>24/12 Julafton 10:00-11:00</li></ul></div></main>';
const parse = (html, date = day, source = venue) => medleyHours(load(html), source, date, at);

test("Lögarängsbadet indoor holiday edition does not replace reception or outdoor hours", () => {
  const found = parse(page);
  assert.deepEqual(found.exceptions.map(row => [row.from, row.label, row.kind, row.intervals[0].start, row.intervals[0].end]),
    times.map(([, date, start, end]) => [date, "Simhall", "swim", start, end]));
  const schedule = { ...found, holidays: [] };
  const group = found.hours.find(h => h.kind === "swim" && h.label === "Simhall");
  for (const [, date, start, end] of times) {
    assert.deepEqual(publicHoursFor(schedule, group, date), [{ start, end }]);
  }
  assert.deepEqual(parse(page, "2027-01-07").exceptions, []);
  assert.deepEqual(parse(page, day, { ...venue, id: "another-pool" }).exceptions, []);
});

test("Lögarängsbadet withholds reduced, duplicate and wrong-edition holiday proof", () => {
  assert.throws(() => parse(page.replace("2026/2027", "2025/2026")), /Missing or ambiguous/u);
  assert.throws(() => parse(page.replace("24/12 Julafton", "25/12 Julafton")), /Conflicting/u);
  assert.throws(() => parse(page.replace("<li>25/12", "<li hidden>25/12")), /Incomplete/u);
  assert.throws(() => parse(page.replace("Öppettider på Lögarängsbadet", "Öppettider på en annan simhall")), /Unrecognized/u);
});
