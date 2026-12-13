import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { hoursFor } from "../src/availability.ts";
import { collectArenaSkovdeAquaSchedule, parseRegistered } from "../scripts/registered.mjs";

const parts = venues.filter(venue => venue.format === "datedArenaSkovde");
const project = "<main><p>Viktiga datum:</p><p>2 november 2026: Fas 1 inleds<br>" +
  "22 februari 2027: Hela Arena Skövde Bad stänger för renovering<br>" +
  "November 2027: Anläggningen, förutom motionsbassäng, beräknas kunna öppna igen<br>" +
  "Oktober 2028: Motionsbassängen beräknas kunna öppna</p>" +
  "<p>Hela anläggningen, med undantag för motionsbassängen, beräknas kunna öppna igen i mitten av november 2027.</p>" +
  "<p>Arbetet med motionsbassängen beräknas pågå till slutet av oktober 2028.</p></main>";
const today = "2027-02-21", mark = today + "T02:25:00Z";
const row = (weekday, date) => `<li class="week-day-list"><i class="day">${weekday}</i><i class="short-date">${date}</i><i class="time">09:00-17:00</i></li>`;
const calendar = '<main><h2>Öppettider</h2><ol class="week-list">' +
  row("söndag", "21 februari") + row("måndag", "22 februari") + "</ol></main>";

test("Arena Skövde honors its exact closure without converting a renovation estimate into a reopening", () => {
  assert.equal(parts.length, 4);
  for (const venue of parts) {
    const section = parseRegistered(venue, calendar, undefined, today, mark, project).sections[0];
    const expected = venue.groups[0].poolKind === "lap" ? "slutet av oktober 2028" : "mitten av november 2027";
    assert.deepEqual(section.closure, { from: "2027-02-22",
      text: `Stängt för renovering. Preliminär öppning: ${expected}.`, url: venue.exceptionsUrl });
    assert.deepEqual(hoursFor(section, section.hours[0], today), [{ start: 540, end: 1020 }]);
    assert.deepEqual(hoursFor(section, section.hours[0], "2027-02-22"), []);
    assert.deepEqual(section.exceptions.map(row => row.from), [today]);
    const afterEstimate = "2028-11-03";
    const stillClosed = parseRegistered(venue, "", undefined, afterEstimate, afterEstimate + "T02:25Z", project).sections[0];
    assert.deepEqual(stillClosed.closure, section.closure);
    const outage = parseRegistered(venue, calendar, undefined, today, mark, undefined, section).sections[0];
    assert.deepEqual(outage.closure, section.closure);
    assert.deepEqual(outage.sources.status, section.sources.status);
    const legacy = { ...section, closure: { ...section.closure,
      text: "Stängt för renovering", to: venue.groups[0].poolKind === "lap" ? "2028-09-30" : "2027-10-31" } };
    const oldOutage = parseRegistered(venue, "", undefined, afterEstimate, afterEstimate + "T02:25Z",
      undefined, legacy).sections[0];
    assert.equal(oldOutage.closure.to, undefined);
    assert.deepEqual(oldOutage.sources.status, section.sources.status);
    assert.throws(() => parseRegistered(venue, calendar, undefined, today, mark,
      "<main><p>Arena Skövde</p></main>", section), /renovation update/iu);
  }
});

test("Aqua Vitalis keeps its own dated sessions out of public swimming hours", async () => {
  const url = "https://www.arenaskovde.se/aqua-vitalis/";
  const link = '<a href="https://arenaskovde.actorsmartbook.se/?cg=2">Köp entré Aqua Vitalis</a>';
  const swimHours = [{ label: "Upplevelsebad", week: Array(7).fill([]) }];
  const stamp = "2026-12-24T05:30:00Z";
  const date = "2026-12-24";
  const html = '<main>' + link + '<h2>Öppettider</h2><ol class="week-list">' +
    row("torsdag", "24 december").replace("09:00-17:00", "08:00-12:00") +
    row("fredag", "25 december").replace("09:00-17:00", "12:00-18:00") +
    row("lördag", "26 december").replace("09:00-17:00", "<span>10:00-14:00</span><span>15:00-19:00</span>") +
    "</ol></main>";
  const attempt = async (label, read) => {
    assert.equal(label, url);
    try { return await read(); } catch { return undefined; }
  };
  const make = () => ({ hours: swimHours, schedules: [{ title: "Ordinarie källänk", url: "https://www.arenaskovde.se/" }] });
  const clean = make();
  await collectArenaSkovdeAquaSchedule(clean, undefined, date, stamp, async address => {
    assert.equal(address, url);
    return html;
  }, attempt);
  assert.equal(clean.hours, swimHours);
  assert.equal(clean.schedules[0].title, "Ordinarie källänk");
  const extra = clean.schedules[1];
  assert.equal(extra.checkedAt, stamp);
  assert.deepEqual(extra.windows.map(({ date, start, end, publicLanes }) => [date, start, end, publicLanes]), [
    ["2026-12-24", 480, 720, null], ["2026-12-25", 720, 1080, null],
    ["2026-12-26", 600, 840, null], ["2026-12-26", 900, 1140, null],
  ]);
  const wrongPage = make();
  await collectArenaSkovdeAquaSchedule(wrongPage, undefined, date, stamp, async () => html.replace(link, ""), attempt);
  assert.equal(wrongPage.schedules.length, 1);
  const outage = { ...make(), closure: { from: "2026-12-26" } };
  await collectArenaSkovdeAquaSchedule(outage, clean, date, "2026-12-24T06:00:00Z",
    async () => { throw Error("Source unavailable"); }, attempt);
  assert.equal(outage.schedules[1].checkedAt, stamp);
  assert.deepEqual(outage.schedules[1].windows.map(window => window.date), [date, "2026-12-25"]);
  const closed = { ...make(), closure: { from: date } };
  let fetched = false;
  await collectArenaSkovdeAquaSchedule(closed, clean, date, stamp, async () => { fetched = true; return html; }, attempt);
  assert.equal(fetched, false);
  assert.equal(closed.schedules.length, 1);
});
