import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  elementLines, findHeadings, holidayName, icelandInterval, interval,
  normalized, parseDayValuePairs, parseWeekdayLine, readTables,
  regularHours, requireSeasonLabel, sectionElements, splitIntervals,
  unconfirmedExceptions, weekdayIndexes,
} from "../scripts/iceland-pool-hours-shared.mjs";

test("interval accepts HH:MM, integer hours, til and dashes", () => {
  assert.deepEqual(interval("06:30-22:00"), { start: 390, end: 1320 });
  assert.deepEqual(interval("7-8"), { start: 420, end: 480 });
  assert.deepEqual(interval("06:30 til 22:00"), { start: 390, end: 1320 });
  assert.deepEqual(interval("06:30 – 22:00"), { start: 390, end: 1320 });
  assert.deepEqual(interval("6.45 - 21.00"), { start: 405, end: 1260 });
});

test("interval throws on bad ranges", () => {
  assert.throws(() => interval("22:00-06:30"), /Invalid/);
  assert.throws(() => interval("06:30"), /Unrecognised/);
  assert.throws(() => interval("06:60-22:00"), /Unrecognised/);
});

test("splitIntervals splits og/comma ranges and rejects overlap", () => {
  assert.deepEqual(splitIntervals("7-8 og 16-21"), [{ start: 420, end: 480 }, { start: 960, end: 1260 }]);
  assert.deepEqual(splitIntervals("06:45 - 08:00 og 18:00 - 21:00"), [{ start: 405, end: 480 }, { start: 1080, end: 1260 }]);
  assert.throws(() => splitIntervals("7-12 og 10-21"), /Overlapping/);
  assert.throws(() => splitIntervals("21-16"), /Invalid/);
});

test("icelandInterval treats Lokað case-insensitively", () => {
  assert.deepEqual(icelandInterval("Lokað"), []);
  assert.deepEqual(icelandInterval("LOKAÐ"), []);
  assert.deepEqual(icelandInterval("Lokað (Closed)"), []);
  assert.deepEqual(icelandInterval("09:00-12:00"), [{ start: 540, end: 720 }]);
});

test("weekdayIndexes handles groups, ranges and lists", () => {
  assert.deepEqual(weekdayIndexes("Virka daga"), [0, 1, 2, 3, 4]);
  assert.deepEqual(weekdayIndexes("Virkir dagar"), [0, 1, 2, 3, 4]);
  assert.deepEqual(weekdayIndexes("Helgar"), [5, 6]);
  assert.deepEqual(weekdayIndexes("Alla daga"), [0, 1, 2, 3, 4, 5, 6]);
  assert.deepEqual(weekdayIndexes("Mánudaga - föstudaga"), [0, 1, 2, 3, 4]);
  assert.deepEqual(weekdayIndexes("Mán.-fim."), [0, 1, 2, 3]);
  assert.deepEqual(weekdayIndexes("Laugardaga og sunnudaga"), [5, 6]);
  assert.deepEqual(weekdayIndexes("Þriðjudagur"), [1]);
  assert.throws(() => weekdayIndexes("Hvítasunnudagur"), /Unexpected/);
});

test("parseWeekdayLine handles times, Lokað and closed-day phrases", () => {
  assert.deepEqual(parseWeekdayLine("Mánudaga – föstudaga: 06:45 – 21:00"),
    { indexes: [0, 1, 2, 3, 4], slots: [{ start: 405, end: 1260 }] });
  assert.deepEqual(parseWeekdayLine("Laugardaga: Lokað"), { indexes: [5], slots: [] });
  assert.deepEqual(parseWeekdayLine("Lokað á sunnudögum"), { indexes: [6], slots: [] });
  assert.deepEqual(parseWeekdayLine("Mánudagur: 7-8 og 16-21"),
    { indexes: [0], slots: [{ start: 420, end: 480 }, { start: 960, end: 1260 }] });
  assert.deepEqual(parseWeekdayLine("Virka daga: kl. 7:00 - 20:15"),
    { indexes: [0, 1, 2, 3, 4], slots: [{ start: 420, end: 1215 }] });
  assert.throws(() => parseWeekdayLine("Mánudagur: opið"), /No opening time/);
});

test("parseDayValuePairs parses comma/space-separated pairs incl. Lokað", () => {
  const pairs = parseDayValuePairs("Mánudagur: Lokað, Þriðjudagur: 14-20, Miðvikudagur: 14-20");
  assert.deepEqual(pairs.get(0), []);
  assert.deepEqual(pairs.get(1), [{ start: 840, end: 1200 }]);
  assert.deepEqual(pairs.get(2), [{ start: 840, end: 1200 }]);
  const summary = parseDayValuePairs("Opnunartími mán.- fim.: 06:30 - 22:00 föstudaga: 06:30 - 19:00 laug. - sun: 09:00 - 18:00", "Opnunartími");
  assert.equal(summary.size, 7);
  assert.deepEqual(summary.get(4), [{ start: 390, end: 1140 }]);
  assert.deepEqual(summary.get(6), [{ start: 540, end: 1080 }]);
});

