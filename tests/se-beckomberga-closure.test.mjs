import { test } from "node:test";
import assert from "node:assert/strict";
import { parseSection } from "../scripts/stockholm.mjs";
import { hoursFor } from "../src/availability.ts";

const id = "beckomberga-simhall";
const venue = { id, name: "Beckomberga simhall", environment: "indoor",
  url: "https://motionera.stockholm/trana-gymma-simma/beckomberga-simhall/" };
const week = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"]
  .map(day => "<dt>" + day + "</dt><dd>10.00–16.00</dd>").join("");
const notice = "<h2>Stängt 21–22 december på grund av underhåll</h2>"
  + "<p>Måndag 21 december och tisdag 22 december håller Beckomberga sim- och idrottshall stängt på grund av planerat elunderhåll.</p>"
  + "<p>Anläggningen öppnar som vanligt igen onsdag 23 december.</p>";
const html = "<main><h1>Beckomberga simhall</h1><div><h2>Öppettider</h2><dl class='regular-opening-hours-list'>"
  + week + "</dl></div><div class='infobox'>" + notice + "</div>"
  + "<p class='last-updated'><time datetime='2026-12-15'>2026-12-15</time></p></main>";
const checkedAt = "2026-12-16T11:30:00Z";

test("Beckomberga closes on both confirmed days without changing the regular timetable", () => {
  const section = parseSection(html, venue, checkedAt);
  assert.deepEqual(section.exceptions, [{ from: "2026-12-21", to: "2026-12-22", intervals: [] }]);
  assert.equal(section.notices[0].to, "2026-12-22");
  const swim = section.hours.find(group => group.kind === "swim");
  for (const date of ["2026-12-21", "2026-12-22"]) {
    assert.deepEqual(hoursFor(section, swim, date), []);
    assert.deepEqual(hoursFor(section, { ...swim, kind: "gym" }, date), []);
  }
  for (const date of ["2026-12-20", "2026-12-23", "2027-12-21"]) {
    assert.deepEqual(hoursFor(section, swim, date), [{ start: 600, end: 960 }]);
  }
});

test("Beckomberga override rejects changed dates, partial notices, stale editions and other venues", () => {
  for (const page of [html.replace("tisdag 22", "tisdag 29"),
    html.replace("sim- och idrottshall", "gym"),
    html.replace("2026-12-15", "2025-12-15")]) {
    assert.deepEqual(parseSection(page, venue, checkedAt).exceptions, []);
  }
  assert.deepEqual(parseSection(html, { ...venue, id: "tensta-simhall" }, checkedAt).exceptions, []);
});
