import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { parseRegistered } from "../scripts/registered.mjs";

const venue = venues.find(item => item.id === "bjurholms-simhall");
const ordinary = "<main><p>Simhallen har alltid stängt röda dagar och aftnar.</p>"
  + "<table><tr><th>Måndag</th><th>Tid</th></tr><tr><td>Familjebad</td><td>15.00-17.00</td></tr></table></main>";
const edition = "<main><h1>Simhallens öppettider under jul och nyår</h1>"
  + '<time class="lp-pubdate" datetime="2026-12-08T14:56:36+01:00"></time>'
  + "<table><caption>Simhallens öppettider under jul och nyår</caption>"
  + "<tr><th>Måndag 21/12</th><th>Öppet</th></tr>"
  + "<tr><td><p>Motionssim</p><p>Babybad</p><p>Familjebad</p></td>"
  + "<td><p>10.00-12.30</p><p>12.30-14.00</p><p>14.00-15.30</p></td></tr>"
  + "<tr><td>Måndag 4/1</td><td>Öppet</td></tr>"
  + "<tr><td><p>Babybad</p><p>Familjebad</p></td><td><p>12.30-14.00</p><p>14.00-15.30</p></td></tr>"
  + "</table></main>";
const parse = (day, exceptions, prior) => parseRegistered(
  venue, ordinary, ordinary, day, day + "T12:00:00Z", exceptions, prior,
).sections[0];

test("Bjurholm imports listed dates by audience and keeps Christmas eves closed", () => {
  const section = parse("2026-12-13", edition);
  assert.equal(section.exceptions.length, 6);
  assert.deepEqual(section.exceptions.find(entry => entry.from === "2026-12-21" && entry.label === "Familjebad").intervals,
    [{ start: 840, end: 930 }]);
  assert.deepEqual(section.exceptions.find(entry => entry.from === "2026-12-21" && entry.label.startsWith("Bebis")).intervals,
    [{ start: 750, end: 840, note: "Babybad", restricted: true }]);
  assert.equal(section.exceptions.some(entry => entry.from === "2027-01-04" && entry.label === "Familjebad"), true);
  assert.equal(section.exceptions.some(entry => entry.from === "2026-12-24"), false);
  assert.ok(section.holidays.some(entry => entry.name === "julafton" && entry.kind === "closed"));
  const unavailable = parse("2026-12-14", undefined, section);
  assert.deepEqual(unavailable.exceptions, section.exceptions);
  assert.deepEqual(unavailable.sources.status, section.sources.status);
  assert.equal(parse("2027-12-13", edition, section).exceptions.length, 0);
});

test("Bjurholm rejects a torn holiday timetable instead of shifting another programme's time", () => {
  assert.throws(() => parse("2026-12-13", edition.replace("<p>12.30-14.00</p>", "")), /Unpaired Bjurholm/u);
  assert.throws(() => parse("2026-12-13", edition.replace("Måndag 4/1", "Tisdag 4/1")), /Invalid Bjurholm Christmas date/u);
  const missingDay = "<tr><td>Måndag 28/12</td><td>Öppet</td></tr><tr><td>Familjebad</td><td>12.00-15.30</td></tr>";
  const expanded = edition.replace("<tr><td>Måndag 4/1", missingDay + "<tr><td>Måndag 4/1");
  const verified = parse("2026-12-13", expanded);
  assert.throws(() => parse("2026-12-14", edition, verified), /Incomplete replacement/u);
});
