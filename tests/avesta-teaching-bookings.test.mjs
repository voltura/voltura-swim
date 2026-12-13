import assert from "node:assert/strict";
import test from "node:test";
import { load } from "cheerio";
import { applyAvestaTeachingBooking } from "../scripts/avesta-teaching-bookings.mjs";
import { hoursFor } from "../src/availability.ts";

const page = '<link rel="canonical" href="https://avesta.se/gora-och-uppleva/metropoolen/"><h1>Metropoolen</h1>'
  + '<div class="page-content-main"><p>Fredag 18/12 så blir undervisningsbassängen upptagen mellan 13:00-16:40 för extra verksamhet.</p></div>'
  + '<div class="publishinginfo">Senast granskad <strong>11 december 2026</strong>.</div>';
const teaching = { kind: "swim", label: "Undervisningsbassängen", week: Array.from({ length: 7 }, () => [
  { start: 360, end: 480, note: "1,8 m" }, { start: 480, end: 540, note: "1,25–1,40 m" },
  { start: 840, end: 1200, note: "0,85 m lek" },
]) };
const general = { kind: "swim", label: "Badhuset", week: Array.from({ length: 7 }, () => [{ start: 360, end: 1260 }]) };
const fresh = () => ({ hours: [general, teaching], exceptions: [], notices: [] });

test("Avesta clips only the booked teaching pool's afternoon swim", () => {
  const section = fresh();
  applyAvestaTeachingBooking(load(page), section, undefined, "2026-12-13");
  assert.deepEqual(hoursFor(section, teaching, "2026-12-18"), [
    { start: 360, end: 480, note: "1,8 m" }, { start: 480, end: 540, note: "1,25–1,40 m" }, { start: 1000, end: 1200, note: "0,85 m lek" },
  ]);
  assert.deepEqual(hoursFor(section, general, "2026-12-18"), [{ start: 360, end: 1260 }]);
  assert.deepEqual(hoursFor(section, teaching, "2026-12-19"), teaching.week[5]);
  assert.equal(section.notices[0].from, "2026-12-18");
  const retry = fresh();
  applyAvestaTeachingBooking(load(page.replace("Fredag", "Torsdag")), retry, section, "2026-12-14");
  assert.deepEqual(retry.exceptions, section.exceptions);
  const expired = fresh();
  applyAvestaTeachingBooking(load(page), expired, section, "2026-12-19");
  assert.equal(expired.exceptions.length, 0);
});
