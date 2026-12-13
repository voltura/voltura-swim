import test from "node:test";
import assert from "node:assert/strict";
import { collectLeksandRelaxDetails, leksandRelaxHolidays, leksandRelaxUrl } from "../scripts/leksand-relax-hours.mjs";

const day = "2026-12-13", at = day + "T13:40:00Z";
const html = '<link rel="canonical" href="/uppleva-och-gora/leksandshallen/relaxavdelning"><meta name="rek:moddate" content="2026-12-11T10:33:01.000Z">'
  + '<main><h1>Relaxavdelning</h1><div class="sv-text-portlet-content"><h2 id="h-Relaxavdelningensoppettider">Relaxavdelningens öppettider</h2>'
  + '<p>Relax och ombyte: Måndag-torsdag till 21.00.</p><p>Avvikande öppettider:</p>'
  + '<p>Onsdag 23 december 6.00-17.00</p><p>Julafton 24 december 9.00-13.00</p><p>Juldagen 25 december Stängt</p>'
  + '<p>Onsdag 30 december 6.00-17.00</p><p>Nyårsafton 31 december Stängt</p><p>Nyårsdagen 1 januari Stängt</p>'
  + '<p>Onsdag 6 jaunari 10.00-15.00</p></div><p>Unrelated pool 08.00-22.00</p></main>';
const online = async (url, read) => { assert.equal(url, leksandRelaxUrl); try { return await read(); } catch { return undefined; } };
const fixture = () => ({ schedules: [], visit: { notes: ["Ordinarie motionssim."], links: [] }, hours: [], exceptions: [] });

test("Leksand reports exact Relax dates in details without changing swimming or reception", async () => {
  const section = fixture();
  await collectLeksandRelaxDetails(section, undefined, day, at, async () => html, online);
  assert.deepEqual(section.hours, []);
  assert.deepEqual(section.exceptions, []);
  const [detail] = section.schedules;
  assert.equal(detail.checkedAt, at);
  assert.deepEqual(detail.windows.map(w => [w.date, w.start, w.end, w.publicLanes]), [
    ["2026-12-23", 360, 1020, null], ["2026-12-24", 540, 780, null],
    ["2026-12-30", 360, 1020, null], ["2027-01-06", 600, 900, null],
  ]);
  assert.equal(section.visit.notes[1], "Relaxavdelningen stängd: 25/12, 31/12, 1/1.");
  assert.equal(leksandRelaxHolidays(html, "2027-03-01"), null);
});

test("Leksand rejects incompatible weekday/date and preserves only prior bounded detail when the source fails", async () => {
  assert.throws(() => leksandRelaxHolidays(html.replace("Onsdag 6 jaunari", "Tisdag 6 jaunari"), day), /Conflicting/u);
  assert.throws(() => leksandRelaxHolidays(html.replace("Onsdag 6 jaunari", "Onsdag 7 jaunari"), day), /Unexpected/u);
  const old = fixture(), current = fixture();
  await collectLeksandRelaxDetails(old, undefined, day, at, async () => html, online);
  await collectLeksandRelaxDetails(current, old, "2026-12-14", "2026-12-14T12:30:00Z", async () => { throw Error("offline"); }, online);
  assert.deepEqual(current.schedules, old.schedules);
  assert.deepEqual(current.visit.notes, old.visit.notes);
  const expired = fixture();
  await collectLeksandRelaxDetails(expired, old, "2027-01-07", "2027-01-07T12:30:00Z", async () => { throw Error("offline"); }, online);
  assert.deepEqual(expired.schedules, []);
  assert.deepEqual(expired.visit.notes, ["Ordinarie motionssim."]);
});
