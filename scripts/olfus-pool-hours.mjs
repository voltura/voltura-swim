// Þorlákshöfn (Ölfus) — Sundlaug Þorlákshafnar.
// Source: https://www.olfus.is/is/thjonusta/tomstundastarf/sundlaug-thorlakshafnar
// Captured 2026-12-08 (search results; rendered text).
//
// Winter (1 Sep–31 May): weekdays 07:00–21:00, weekends 10:00–17:00.
// Summer (1 Jun–31 Aug): weekdays 07:00–21:00, weekends 10:00–18:00.
// Gym winter weekdays from 06:00, weekends 10:00–17:00 (not parsed).
// Confirmed by leika.is (last confirmed 14 Nov) and the municipal
// institutions table. Facilities: 25 m pool, 2 hot tubs, wading pool,
// 3 slides (Fossinn, Slangan, Drekinn), indoor pool with water play
// equipment (only 45 cm deep, very popular with the youngest), steam
// bath, 2 large changing rooms + 2 outdoor changing rooms, dedicated
// changing room. Address Hafnarbergi 41 (sundlaugar.is / Ferdalag write
// "Hafnarberg 41" — spelling differs), 815 Þorlákshöfn, phone 480 3890,
// sundlaug@olfus.is. Pool closed 9 Feb 2026 for pipe works, reopened
// 23 Feb 2026; indoor pool reopened 1 Dec 2026 (news 1 Dec 2026).
// Christmas — standing table on sundlaugar.is
// (https://sundlaugar.is/sundlaugasafn/thorlakshofn/, "Jól og áramót",
// whose winter/summer tables match the official page exactly):
// 23 Dec 07:00–15:00, 24 Dec 09:00–12:00, 25 Dec closed, 26 Dec closed,
// 31 Dec 09:00–12:00, 1 Jan closed. CONFLICT: the dated municipal
// notice of 22 Dec 2025 said 23 Dec 07:00–16:00 (and 27 Dec 09:00–12:00).
// The 2025 notice was that year's specific hours; the standing table is
// the best 2026 basis — but re-check mid-Dec, the 23 Dec close is the
// one figure in dispute. Easter 2026 (sundlaugar PDF): Skírdagur–Sat
// 10–17, Easter Day closed, Easter Mon 10–17; other red days 10:00–17:00,
// 17 Jun closed.
// Summer block is asserted parseable only (guard) — summer is outside
// the edition window.
//
// Validation status: asserted-lines pattern (see shared module) — the
// exact captured schedule lines must all be present verbatim in the
// fetched page text, else the parse throws. Heading levels / exact table
// markup NOT verified — validate against raw HTML on the Lenovo before
// wiring. Not wired into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, EDITION_END, EDITION_START,
  pageLines, regularHours, splitIntervals, weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const olfusHoursUrl = "https://www.olfus.is/is/thjonusta/tomstundastarf/sundlaug-thorlakshafnar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const olfusPools = {
  thorlakshofn: { url: olfusHoursUrl },
};

export const isOlfusPool = slug => Object.hasOwn(olfusPools, slug);

const WINTER_LINES = [
  "Mánudaga - föstudaga 07:00 - 21:00",
  "Laugardaga - sunnudaga 10:00 - 17:00",
];

// Summer guard only (see header).
const SUMMER_LINES = [
  "Mánudaga - föstudaga 07:00 - 21:00",
  "Laugardaga - sunnudaga 10:00 - 18:00",
];

// Christmas 2026, from the standing table (see header). 23 Dec close
// (15:00) conflicts with the 2025 dated notice (16:00) — re-check mid-Dec.
const CHRISTMAS = [
  ["2026-12-23", "07:00 - 15:00"],
  ["2026-12-24", "09:00 - 12:00"],
  ["2026-12-25", "Lokað"],
  ["2026-12-26", "Lokað"],
  ["2026-12-31", "09:00 - 12:00"],
  ["2027-01-01", "Lokað"],
];

function christmasExceptions(rows) {
  return rows.map(([day, value]) => ({
    from: day, to: day, kind: "swim",
    intervals: /^lokað$/iu.test(value) ? [] : splitIntervals(value),
  }));
}

export function parseOlfusPool(html, source, slug) {
  checkEdition(source);
  if (!isOlfusPool(slug)) throw new Error("Unknown Ölfus pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
  assertCapturedLines(lines, SUMMER_LINES);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES), EDITION_START, EDITION_END, source)],
    exceptions: christmasExceptions(CHRISTMAS),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function olfusVenuesForRefresh() {
  return Object.entries(olfusPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseOlfusPool(html, source, id),
  }));
}
