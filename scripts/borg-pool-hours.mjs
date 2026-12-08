// Borg, Grímsnes- og Grafningshreppur (gogg.is) — NOT Borgarnes.
// Source: https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug
// Captured 2026-12-08 (search results; rendered text).
//
// Winter 18 Aug–1 Jun: Mon–Fri 09:30–21:30, Sat–Sun 10:00–18:00.
// Summer 1 Jun–18 Aug: Mon–Fri 10:00–21:30, weekends 10:00–18:00.
// Last entry 20 min before close; holiday openings announced on gogg.is
// (Christmas 2026 not yet published).
// Facilities: 25 m pool, wading pool, hot tub, massage tub, slide,
// steam bath, sports hall, gym; prices 2026 adult 18–67 1,500 kr,
// 10–17 500 kr, 0–9 free, 67+ 350 kr, disabled free, 10-visit adult
// 10,000 kr (gogg.is page says 10,000; sundlaugar.is says 7,000 — flag),
// annual 25,000 kr; phone 480 5530, sundlaug@gogg.is.
// south.is / visiticeland carry STALE winter hours (Mon–Thu 14:00–22:00,
// Fri closed, weekends 11:00–18:00) — do not use.
// Summer block is asserted parseable only (guard) — summer is outside
// the edition window and may legitimately change mid-winter; only winter
// times are published.
//
// Validation status: asserted-lines pattern (see shared module) — the
// exact captured schedule lines must all be present verbatim in the
// fetched page text, else the parse throws. Heading levels / exact table
// markup NOT verified — validate against raw HTML on the Lenovo before
// wiring. Not wired into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, regularHours, unconfirmedExceptions,
  weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const borgHoursUrl = "https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const borgPools = {
  borg: { url: borgHoursUrl },
};

export const isBorgPool = slug => Object.hasOwn(borgPools, slug);

const WINTER_LINES = [
  "Mánudaga - föstudaga 09:30 - 21:30",
  "Laugardaga - sunnudaga 10:00 - 18:00",
];

// Summer guard only (see header).
const SUMMER_LINES = [
  "Mánudaga - föstudaga 10:00 - 21:30",
  "Laugardaga - sunnudaga 10:00 - 18:00",
];

export function parseBorgPool(html, source, slug) {
  checkEdition(source);
  if (!isBorgPool(slug)) throw new Error("Unknown Borg pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
  assertCapturedLines(lines, SUMMER_LINES);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function borgVenuesForRefresh() {
  return Object.entries(borgPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseBorgPool(html, source, id),
  }));
}
