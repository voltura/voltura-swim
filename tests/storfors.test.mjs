import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import rules from "../data/admission-sources.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";
import { refreshAdmission } from "../scripts/admission.mjs";
import { hoursFor, availability } from "../src/availability.ts";

const venue = venues.find(v => v.id === "storfors-simbassang");
const page = `<main><h2 id="h-Simbassang">Simbassäng</h2>
  <p>Hyra 300 kronor per timme.<br>På torsdagar erbjuder Filipstads simklubb motionssim klockan 19.00-20.00 under terminstid (ej under skollov).</p>
  <h3>Vattenmotion</h3><p>Avgiften är 560 kronor för tolv tillfällen.</p></main>`;
const calendar = `<table>
  <tr><td>Elevernas hösttermin</td><td>2026-08-17 – 2026-12-21</td></tr>
  <tr><td>Elevernas vårtermin</td><td>2027-01-11 – 2027-06-11</td></tr>
  <tr><td>Höstlov v. 44</td><td></td></tr>
  <tr><td>Sportlov v. 9</td><td></td></tr>
  <tr><td>Påsklov v. 13</td><td></td></tr></table>`;
const stamp = "2026-12-10T18:15:00.000Z";
const parse = (date, html = page, school = calendar) =>
  parseRegistered(venue, html, html, date, date + "T18:15:00.000Z", undefined, undefined, school);

test("Storfors term programme does not imply drop-in or turn rental and course fees into admission", async () => {
  const facility = parse("2026-12-10");
  const section = facility.sections[0];
  const [group] = section.hours;
  assert.deepEqual(group.week[3].map(({ start, end, restricted }) => [start, end, restricted]), [[1140, 1200, true]]);
  assert.notEqual(availability(facility, new Date(stamp), true).kind, "open");
  assert.deepEqual(hoursFor(section, group, "2026-10-29"), []);
  assert.equal(hoursFor(section, group, "2026-12-24"), null);
  const before = structuredClone(section.admission);
  // A legacy page lacking the explicit residents-only rental scope cannot
  // establish the newly reviewed rental price, nor a public swim fee.
  await assert.rejects(refreshAdmission([facility], rules, new Map(), async url => {
    assert.equal(url, venue.url);
    return page;
  }, (_, execute) => execute(), stamp, "2026-12-10"), /Missing verified admission content/u);
  assert.deepEqual(section.admission, before);
});

test("Storfors selects the next school term and withholds changed or incomplete schedules", () => {
  const next = parse("2027-01-15").sections[0];
  assert.equal(next.hours[0].validFrom, "2027-01-11");
  assert.deepEqual(hoursFor(next, next.hours[0], "2027-03-04"), []);
  assert.deepEqual(hoursFor(next, next.hours[0], "2027-04-01"), []);
  assert.throws(() => parse("2027-01-15", page, calendar.replace("Sportlov", "Other")), /school holiday/);
  assert.throws(() => parse("2026-12-10", page.replace("torsdagar", "fredagar")), /swim time/);
  assert.throws(() => parse("2027-08-01"), /term schedule/);
});
