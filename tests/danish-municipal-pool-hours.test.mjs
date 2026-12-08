import assert from "node:assert/strict";
import test from "node:test";
import { esbjergPoolUrl, hjoerringPoolUrl, parseEsbjergPool, parseHjoerringPool, parseSonderborgPool, parseViborgPool, sonderborgPoolUrl, viborgPoolUrl } from "../scripts/danish-municipal-pool-hours.mjs";

const source = { url: "https://example.test/dk", checkedAt: "2026-12-08T17:00:00Z" };
// Sønderborg fixture matches the live page shape: Monday is NOT listed on
// the operator page, so no Monday line appears here. The parser must treat
// the missing Monday as closed.
const sonderborgHtml = `<main><h2>Humlehøj Svømmehal</h2><p>Tirsdag 06.00-07.45 og 14.00-20.00<br>Onsdag 14.00-16.30<br>Torsdag 06.00-07.45 og 14.00-21.30<br>Fredag 06.00-07.45 og 11.00-16.00<br>Lørdag 08.30-16.30<br>Søndag 09.00-13.00</p></main>`;
const esbjergHtml = `<main><h2>Svømmestadion Danmark</h2><p>Mandag - torsdag 06.00-21.00<br>Fredag 06.00-18.00<br>Lørdag - søndag 09.00-18.00</p></main>`;
// Hjørring fixture contains ONLY what the research actually captured
// (2026-12-08): morning swim Mon-Thu 06-08, Fri 06-10, Sat 07-09, and
// Thu 20-22 adult evening. No Sunday hours and no afternoon/evening hours
// for other days were captured — nothing else here is invented, and the
// parser must therefore refuse to publish from this fixture. A positive
// Hjørring test can only be added once the full timetable is captured
// on Lenovo.
const hjoerringHtml = `<main><h2>Vandhuset Hjørring</h2><p>Mandag 06.00-08.00<br>Tirsdag 06.00-08.00<br>Onsdag 06.00-08.00<br>Torsdag 06.00-08.00 og 20.00-22.00<br>Fredag 06.00-10.00<br>Lørdag 07.00-09.00</p></main>`;
const viborgHtml = `<main><h2>Viborg Svømmehal</h2><p>Mandag 10.00-20.00<br>Tirsdag - torsdag 06.00-21.00<br>Fredag 10.00-18.00<br>Lørdag - søndag 09.00-17.00</p></main>`;

test("Danish URL helpers map the four reviewed halls", () => {
  assert.equal(sonderborgPoolUrl("dk-humlehoej-svoemmehal"), "https://sonderborg.dk/kultur/svoemmehal/");
  assert.equal(esbjergPoolUrl("dk-svoemmestadion-danmark"), "https://svdk.dk/aabningstider-svdk/");
  assert.equal(hjoerringPoolUrl("dk-vandhuset-hjoerring"), "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser");
  assert.equal(viborgPoolUrl("dk-viborg-svoemmehal"), "https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/");
  assert.equal(sonderborgPoolUrl("dk-viborg-svoemmehal"), undefined);
});

test("Sønderborg parser treats a missing Monday as closed and applies the Christmas closure 24 Dec–1 Jan", () => {
  const { hours: [swim], exceptions } = parseSonderborgPool(sonderborgHtml, source, "dk-humlehoej-svoemmehal");
  assert.equal(swim.kind, "swim");
  assert.deepEqual(swim.week[0], []);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 465 }, { start: 840, end: 1200 }]);
  assert.deepEqual(swim.week[5], [{ start: 510, end: 990 }]);
  assert.equal(swim.validFrom, "2026-12-08");
  assert.equal(swim.validTo, "2027-01-31");
  assert.equal(exceptions.length, 9);
  assert.deepEqual(exceptions[0], { from: "2026-12-24", to: "2026-12-24", kind: "swim", intervals: [] });
  assert.deepEqual(exceptions.at(-1), { from: "2027-01-01", to: "2027-01-01", kind: "swim", intervals: [] });
});

test("Sønderborg parser throws if Monday hours appear on the page", () => {
  const mondayHours = sonderborgHtml.replace("<p>Tirsdag", "<p>Mandag 06.00-12.00<br>Tirsdag");
  assert.throws(() => parseSonderborgPool(mondayHours, source, "dk-humlehoej-svoemmehal"), /closed in the reviewed timetable/u);
  const mondayClosed = sonderborgHtml.replace("<p>Tirsdag", "<p>Mandag Lukket<br>Tirsdag");
  assert.deepEqual(parseSonderborgPool(mondayClosed, source, "dk-humlehoej-svoemmehal").hours[0].week[0], []);
});

test("Esbjerg parser handles weekday ranges and invents no Christmas exceptions", () => {
  const { hours: [swim], exceptions } = parseEsbjergPool(esbjergHtml, source, "dk-svoemmestadion-danmark");
  assert.deepEqual(swim.week[0], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[3], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[4], [{ start: 360, end: 1080 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 1080 }]);
  assert.deepEqual(exceptions, []);
});

test("Hjørring parser refuses to publish from the captured-only timetable", () => {
  // The fixture holds only the captured facts (morning swim + Thu evening);
  // the full timetable was not captured, so the parser must throw rather
  // than publish a partial week as if it were complete.
  assert.throws(() => parseHjoerringPool(hjoerringHtml, source, "dk-vandhuset-hjoerring"), /full timetable not yet captured/u);
});

test("Hjørring parser throws if the captured morning swim is contradicted", () => {
  const wrongMorning = hjoerringHtml.replace("Mandag 06.00-08.00", "Mandag 07.00-08.00");
  assert.throws(() => parseHjoerringPool(wrongMorning, source, "dk-vandhuset-hjoerring"), /morning swim does not match/u);
  const noThursdayEvening = hjoerringHtml.replace(" og 20.00-22.00", "");
  assert.throws(() => parseHjoerringPool(noThursdayEvening, source, "dk-vandhuset-hjoerring"), /Thursday adult evening missing/u);
});

test("Viborg parser applies the 24/25/31 Dec + 1 Jan closures", () => {
  const { hours: [swim], exceptions } = parseViborgPool(viborgHtml, source, "dk-viborg-svoemmehal");
  assert.deepEqual(swim.week[0], [{ start: 600, end: 1200 }]);
  assert.deepEqual(swim.week[1], [{ start: 360, end: 1260 }]);
  assert.deepEqual(swim.week[6], [{ start: 540, end: 1020 }]);
  assert.deepEqual(exceptions.map(item => item.from), ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);
  assert.ok(exceptions.every(item => item.intervals.length === 0));
});

test("Danish parsers fail closed on a changed page, a missing day, and an expired edition", () => {
  assert.throws(() => parseSonderborgPool("<main><p>Tirsdag 06.00-20.00</p></main>", source, "dk-humlehoej-svoemmehal"), /Missing Humlehøj timetable page/u);
  assert.throws(() => parseViborgPool(viborgHtml, source, "dk-svoemmestadion-danmark"), /Not a Viborg Svømmehal pool/u);
  const missingDay = viborgHtml.replace("<br>Fredag 10.00-18.00", "");
  assert.throws(() => parseViborgPool(missingDay, source, "dk-viborg-svoemmehal"), /incomplete/u);
  const late = { ...source, checkedAt: "2027-02-01T10:00:00Z" };
  assert.throws(() => parseEsbjergPool(esbjergHtml, late, "dk-svoemmestadion-danmark"), /needs review for the next edition/u);
});
