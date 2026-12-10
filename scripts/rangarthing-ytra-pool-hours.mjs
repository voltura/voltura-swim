// Rangárþing ytra — Hellu + Laugaland.
// Sources:
//   https://www.ry.is/is/frettir/vetraropnun-hefst-i-dag (news 18 Aug 2026)
//   https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-laugalandi
// Captured 2026-12-08 (search results + round-1 research; rendered text).
// Raw-HTML validated 2026-12-09: the live pages do NOT carry the
// per-day lines captured earlier. Hellu winter is one news line
// ("Virka daga: 06:30 - 21:00 Helgar: 10:00 - 16:00"); Laugaland
// lists only its open days under "Vetraropnun 2026-2027" /
// "Sumaropnun 2026" headings. The parsers below match the raw HTML.
//
// Hellu winter 2026–27 from 29 Aug 2026: weekdays 06:30–21:00, winter
// weekends 10:00–16:00, summer weekends 10:00–19:00. Facilities: 25×11 m
// competition-legal, 5 hot tubs (1 massage, 2 hot, 2 wading pools),
// 3 slides (2 large, 1 small), steam bath, sunbathing area, sports hall;
// phone 488-7040, sport@ry.is. Holiday rules (official): closed 25/26 Dec
// + 1 Jan; other red days 10:00–16:00; 24/31 Dec if weekday 06:30–11:00.
// So 2026: 23 Dec normal weekday (no exception), 24 Dec 06:30–11:00,
// 25 Dec closed, 26 Dec closed, 31 Dec 06:30–11:00, 1 Jan closed.
// Hours.is listing for Hellu (weekdays 09:00–15:00) is wrong — ignore.
// Laugaland winter 2026–27: Tue + Thu 15:00–19:00 ONLY, all other days
// closed (news 18 Aug 2026 confirms; sundlaugar.is agrees). Summer 2026:
// Fri 14:00–21:00, Sat 10:00–19:00, Sun 10:00–15:00 (reopened 3 Jul 2026
// after repairs; slide/wading pool lining still pending at reopening).
// Pool 8×16 m, 2 hot tubs, slide; phone 487 6545. Conflict: school site
// (laugalandsskoli.is/sundlaugin/) says winter Tue/Thu 15:00–20:00 and
// summer Tue/Thu 14:00–21:00, Fri 13:00–21:00 — municipal page 19:00
// wins for winter close. Christmas 2026 unpublished for Laugaland.
// Summer blocks are asserted parseable only (guard) — summer is outside
// the edition window.
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch, real
// page shapes in test fixtures). Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, checkEdition, CHRISTMAS_DATES,
  EDITION_END, EDITION_START, pageLines, parseDayValuePairs,
  parseWeekdayLine, regularHours, splitIntervals,
  unconfirmedExceptions, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const rangarthingYtraHoursUrls = {
  hella: "https://www.ry.is/is/frettir/vetraropnun-hefst-i-dag",
  laugaland: "https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-laugalandi",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const rangarthingYtraPools = {
  hella: { url: rangarthingYtraHoursUrls.hella },
  laugaland: { url: rangarthingYtraHoursUrls.laugaland },
};

export const isRangarthingYtraPool = slug => Object.hasOwn(rangarthingYtraPools, slug);

// Hellu winter, one line in the 18 Aug 2026 news item (raw HTML).
const HELLA_WINTER_LINE = "Virka daga: 06:30 - 21:00 Helgar: 10:00 - 16:00";
// Guard: the same news item's prose line about the winter start — a
// changed news item must fail loudly instead of publishing stale hours.
// (No explicit summer-weekend line exists on the page, so there is no
// summer guard for Hellu.)
const HELLA_NEWS_GUARD = "Sundlaugin Hellu heldur sumaropnun fram yfir næstu helgi en vetraropnun fer af stað helgina 29.-30. ágúst.";

// Laugaland winter: only the two open days are listed (raw HTML).
const LAUGALAND_WINTER_LINES = [
  "Þriðjudagar 15:00 - 19:00",
  "Fimmtudagar 15:00-19:00",
];

// Laugaland summer (guard only — summer is outside the edition window).
const LAUGALAND_SUMMER_LINES = [
  "Föstudagar: 14:00 – 21:00",
  "Laugardagar: 10:00 – 19:00",
  "Sunnudagar: 10:00 – 15:00",
];

// Hellu Christmas 2026, from the official holiday rules (see header).
// 23 Dec is a normal weekday — no exception.
const HELLA_CHRISTMAS = [
  ["2026-12-24", "06:30 - 11:00"],
  ["2026-12-25", "Lokað"],
  ["2026-12-26", "Lokað"],
  ["2026-12-31", "06:30 - 11:00"],
  ["2027-01-01", "Lokað"],
];

function christmasExceptions(rows) {
  return rows.map(([day, value]) => ({
    from: day, to: day, kind: "swim",
    intervals: /^lokað$/iu.test(value) ? [] : splitIntervals(value),
  }));
}

function parseHella(lines) {
  assertCapturedLines(lines, [HELLA_WINTER_LINE, HELLA_NEWS_GUARD]);
  return weekFromPairs(parseDayValuePairs(HELLA_WINTER_LINE));
}

function parseLaugaland(lines) {
  assertCapturedLines(lines, [
    "Sumaropnun 2026",
    "Vetraropnun 2026-2027",
    ...LAUGALAND_SUMMER_LINES,
    ...LAUGALAND_WINTER_LINES,
  ]);
  // Winter lists only the open days; every other day is closed.
  return buildWeek([
    ...LAUGALAND_WINTER_LINES.map(line => parseWeekdayLine(line)),
    { indexes: [0, 2, 4, 5, 6], slots: [] },
  ]);
}

export function parseRangarthingYtraPool(html, source, slug) {
  checkEdition(source);
  if (!isRangarthingYtraPool(slug)) throw new Error("Unknown Rangárþing ytra pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  const week = slug === "hella" ? parseHella(lines) : parseLaugaland(lines);
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: slug === "hella" ? christmasExceptions(HELLA_CHRISTMAS) : unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function rangarthingYtraVenuesForRefresh() {
  return Object.entries(rangarthingYtraPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseRangarthingYtraPool(html, source, id),
  }));
}
