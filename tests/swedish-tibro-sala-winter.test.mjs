import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor } from "../src/availability.ts";
import { parseRegistered } from "../scripts/registered.mjs";

const stamp = "2026-12-12T11:05:36.368Z";
const byId = id => venues.find(venue => venue.id === id);

test("Tibro lifts its private winter booking from dated operator evidence only", () => {
  const venue = byId("tibro-varmbadhus");
  const source = '<main><h1>Varmbadhuset</h1><h2>Bokning</h2><p>Badhuset kan bokas helgfri måndag till fredag kl. 08.00–20.00 mellan den 14 september och 18 december 2026. Efter juluppehållet öppnar badhuset igen den 4 januari och håller öppet till och med den 14 maj 2027.</p><p>Priset är 725 kr/timme till och med december 2026. Från och med januari 2027 är priset 743 kr/timme. Max tio personer kan bada samtidigt.</p></main>';
  const parse = (html, day) => parseRegistered(venue, html, undefined, day, stamp).sections[0];
  const section = parse(source, "2026-12-12");
  const rows = new Map(section.exceptions.map(row => [row.from, row.intervals]));
  assert.equal(section.reservationOnly, true);
  assert.deepEqual(rows.get("2027-01-04"), [{ start: 480, end: 1200, restricted: true, note: "Förbokning krävs" }]);
  assert.deepEqual(rows.get("2027-01-06"), []);
  assert.equal(rows.has("2026-12-24"), false); // covered by the explicit closure range
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-24"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2026-12-31"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-03"), []);
  assert.deepEqual(hoursFor(section, section.hours[0], "2027-01-04"), rows.get("2027-01-04"));
  assert.equal(hoursFor(section, section.hours[0], "2027-05-15"), null);
  assert.deepEqual(section.notices.map(n => [n.from, n.to]), [["2026-12-19", "2027-01-03"]]);
  assert.match(section.visit.notes.join(" "), /725 kr\/timme.*743 kr\/timme/u);
  const end = parse(source, "2027-05-13");
  assert.ok(end.exceptions.some(row => row.from === "2027-05-14" && row.intervals.length));
  assert.ok(end.exceptions.every(row => row.to <= "2027-05-14"));
  assert.throws(() => parse(source.replace("14 maj 2027", "14 maj 2028"), "2026-12-12"), /Invalid Tibro spring/u);
  assert.throws(() => parse(source.replace("<h1>Varmbadhuset</h1>", "<h1>Badhuset</h1>"), "2026-12-12"), /Unrecognized Tibro/u);
});

test("Sala holiday Mondays require the current school edition and never spill to teaching swim", () => {
  const venue = byId("larkans-familjebad");
  const page = '<h1>Lärkans familjebad</h1><h2>Öppettider</h2><p><strong>Måndag:</strong><br>06.00-08.00 Motionssim<br>Obemannad.</p><p><strong>Tisdag-Söndag:</strong><br>11.00-18.00</p><p>Sista insläpp sker 30 minuter före stängning.</p><p><strong>Aftnar och helgdagar:</strong><br>Stängt på nyårsdagen, Kristi himmelsfärdsdag, midsommarafton och midsommardagen.<br>Övriga aftnar och helgdagar har vi öppet kl. 11.00-15.00<br><strong>Skollov:</strong><br>Vi öppnar kl. 11.00 alla dagar, även måndagar (kl. 11.00-15.00).</p>';
  const calendar = '<h1>Läsårstider</h1><h2>Läsårstider 2026/2027</h2><h3>Grundskola</h3><h4>Höstterminen 2026</h4><p><strong>Terminslut:</strong> Fredag 18 december</p><h4>Vårterminen 2027</h4><p><strong>Terminstart:</strong> Måndag 11 januari</p><h3>Gymnasium</h3><h4>Vårterminen 2027</h4><p><strong>Terminstart:</strong> Måndag 4 januari</p>';
  const parse = (html, previous, at = stamp) => parseRegistered(venue, page, undefined, "2026-12-12", at, undefined, previous, html).sections[0];
  const holidays = section => section.exceptions.filter(row => row.intervals?.some(i => i.note === "Skollov"));
  const valid = parse(calendar);
  assert.deepEqual(holidays(valid).map(row => [row.from, row.label, row.intervals[0].end]),
    ["2026-12-21", "2026-12-28", "2027-01-04"].flatMap(date =>
      [[date, "25-metersbassängen", 900], [date, "Insläpp", 870]]));
  assert.ok(valid.exceptions.some(row => row.from === "2027-01-01" && !row.intervals.length));
  assert.equal(holidays(parse(calendar.replace("Läsårstider 2026/2027", "Läsårstider 2025/2026"))).length, 0);
  assert.equal(holidays(parse(calendar.replace("Grundskola", "Förskola"))).length, 0);
  assert.equal(holidays(parse(undefined)).length, 0);
  const outage = parse(undefined, valid, "2026-12-12T11:35:36.368Z");
  assert.deepEqual(holidays(outage), holidays(valid));
  assert.equal(outage.sources.hours.checkedAt, stamp);
});

test("Sala bounds teaching and last entry by the published closure and never starts school-break swim before 11", () => {
  const venue = byId("larkans-familjebad");
  const page = '<h1>Lärkans familjebad</h1><h2>Öppettider</h2>' +
    '<p>Måndag:<br>06.00-08.00 Motionssim<br>Obemannad.</p>' +
    '<p>Tisdag-Torsdag:<br>12.00-18.00</p>' +
    '<p>Fredag:<br>06.00-08.00 Motionssim<br>Obemannad.<br>09.30-11.00 Seniorbad<br>12.00-17.00</p>' +
    '<p>Lördag-Söndag:<br>11.00-15.00</p>' +
    '<p>Sista insläpp sker 30 minuter före stängning.</p>' +
    '<p>Aftnar och helgdagar:<br>Stängt på nyårsdagen, Kristi himmelsfärdsdag, midsommarafton och midsommardagen.<br>' +
    'Övriga aftnar och helgdagar har vi öppet kl. 11.00-15.00<br>Skollov:<br>' +
    'Vi öppnar kl. 11.00 alla dagar, även måndagar (kl. 11.00-15.00).</p>';
  const calendar = '<h1>Läsårstider</h1><h2>Läsårstider 2026/2027</h2><h3>Grundskola</h3>' +
    '<h4>Höstterminen 2026</h4><p>Terminslut: Fredag 18 december</p>' +
    '<h4>Vårterminen 2027</h4><p>Terminstart: Måndag 11 januari</p>';
  const parse = (edition, prior, at = stamp) =>
    parseRegistered(venue, page, undefined, "2026-12-12", at, undefined, prior, edition).sections[0];
  const section = parse(calendar);
  const check = (day, target = section) => target.hours.map(group =>
    hoursFor(target, group, day).map(({ start, end }) => [start, end]));
  assert.deepEqual(check("2026-12-25"), [[[660, 900]], [[720, 900]], [[660, 870]]]);
  assert.deepEqual(check("2027-01-01"), [[], [], []]);
  assert.deepEqual(check("2027-01-08"), [[[660, 1020]], [[720, 1020]], [[660, 990]]]);
  assert.equal(check("2027-01-15")[0][0][0], 360);
  assert.deepEqual(check("2027-01-08", parse(undefined, section, "2026-12-12T12:06:00Z")), check("2027-01-08"));
});
