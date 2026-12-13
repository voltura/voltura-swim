import assert from "node:assert/strict";
import test from "node:test";
import venues from "../data/registered-venues.json" with { type: "json" };
import { campRipanPdfWeek, fetchCampRipanHours } from "../scripts/camp-ripan-spa-hours.mjs";
import { parseRegistered } from "../scripts/registered.mjs";
import { hoursFor } from "../src/availability.ts";

const winter = "https://ripan.se/wp-content/uploads/2026/12/A4_Oppettider_Vinter_2026_2027_WEBB.pdf";
const fall = "https://ripan.se/wp-content/uploads/2026/11/A4_Oppettider_Host_2_2026_WEBB.pdf";
const item = (str, x, y) => ({ str, transform: [1, 0, 0, 1, x, y] });
const winterItems = [
  item("D e c e m b e r 1 4 2 0 2 6 – M a r c h 1 4 2 0 2 7", 127, 621),
  item("AURORA SPA", 319, 384), item("D a g l i g e n / D a i l y", 319, 361),
  item("1 4 . 0 0 – 2 2 . 0 0", 447, 359), item("B a r n / C h i l d r e n", 319, 342),
  item("1 4 . 0 0 – 1 8 . 0 0", 446, 341), item("Dagligen/Daily", 319, 428),
  item("10.00–18.00", 445, 428), item("Dagligen/Daily", 320, 231), item("14.00–23.00", 450, 231),
];
const fallItems = [
  item("November 2 – December 13", 131, 602), item("Aurora Spa", 315, 452),
  item("Sön – tors/Sun – Thu", 315, 432), item("16.00–20.00", 429, 432),
  item("Barn/Children", 315, 415), item("16.00–18.00", 429, 415),
  item("Fre – lör/Fri – Sat", 315, 389), item("16.00–22.00", 428, 388),
  item("Barn/Children", 315, 373), item("16.00–18.00", 428, 373),
];
const v = venues.find(v => v.id === "camp-ripan-aurora-spa");
const stamp = "2026-12-13T05:30:00Z";

test("Camp Ripan reads the exact spa column and expires both Camp Ripan editions", () => {
  const schedules = [campRipanPdfWeek(fallItems, fall), campRipanPdfWeek(winterItems, winter)];
  const read = today => parseRegistered(v, { schedules }, undefined, today, stamp).sections[0];
  const first = read("2026-12-13");
  const second = read("2026-12-14");
  assert.deepEqual(first.hours.map(h => h.source.url), [fall, winter]);
  assert.deepEqual(hoursFor(first, first.hours[0], "2026-12-13"), [{ start: 960, end: 1200 }]);
  assert.deepEqual(first.hours[0].week[4], [{ start: 960, end: 1320 }]);
  assert.deepEqual(hoursFor(first, first.hours[0], "2026-12-14"), null);
  assert.deepEqual(hoursFor(second, second.hours[0], "2026-12-14"), [{ start: 840, end: 1320 }]);
  assert.equal(second.reservationOnly, undefined);
  assert.deepEqual(second.hours[0].notes, ["Barntid: 14:00–18:00. Förbokning rekommenderas. Drop-in i mån av plats."]);
  assert.deepEqual(read("2027-03-15").hours, []);
  assert.equal(read("2027-03-15").sources.hours.checkedAt, "");
});

test("Camp Ripan rejects missing, ambiguous or non-spa rows and unrelated day-guest proof", async () => {
  assert.throws(() => campRipanPdfWeek(winterItems, fall), /printed dates/u);
  assert.throws(() => campRipanPdfWeek(winterItems.filter(i => !i.str.startsWith("1 4 . 0 0 – 2 2")), winter), /spa time/u);
  assert.throws(() => campRipanPdfWeek(winterItems.concat(item("14.00–23.00", 447, 361)), winter), /ambiguous/u);
  assert.throws(() => campRipanPdfWeek(winterItems.concat(item("AURORA SPA", 319, 384)), winter), /spa column/u);
  await assert.rejects(() => fetchCampRipanHours(v.url, "2026-12-14", async () =>
    `<link rel="canonical" href="${v.url}"><main><h3>Pris för boende gäster</h3></main>`), /public day admission/u);
});
