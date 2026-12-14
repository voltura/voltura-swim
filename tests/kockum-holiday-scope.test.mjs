import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(item => item.id === "kockum-fritid-simhall");
const date = "2026-12-20";
const stamp = date + "T10:00:00Z";
const days = ["Söndag", "Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag"];
const table = (heading, times) => `<div class="rc__main"><h2>${heading}</h2><table>
  ${days.map(day => `<tr><td>${day}</td><td>${times}</td></tr>`).join("")}</table></div>`;
const calendar = `<main>${table("Öppettider kommande sju dagar", "09.00–18.00")}
  ${table("Tider vattengympa", "–")}</main>`;
const facts = `<main><h1>Kockum Fritid simhall</h1></main>`;
const notice = (year, url = venue.hoursCalendarUrl) => `<link rel="canonical" href="${url}"><main>
<div class="et_pb_text_inner"><h1>${year}</h1><p>23 december 09.00–18.00<br>Julafton Stängt<br>Juldagen Stängt<br>Annandag jul 09.00–17.00</p>
<p>Nyårsafton Stängt</p></div></main>`;
const run = (page, prior) => parseRegistered(venue, calendar, facts, date, stamp, undefined, prior, page).sections[0];

test("Kockum accepts only exact current holiday closures, not building clocks", () => {
  const section = run(notice(2026));
  const rows = day => section.exceptions.filter(x => x.from === day);
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-31"]) {
    assert.equal(rows(day).length, 2);
    assert.ok(rows(day).every(x => x.intervals.length === 0));
    assert.ok(section.notices.some(x => x.from === day && x.url === venue.hoursCalendarUrl));
  }
  assert.deepEqual(rows("2026-12-26").find(x => x.kind === "swim").intervals, [{ start: 540, end: 1080 }]);
  assert.equal(run(notice(2027)).exceptions.some(x => x.from === "2026-12-31"), false);
  assert.equal(run(notice(2026, venue.url)).exceptions.some(x => x.from === "2026-12-31"), false);
  assert.ok(run(undefined, section).exceptions.some(x => x.from === "2026-12-31" && !x.intervals.length));
  assert.equal(run(notice(2026).replace("Nyårsafton Stängt", "Nyårsafton 10.00–15.00"), section).exceptions
    .some(x => x.from === "2026-12-31"), false);
});
