import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const day = "2026-12-13", mark = day + "T02:25:00Z";
const byId = id => venues.find(venue => venue.id === id);
const window = (start, end) => [{ start, end }];
const on = (section, d) => section.hours.map(group => hoursFor(section, group, d));
const days = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];

test("Sandared keeps the holiday list separate from regular hours and won't guess a misprinted date", () => {
  const opening = "<main><div class='pagecontent'><ul>" + days.map(d => "<li>" + d + ": 14.00-18.00</li>").join("") +
    "</ul><p>Öppettider under jul och nyår:</p><ul>" +
    "<li>Måndag 21/12 kl. 06.00-09.00 (morgonsim) och 09.00-13.30 (lovöppet)</li><li>Tisdag 22/12 kl. 11.00-20.00</li><li>Onsdag 23/11 kl. 06.00-13.30</li>" +
    "<li>Julafton 24/12 Stängt</li><li>Onsdag 30/12 kl. 06.00-09.00 morgonsim, 11.00- 18.00 lovöppet, 18.00-20.00 motionskväll</li><li>Nyårsafton Stängt</li><li>Nyårsdagen Stängt</li>" +
    "<li>Lördag 2/1 kl. 8.00-12.30</li></ul></div><p>Senast ändrad: 10 december, 2026</p></main>";
  const s = parseRegistered(byId("sandaredsbadet"), opening, undefined, day, mark).sections[0];
  assert.deepEqual(on(s, "2026-12-15"), [window(840, 1080)]);
  assert.equal(on(s, "2026-12-21")[0][0].note, "Morgonsim, endast motionssim");
  assert.deepEqual(on(s, "2026-12-22"), [window(660, 1200)]);
  assert.deepEqual(on(s, "2026-12-23"), [null]);
  assert.deepEqual(on(s, "2026-12-24"), [[]]);
  assert.deepEqual(on(s, "2026-12-30"), [[{start:360,end:540,note:"Morgonsim, endast motionssim"},
    {start:660,end:1080},{start:1080,end:1200,note:"Motionskväll"}]]);
  assert.deepEqual(on(s, "2027-01-02"), [window(480, 750)]);
});

test("Halmstad's private booking clips only the announced day and honors reception lead", () => {
  const opening = "<main><h2>Badet stäner kl. 14:30 på söndag den 20 december</h2>" +
    "<p>Badet är stänger tidigare för allmänheten på söndag den 20 december eftersom att anläggningen är abbonerad av SK Laxen.</p>" +
    "<h2>Ordinarie öppettider</h2><table><thead><tr><th>Dag</th><th>Äventyrsbad</th><th>Motionssim</th></tr></thead><tbody>" +
    days.map(d => "<tr><td>" + d + "</td><td>10.00-17.30</td><td>10.00-17.30</td></tr>").join("") +
    "</tbody></table><p>Receptionen stänger 30 minuter före bassängtid.</p></main>";
  const s = parseRegistered(byId("halmstad-arena-bad"), opening, undefined, day, mark).sections[0];
  assert.deepEqual(on(s, "2026-12-20"), [window(600, 870), window(600, 870), window(600, 840)]);
  assert.deepEqual(on(s, "2026-12-27"), [window(600, 1050), window(600, 1050), window(600, 1020)]);
  const stale = parseRegistered(byId("halmstad-arena-bad"), opening, undefined, "2027-12-19", mark).sections[0];
  assert.equal(stale.exceptions.some(row => row.from === "2027-12-20"), false);
  assert.equal(stale.exceptions.some(row => row.from === "2026-12-20"), false);
});
