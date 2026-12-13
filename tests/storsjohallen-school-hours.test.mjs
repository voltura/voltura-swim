import test from "node:test";
import assert from "node:assert/strict";
import { collectStorsjohallenBreaks, storsjohallenBreaks, storsjohallenSchoolCalendar } from "../scripts/storsjohallen-school-hours.mjs";

const date = "2026-12-13", stamp = date + "T12:00:00Z";
const site = '<link rel="canonical" href="https://www.storsjohallen.se/sida/storsjohallen/oppettiderpriser.4.f60a3e617a56bfaa633180.html">'
  + '<main><h1>Öppettider, priser</h1><p>Under skolornas lovveckor är det dock öppettider och entrépriser till Aquarean som gäller.</p>'
  + '<p>Under lov- och helgdagar gäller motionssim morgon och kväll. Passen måndag–torsdag klockan 10–15 och fredag klockan 10–14 utgår då.</p></main>';
const calendar = '<link rel="canonical" href="' + storsjohallenSchoolCalendar + '"><main><h1>Läsårstider och lov</h1>'
  + '<p>Jullov: 2026-12-21–2027-01-08</p><p>Jullov: 2026-12-21–2027-01-08</p></main>';
const swim = (label, week) => ({ kind: "swim", label, week });
const minutes = (start, end) => ({ start, end });
const midday = minutes(600, 900), evening = minutes(1200, 1260), early = minutes(375, 480);
const lap = "Motionssim", toddler = "Djungelpool (separata tider)", main = "Simhall och upplevelsebad";
const candidate = () => ({ hours: [
  swim(lap, [[midday, evening], [early, midday, evening], [early, midday, evening], [early, midday, evening], [minutes(600, 840)], [], []]),
  swim(toddler, [[midday], [midday], [midday], [midday], [midday], [], []]),
  swim(main, [[], [minutes(900, 1140)], [minutes(900, 1140)], [minutes(900, 1140)], [minutes(900, 1140)], [], []]),
], exceptions: [], sources: {} });
const use = async (url, fn) => { assert.equal(url, storsjohallenSchoolCalendar); try { return await fn(); } catch { return undefined; } };
const lookup = (section, d, label) => section.exceptions.find(row => row.from === d && row.label === label)?.intervals;

test("Storsjöhallen removes only cancelled lap and separate toddler sessions", async () => {
  const section = candidate();
  const literalClosure = { from: "2026-12-24", to: "2026-12-24", label: lap, kind: "swim", intervals: [] };
  section.exceptions.push(literalClosure);
  await collectStorsjohallenBreaks(section, undefined, site, date, stamp, async () => calendar, use);
  assert.deepEqual(lookup(section, "2026-12-21", lap), [evening]);
  assert.deepEqual(lookup(section, "2026-12-22", lap), [early, evening]);
  assert.deepEqual(lookup(section, "2026-12-24", lap), []);
  assert.equal(section.exceptions.filter(x => x.label === lap && x.from === "2026-12-24").length, 1);
  assert.deepEqual(lookup(section, "2026-12-25", lap), []);
  assert.deepEqual(lookup(section, "2027-01-08", toddler), []);
  assert.equal(lookup(section, "2026-12-22", main), undefined);
  assert.equal(lookup(section, "2027-01-11", lap), undefined);
  assert.deepEqual(section.sources.status, { url: storsjohallenSchoolCalendar, checkedAt: stamp });
});

test("Storsjöhallen retains dated evidence without restamping on bad sources", async () => {
  const first = candidate();
  await collectStorsjohallenBreaks(first, undefined, site, date, stamp, async () => calendar, use);
  const next = candidate();
  await collectStorsjohallenBreaks(next, first, site, "2026-12-22", "2026-12-22T13:00:00Z", async () => { throw Error("offline"); }, use);
  assert.equal(next.exceptions.some(row => row.from < "2026-12-22"), false);
  assert.deepEqual(lookup(next, "2026-12-22", lap), [early, evening]);
  assert.deepEqual(next.sources.status, first.sources.status);
  const wrongVenue = candidate();
  await collectStorsjohallenBreaks(wrongVenue, undefined, site.replace("www.storsjohallen.se", "www.umea.se"), date, stamp, async () => calendar, use);
  assert.equal(wrongVenue.exceptions.length, 0);
  assert.throws(() => storsjohallenBreaks(calendar.replace("2027-01-08</p></main>", "2027-01-09</p></main>"), date), /Conflicting/u);
});

