import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { parseRegistered } from "../scripts/registered.mjs";
const venue = JSON.parse(readFileSync(new URL("../data/registered-venues.json", import.meta.url), "utf8")).find(v => v.id === "farila-sim-och-sporthall");
const regular = `<main><div class="sv-text-portlet"><h2>Öppettider bad och motionssim</h2></div><div class="sv-text-portlet">
<p>Måndag<br>17.00 - 19.30</p><p>Tisdag<br>06.30 - 08.00*<br>15.00 - 18.30</p><p>Onsdag<br>17.00 - 19.30</p><p>Torsdag<br>15.00 - 19.30*</p><p>Fredag<br>13.00-16.00</p><p>Lördag<br>10.00 - 16.00**</p><p>Söndag<br>10.00 - 16.00</p><p>* Endast motionssim, stora bassängen. Barnbad 0-4 år, lilla bassängen.</p></div>
<div class="sv-text-portlet"><h2>Öppettider obemannat gym</h2><p>Måndag - söndag<br>05.00 - 23.00</p></div></main>`;
const holiday = `<main><h1>Öppettider under jullovet</h1><h2>Öppettider - Jullov 2026-2027</h2><div class="sv-text-portlet-content"><p>Torsdag 31/12<br>10.00-16.00**</p><p>Fredag 1/1<br>STÄNGT!</p><p>Lördag 2/1<br>10.00-16.00 **</p></div></main>`;
const parse = (page, special) => parseRegistered(venue, page, undefined, "2026-12-31", "2026-12-31T11:20:01Z", special).sections[0];

test("Färila ordinary week is distinct from holiday and gym hours, and family swim does not vanish when lap lanes close", () => {
  const s = parse(regular, holiday);
  assert.deepEqual(s.hours.map(x => x.label), ["Entré", "Motionssim", "Allmänbad"]);
  const [entry, lap, play] = s.hours;
  assert.equal(entry.week[0][0].start, 1020);
  assert.equal(entry.week[0].length, 1);
  assert.equal(entry.week[1].length, 2);
  assert.equal(lap.week[1][0].start, 390);
  assert.equal(play.week[1][0].start, 900);
  assert.deepEqual(play.week[3], []);
  assert.deepEqual(lap.week[5], []);
  assert.equal(play.week[5][0].start, 600);
  assert.deepEqual(s.exceptions.find(row => row.from === "2026-12-31" && row.label === "Motionssim").intervals, []);
  assert.equal(s.exceptions.find(row => row.from === "2026-12-31" && row.label === "Allmänbad").intervals[0].start, 600);
  assert(s.exceptions.filter(row => row.from === "2027-01-01").every(row => row.intervals.length === 0));
});

test("Färila fails closed when combined holiday/gym page or repeated weekday replaces regular programme", () => {
  assert.throws(() => parse(holiday), /Missing Färila ordinary swimming programme/);
  assert.throws(() => parse(regular.replace("<p>Tisdag", "<p>Måndag<br>05.00-23.00</p><p>Tisdag")), /Repeated weekday/);
});
