// Rangárþing ytra — Hellu + Laugaland.
// Sources:
//   https://www.ry.is/is/frettir/vetraropnun-hefst-i-dag (news 18 Aug 2026)
//   https://ry.is/is/mannlif/sundlaugar-og-ithrottahus/sundlaugar/sundlaugin-laugalandi
// Captured 2026-12-08 (search results + round-1 research; rendered text).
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
// Validation status: asserted-lines pattern (see shared module) — the
// exact captured schedule lines must all be present verbatim in the
// fetched page text, else the parse throws. Heading levels / exact table
// markup NOT verified — validate against raw HTML on the Lenovo before
// wiring. Not wired into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, regularHours, splitIntervals,
  unconfirmedExceptions, weekFromLines,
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

const WINTER_LINES = {
  hella: [
    "Mánudaga - föstudaga 06:30 - 21:00",
    "Laugardaga - sunnudaga 10:00 - 16:00",
  ],
  laugaland: [
    "Mánudaga Lokað",
    "Þriðjudaga 15:00 - 19:00",
    "Miðvikudaga Lokað",
    "Fimmtudaga 15:00 - 19:00",
    "Föstudaga Lokað",
    "Laugardaga Lokað",
    "Sunnudaga Lokað",
  ],
};

// Summer guard only (see header).
const SUMMER_LINES = {
  hella: [
    "Mánudaga - föstudaga 06:30 - 21:00",
    "Laugardaga - sunnudaga 10:00 - 19:00",
  ],
  laugaland: [
    "Föstudaga 14:00 - 21:00",
    "Laugardaga 10:00 - 19:00",
    "Sunnudaga 10:00 - 15:00",
  ],
};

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

export function parseRangarthingYtraPool(html, source, slug) {
  checkEdition(source);
  if (!isRangarthingYtraPool(slug)) throw new Error("Unknown Rangárþing ytra pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES[slug]);
  assertCapturedLines(lines, SUMMER_LINES[slug]);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES[slug]), EDITION_START, EDITION_END, source)],
    exceptions: slug === "hella" ? christmasExceptions(HELLA_CHRISTMAS) : unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function rangarthingYtraVenuesForRefresh() {
  return Object.entries(rangarthingYtraPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseRangarthingYtraPool(html, source, id),
  }));
}
