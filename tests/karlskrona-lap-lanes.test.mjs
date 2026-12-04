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
  <tr><td>Måndag 28 december</td><td><b class="tablesaw-cell-label">Motionsim</b>06.00-11.30</td><td>12.30-17.00</td><td>08.00-17.00</td></tr>
  <tr><td>Fredag 1 januari</td><td>Stängt</td><td>Stängt</td><td>Stängt</td></tr>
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

test("Karlskrona and Rödeby read their own holiday tables and scope extra family-swim sessions", async () => {
  const rodeby = registry.find(entry => entry.id === "rodeby-simhall");
  const days = ["Måndagar", "Tisdagar", "Onsdagar", "Torsdagar", "Fredagar", "Lördagar", "Söndagar"];
  const cells = (day, swims) => `<tr><td>${day}</td>${swims.map(swim => `<td>${swim}</td>`).join("")}</tr>`;
  const table = (gym, rows) => `<table><tr><th></th><th>Motionssim</th><th>Familjebad</th><th>${gym}</th></tr>${rows}</table>`;
  const regular = table("Gym och bord\u00adtennis", days.map(day => cells(day, day === "Onsdagar"
    ? ["20.00-21.30", "18.30-20.00", "16.00-21.30"] : ["Stängt", "Stängt", "Stängt"])).join(""));
  const holiday = table("Gym &amp; bordtennis", cells("Tisdag 29 december", ["Stängt", "10.00-16.00", "10.00-16.00"]) +
    cells("Fredag 1 januari", ["Stängt", "Stängt", "Stängt"]));
  const opening = document(ordinaryRule).replace("</main>", `<p>Uppdaterad 14 oktober 2026 14:15</p>
    <details><summary>Rödeby simhall</summary><div>
    <p>Avvikande tider:</p><p>19/12 Extra öppet familjebad kl 09.30-16.30</p><p>23/12 Familjebad 09.30-15.00</p>
    <h3>Ordinarie öppettider</h3>${regular}</div></details>
    <details><summary>Rödeby simhall på jullovet</summary>${holiday}</details>
    <div class="contact-info-block"><div class="content">
    <div class="physical-address"><p class="name">Rödeby simhall</p></div>
    <a href="tel:+46455303401">0455-30 34 01</a><a href="mailto:simhall@karlskrona.se">Mejla</a>
    </div></div></main>`);
  const mainPool = parse(opening);
  assert.deepEqual(mainPool.exceptions.find(item => item.from === "2026-12-28" && item.label === "Motionssim").intervals,
    [{ start: 360, end: 690 }]);
  assert.equal(mainPool.exceptions.some(item => item.from === "2026-12-29"), false);
  const [result] = await importRegistered(async url => url === rodeby.hoursUrl ? opening : "<main></main>",
    (label, read) => [rodeby.name, rodeby.hoursUrl, rodeby.factsUrl].includes(label) ? read() : undefined,
    undefined, "2026-12-04T10:00:00Z", "2026-12-04");
  const section = result.sections[0];
  const find = (date, label) => section.exceptions.find(item => item.from === date && item.label === label);
  assert.equal(section.contact.email, "simhall@karlskrona.se");
  assert.equal(section.contact.source, rodeby.hoursUrl);
  assert.deepEqual(find("2026-12-19", "Familjebad").intervals, [{ start: 570, end: 990 }]);
  assert.deepEqual(find("2026-12-19", "Insläpp").intervals, [{ start: 570, end: 960 }]);
  assert.equal(find("2026-12-23", "Motionssim").unconfirmed, true);
  assert.equal(find("2026-12-28", "Familjebad"), undefined);
  assert.deepEqual(find("2026-12-29", "Familjebad").intervals, [{ start: 600, end: 960 }]);
  assert.deepEqual(find("2027-01-01", "Insläpp").intervals, []);
  const later = parseRegistered(rodeby, opening, "", "2027-12-04", "2027-12-04T10:00:00Z").sections[0];
  assert.equal(later.exceptions.some(item => item.from >= "2027-12-04"), false);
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