test("parseDayValuePairs parses group labels (Virka daga, Helgar)", () => {
  const pairs = parseDayValuePairs("Virka daga: 06:30 til 22:00 Laugardaga: 08:00 til 18:00 Sunnudaga: 08:00 til 18:00");
  assert.equal(pairs.size, 7);
  assert.deepEqual(pairs.get(0), [{ start: 390, end: 1320 }]);
  assert.deepEqual(pairs.get(5), [{ start: 480, end: 1080 }]);
  const summer = parseDayValuePairs("Virkir dagar: 10-20 Helgar: 10-17");
  assert.equal(summer.size, 7);
  assert.deepEqual(summer.get(6), [{ start: 600, end: 1020 }]);
  const redDays = parseDayValuePairs("Virka daga: 8-21 Helgar og rauðir dagar: 10-18");
  assert.equal(redDays.size, 7);
  assert.deepEqual(redDays.get(5), [{ start: 600, end: 1080 }]);
});

test("parseDayValuePairs throws on duplicates and leftovers", () => {
  assert.throws(() => parseDayValuePairs("Mánudagur: 7-8, Mánudagur: 9-10"), /Duplicate/);
  assert.throws(() => parseDayValuePairs("Mánudagur: 7-8, opið í dag"), /Unparsed/);
  assert.throws(() => parseDayValuePairs("engar upplýsingar"), /No .* pairs/);
});

test("buildWeek requires exactly 7 days, no duplicates", () => {
  const week = buildWeek([{ indexes: [0, 1, 2, 3, 4], slots: [{ start: 420, end: 480 }] }, { indexes: [5, 6], slots: [] }]);
  assert.equal(week.length, 7);
  assert.throws(() => buildWeek([{ indexes: [0], slots: [] }]), /Incomplete/);
  assert.throws(() => buildWeek([{ indexes: [0], slots: [] }, { indexes: [0], slots: [] }]), /Duplicate/);
});

test("requireSeasonLabel accepts listed variants only", () => {
  assert.equal(requireSeasonLabel("Vetraropnun 24. ágúst til 31. maí", ["Vetraropnun 24. ágúst til 31. maí"]), "Vetraropnun 24. ágúst til 31. maí");
  assert.throws(() => requireSeasonLabel("Vetraropnun 1. sept til 31. maí", ["Vetraropnun 24. ágúst til 31. maí"]), /Unexpected/);
});

test("checkEdition enforces the edition window", () => {
  assert.equal(checkEdition({ checkedAt: "2026-12-08T10:00:00Z" }), "2026-12-08");
  assert.equal(checkEdition({ checkedAt: "2027-01-31T10:00:00Z" }), "2027-01-31");
  assert.throws(() => checkEdition({ checkedAt: "2027-02-01T10:00:00Z" }), /next edition/);
  assert.throws(() => checkEdition({ checkedAt: "2026-12-07T10:00:00Z" }), /next edition/);
  assert.equal(EDITION_START, "2026-12-08");
  assert.equal(EDITION_END, "2027-01-31");
});

test("unconfirmedExceptions covers exactly the six Christmas dates", () => {
  const exceptions = unconfirmedExceptions();
  assert.deepEqual(exceptions.map(exception => exception.from), CHRISTMAS_DATES);
  assert.ok(exceptions.every(exception => exception.unconfirmed === true && exception.kind === "swim"));
});

test("holidayName accepts known holidays and rejects others", () => {
  assert.equal(holidayName("Þorláksmessa"), "Þorláksmessa");
  assert.equal(holidayName("Aðfangadagur, 24. desember"), "Aðfangadagur");
  assert.throws(() => holidayName("Sundlaugardagur"), /Unknown/);
});

test("regularHours shape", () => {
  const hours = regularHours("Vetraropnun", "swim", [[{ start: 420, end: 480 }]], "2026-12-08", "2027-01-31", { url: "https://example.is/", checkedAt: "2026-12-08T00:00:00Z" });
  assert.equal(hours.kind, "swim");
  assert.deepEqual(hours.notes, []);
});

test("cheerio section helpers read headings, lines and tables", () => {
  const $ = load(`<main><h2>Opnunartímar</h2><p>Mánudaga: 7-8</p><table><tr><th>Vetraropnun</th></tr><tr><td>Mánudaga</td><td>7-8</td></tr></table><h2>Næsti hluti</h2><p>eftir</p></main>`);
  const headings = findHeadings($, "Opnunartímar");
  assert.equal(headings.length, 1);
  const elements = sectionElements($, headings[0]);
  assert.equal(elements.length, 2);
  const lines = elementLines($, elements);
  assert.deepEqual(lines, ["Mánudaga: 7-8", "Vetraropnun", "Mánudaga | 7-8"]);
  const tables = readTables($, elements);
  assert.deepEqual(tables, [[["Vetraropnun"], ["Mánudaga", "7-8"]]]);
  assert.equal(normalized("  a   b\n c "), "a b c");
});
