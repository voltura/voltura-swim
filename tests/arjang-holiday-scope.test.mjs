import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(item => item.id === "arjangs-bad-och-friskvardscenter");
const date = "2026-12-13";
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];
const fixture = `<link rel="canonical" href="${new URL(venue.hoursUrl).pathname}">
<main><div id="svid12_1f815e8318fa417be2bfc16"><p><strong>Julens öppetider:</strong></p></div>
<div id="svid12_584571dc19d04972768608b"><div class="sv-text-portlet-content">
<p class="font-normal">23/12: 07.00-12.00 (Alla badar)</p><p class="font-normal">24/12: STÄNGT</p>
<p class="font-normal">25/12: STÄNGT</p><p class="font-normal">26/12: STÄNGT</p>
<p class="font-normal">28/12: 07.00-09.00 (Morgonsim) 12.00-19.30 (Alla badar)</p>
<p class="font-normal">29/12: 06.00-09.00 (Morgonsim) 12.30-15.00 (Funktionsvarierad, rehabträning, pensionär) 15.00-19.30 (Alla badar)</p>
<p class="font-normal">30/12: 07.00-12.00 (Alla badar)</p><p class="font-normal">31/12: STÄNGT</p>
<p class="font-normal">1/1: STÄNGT</p><p class="font-normal">2/1: 10.00-14.30 (Alla badar)</p>
<p class="font-normal">4/1: 07.00-09.00 (Morgonsim) 12.00-19.30 (Alla badar)</p>
<p class="font-normal">5/1: 06.00-12.00 (Alla badar)</p><p class="font-normal">6/1: STÄNGT</p></div></div>
<div>${days.map(day => "<h2>" + day + "</h2><p>10.00-18.00 Allmänhetens bad</p>").join("")}</div></main>
<div><time datetime="2026-12-09">9 december 2026</time></div>`;
const run = (html, day = date, previous) => parseRegistered(venue, html, html, day, day + "T10:00:00Z", undefined, previous).sections[0];

test("Årjäng adds only dated holiday water times and preserves session audiences", () => {
  const section = run(fixture);
  const rows = new Map(section.exceptions.map(x => [x.from, x.intervals]));
  assert.equal(rows.size, 13);
  assert.deepEqual(rows.get("2026-12-29"), [
    { start: 360, end: 540, note: "Morgonsim" },
    { start: 750, end: 900, note: "Funktionsvarierad, rehabträning, pensionär", restricted: true },
    { start: 900, end: 1170 },
  ]);
  assert.deepEqual(rows.get("2027-01-06"), []);
  assert.equal(rows.has("2026-12-27"), false);
  assert.equal(section.hours.some(x => x.kind === "entry"), false);
  assert.equal(run(fixture, "2027-01-07").exceptions.length, 0);
  assert.throws(() => run(fixture.replace("2026-12-09", "2025-12-09")), /Christmas edition/);
  assert.throws(() => run(fixture.replace("Funktionsvarierad, rehabträning, pensionär", "Bokade grupper")), /holiday access/);
  assert.throws(() => run(fixture.replace("Julens öppetider:", ""), date, section), /Missing Årjäng Christmas timetable/);
});
