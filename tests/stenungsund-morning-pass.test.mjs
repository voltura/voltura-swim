import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(item => item.id === "stenungsund-arena");
const date = "2026-12-13";
const names = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
const row = (name, value) => `<li><span class="ske-opening-hours__day">${name}:</span> <span class="ske-opening-hours__time">${value}</span></li>`;
const section = (name, base, extra = {}) => `<section class="ske-opening-hours"><h2>${name}</h2>
  <ul>${names.map(day => row(day, base)).join("")}</ul>
  <div class="ske-opening-hours__info"><ul>${Object.entries(extra).map(([d, hours]) => row(d, hours)).join("")}</ul></div></section>`;
const passRule = "Årskort. 3 månaderskort eller klippkort krävs vid morgonbad.";
const dated = { "2026-12-16": "Stängt", "2026-12-17": "Simhallen stänger 14.00", "2026-12-23": "10.00–15.00" };
const fixture = `<main><p>Insläppet till simhallen stänger 30 minuter innan stängning.</p>
  ${section("Reception", "07.30–19.00")}
  ${section("Simhall", "06.30–08.00, " + passRule + ", 10.00–19.00", dated)}
  ${section("Varmbassäng", "06.30–08.00 (djup 160 cm)", dated)}
  ${section("Varmbassäng reserverad för personer med funktionsvariation eller medicinska behov", "09.00–13.00 (djup 130 cm)")}
</main>`;
const run = html => parseRegistered(venue, html, html, date, date + "T10:00:00Z").sections[0];

test("Stenungsund keeps all morning swimming pass-only even after reception opens", () => {
  const x = run(fixture);
  for (const label of ["Simhall", "Varmbassäng", "Insläpp"]) {
    const group = x.hours.find(g => g.label === label);
    const get = day => x.exceptions.find(row => row.from === day && row.label === label).intervals;
    assert.deepEqual(group.week[0].filter(w => w.start < 480).map(w => [w.start, w.end, w.restricted]), [[390, 480, true]]);
    assert.ok(get("2026-12-17").some(w => w.start === 390 && w.end === 480 && w.restricted));
    assert.deepEqual(get("2026-12-16"), []);
    assert.deepEqual(get("2026-12-23").map(w => [w.start, w.end, w.restricted]), [[600, label === "Insläpp" ? 870 : 900, undefined]]);
  }
  assert.match(x.hours.find(g => g.label === "Varmbassäng").week[0][0].note, /djup 160 cm/);
  const old = run(fixture.replaceAll(passRule, ""));
  assert.ok(old.hours.find(g => g.label === "Simhall").week[0].some(w => w.start === 450 && !w.restricted));
});
