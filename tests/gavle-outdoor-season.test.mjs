import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const venue = venues.find(item => item.id === "fjarran-hojderbadet-utomhus");
const render = (row, closed = false, updated = "11 december 2026") =>
  "<main><h3>Utomhusbad" + (closed ? " – Stängt!" : "") + "</h3>"
  + "<ul><li>Utomhusbadet har öppet lördag 23 maj–söndag 6 september.</li></ul>"
  + '<div class="place-info"><h3>Motionsbassäng utomhus Fjärran Höjderbadet</h3>'
  + '<div class="opening-list-section"><ul class="opening-list"><li><p>Måndag–söndag</p><p>' + row + "</p></li></ul></div></div>"
  + "<p><span>Uppdaterades: " + updated + "</span></p></main>";
const parse = (day, html) => parseRegistered(venue, html, undefined, day, day + "T12:00:00Z").sections[0];

test("Fjärran only exposes the published outdoor season", () => {
  const summer = parse("2026-07-15", render("10.00–17.30"));
  const group = summer.hours[0];
  assert.equal(group.validFrom, "2026-05-23");
  assert.equal(group.validTo, "2026-09-06");
  assert.deepEqual(hoursFor(summer, group, "2026-07-15"), [{ start: 600, end: 1050 }]);
  assert.equal(hoursFor(summer, group, "2026-12-13"), null);
  const winter = parse("2026-12-13", render("Stängt", true));
  assert.equal(winter.closure.from, "2026-09-07");
  assert.equal(winter.closure.to, undefined);
  assert.throws(() => parse("2027-01-03", render("Stängt", true, "3 januari 2027")), /Missing dated Fjärran/u);
});
