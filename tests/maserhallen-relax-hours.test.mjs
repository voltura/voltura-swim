import test from "node:test";
import assert from "node:assert/strict";
import { collectMaserhallenRelaxDetails, maserhallenRelaxHolidayUrl, parseMaserhallenRelaxHoliday } from "../scripts/maserhallen-relax-hours.mjs";

const day = "2026-12-13", at = day + "T13:40:00Z";
const regular = "https://www.maserhallen.se/infor-besoket/oppettider";
const fixture = '<a href="' + maserhallenRelaxHolidayUrl + '">Vinter</a><link rel="canonical" href="' + regular + '">'
  + '<main><h2 id="h-Relax">Relax</h2><p>Måndag 09.00-13.00</p></main>';
const html = '<link rel="canonical" href="' + new URL(maserhallenRelaxHolidayUrl).pathname + '">'
  + '<main><h2>Bad</h2><p>25/12 Juldagen STÄNGT</p><p>1/1 Nyårsdagen STÄNGT</p>'
  + '<h2 id="h-Relax">Relax</h2><p>21/12 Måndag: 09.00-13.00</p><p>23/12 Onsdag: 09.00-13.00</p>'
  + '<p>24/12 Julafton: 08.00-12.00</p><p>31/12 Nårsaftonafton: 08.00-12.00</p><p>2/1 Lördag 10.00-17.00</p>'
  + '<p>3/1 Söndag: 10.00-17.00</p><p>Bowling Länk till annan webbplats.</p></main>';
const use = async (url, read) => { assert.ok([regular, maserhallenRelaxHolidayUrl].includes(url)); try { return await read(); } catch { return undefined; } };
const example = () => ({ schedules: [], hours: [{ label: "Bad" }], exceptions: [] });
const get = async url => url === regular ? fixture : html;

test("Maserhallen Relax holiday details use verified weekdays and ignore neighbouring pool closures", async () => {
  const section = example();
  await collectMaserhallenRelaxDetails(section, undefined, day, at, get, use);
  const [detail] = section.schedules;
  assert.equal(detail.checkedAt, at);
  assert.deepEqual(detail.windows.map(w => [w.date, w.start, w.end, w.publicLanes]), [
    ["2026-12-21", 540, 780, null], ["2026-12-23", 540, 780, null], ["2026-12-24", 480, 720, null],
    ["2026-12-31", 480, 720, null], ["2027-01-02", 600, 1020, null], ["2027-01-03", 600, 1020, null],
  ]);
  assert.deepEqual(section.hours, [{ label: "Bad" }]);
  assert.deepEqual(section.exceptions, []);
  assert.equal(parseMaserhallenRelaxHoliday(html.replace("23/12 Onsdag", "23/12 Fredag"), day), undefined);
  assert.equal(parseMaserhallenRelaxHoliday(html, "2027-03-01"), null);
});

test("Maserhallen Relax retains the separate last-good programme only while its source is valid", async () => {
  const old = example(), current = example();
  await collectMaserhallenRelaxDetails(old, undefined, day, at, get, use);
  await collectMaserhallenRelaxDetails(current, old, "2026-12-14", "2026-12-14T13:40:00Z",
    async url => { if (url === regular) return fixture; throw Error("offline"); }, use);
  assert.deepEqual(current.schedules, old.schedules);
  const unlinked = example();
  await collectMaserhallenRelaxDetails(unlinked, old, day, at, async () => fixture.replace("href=\"" + maserhallenRelaxHolidayUrl, "href=\"https://swim.voltura.se"), use);
  assert.deepEqual(unlinked.schedules, []);
});
