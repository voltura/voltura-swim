import assert from "node:assert/strict";
import test from "node:test";
import registry from "../data/registered-venues.json" with { type: "json" };
import { importRegistered, parseRegistered } from "../scripts/registered.mjs";

const venue = registry.find(entry => entry.id === "karlskrona-simhall");
const today = "2026-12-03";
const checkedAt = "2026-12-03T08:00:00Z";
const weekdayTable = `<table>
  <tr><th></th><th>Motionssim</th><th>Familjebad</th><th>Barnbassäng</th></tr>
  <tr><td>Onsdag 2 december</td><td>06.00-11.00</td><td>Stängt</td><td>Stängt</td></tr>
  <tr><td>Torsdag 3 december</td><td>06.00-08.00 (4 banor mellan 07.30-08.00) 10.30-12.30</td><td>Stängt</td><td>08.00-14.00</td></tr>
  <tr><td>Fredag 4 december</td><td>06.00-08.00</td><td>16.00-20.30 (4 banor mellan 16.00-17.00) Discobad 18.30-20.00</td><td>12.30-20.30</td></tr>
  <tr><td>Fredag 11 december</td><td>06.00-08.00 (banor varierar)</td><td>Stängt</td><td>Stängt</td></tr>
  <tr><td>Tisdag 15 december</td><td>07.30-12.30 (4 banor mellan 07.30-09.30 och 11.00-12.30)</td><td>16.00-19.00</td><td>08.00-19.00</td></tr>
  <tr><td>Onsdag 16 december</td><td>06.00-11.00 (4 banor mellan 09.30-09.00)</td><td>Stängt</td><td>Stängt</td></tr>
  <tr><td>Lördag 19 december</td><td>Stängt</td><td>Stängt OBS Extra öppet i Rödeby simhall 09.30-16.30</td><td>Stängt</td></tr>
</table>`;
const holidayTable = `<table>
  <tr><th></th><th>Motionsim</th><th>Familjebad</th><th>Barnbassängen</th></tr>
  <tr><td>Måndag 28 december</td><td>06.00-11.30</td><td>12.30-17.00</td><td>08.00-17.00</td></tr>
</table>`;
const ordinaryRule = "<p>Om inget annat framgår så är alla åtta banorna öppna.</p>";
const document = rule => `<main><p>Entrén stänger 30 minuter innan stängning.</p>
  <details><summary>Karlskrona simhall</summary><div>${rule}${weekdayTable}</div></details>
  <details><summary>Karlskrona simhall på jullovet</summary><div>${holidayTable}</div></details>
</main>`;
const parse = (opening, date = today) => parseRegistered(venue, opening, "", date, checkedAt).sections[0];

test("Karlskrona dated lap lanes split published swim windows at each lane limit", () => {
  const section = parse(document(ordinaryRule));
  assert.equal(section.schedules.length, 1);
  const [schedule] = section.schedules;
  assert.equal(schedule.checkedAt, checkedAt);
  assert.equal(schedule.length, 25);
  assert.equal(schedule.from, "2026-12-03");
  assert.equal(schedule.to, "2026-12-15");
  assert.deepEqual(schedule.windows.map(({ date, start, end, publicLanes }) => [date, start, end, publicLanes]), [
    ["2026-12-03", 360, 450, 8],
    ["2026-12-03", 450, 480, 4],
    ["2026-12-03", 630, 750, 8],
    ["2026-12-04", 360, 480, 8],
    ["2026-12-15", 450, 570, 4],
    ["2026-12-15", 570, 660, 8],
    ["2026-12-15", 660, 750, 4],
  ]);
  assert.deepEqual(section.exceptions.find(entry => entry.label === "Motionssim" && entry.from === "2026-12-16").intervals,
    [{ start: 360, end: 660 }]);
});

test("Karlskrona dated lap lanes require adjacent live evidence and future dates", () => {
  assert.deepEqual(parse(document("")).schedules, []);
  assert.deepEqual(parse(document(ordinaryRule), "2026-12-28").schedules, []);
  assert.deepEqual(parse("").schedules, []);
});

test("Karlskrona refreshes the dated reference and retains verified hours after an outage", async () => {
  const refresh = (opening, date, previous) => importRegistered(async url =>
    url === venue.hoursUrl ? opening : "<main></main>", (label, read) =>
    [venue.name, venue.hoursUrl, venue.factsUrl].includes(label) ? read() : undefined,
  previous, date + "T08:00:00Z", date);

  const first = await refresh(document(ordinaryRule), today);
  const section = first.find(facility => facility.id === venue.id).sections[0];
  assert.equal(section.sources.hours.checkedAt, checkedAt);
  assert.equal(section.schedules.length, 1);
  const next = await refresh(undefined, "2026-12-04", { facilities: first });
  const retained = next.find(facility => facility.id === venue.id).sections[0];
  assert.deepEqual(retained.sources.hours, section.sources.hours);
  assert.deepEqual(retained.schedules, section.schedules);
});
