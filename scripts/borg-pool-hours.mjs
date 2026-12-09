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
// Validation status: validated against the live page's raw HTML
// 2026-12-09. Winter and summer hours are single <p> blocks (season
// label + both day-groups, <br>-separated in the markup, one pageLines
// line each) — parsed with parseDayValuePairs after stripping the
// season prefix. Wired 2026-12-09 via scripts/iceland-pool-hours-registry.mjs
// except Borgarnes-outdoor (covered by the indoor entry, same section).
// Live validation on Lenovo is still outstanding.

import { load } from "cheerio";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, parseDayValuePairs, regularHours,
  unconfirmedExceptions, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const borgHoursUrl = "https://gogg.is/is/thjonusta/ithrottir-og-utivist/sundlaug";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const borgPools = {
  borg: { url: borgHoursUrl },
};

export const isBorgPool = slug => Object.hasOwn(borgPools, slug);

// Live pageLines lines, verbatim from the raw HTML 2026-12-09.
const WINTER_LINE = "Vetraropnun 18. ágúst – 1. júní Mánudaga – föstudaga kl. 9:30-21:30 Laugardaga og sunnudaga kl. 10:00-18:00";
const WINTER_PREFIX = "Vetraropnun 18. ágúst – 1. júní ";

// Summer guard only (see header).
const SUMMER_LINE = "Sumaropnun 1. júní - 18. ágúst Mánudaga - föstudaga kl. 10:00 - 21:30 Laugardaga og sunnudaga 10:00 - 18:00";
const SUMMER_PREFIX = "Sumaropnun 1. júní - 18. ágúst ";

export function parseBorgPool(html, source, slug) {
  checkEdition(source);
  if (!isBorgPool(slug)) throw new Error("Unknown Borg pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(WINTER_LINE)) {
    throw new Error("Missing captured Borg winter line: " + WINTER_LINE);
  }
  if (!lines.includes(SUMMER_LINE)) {
    throw new Error("Missing captured Borg summer line: " + SUMMER_LINE);
  }
  const week = weekFromPairs(parseDayValuePairs(WINTER_LINE.slice(WINTER_PREFIX.length)));
  // Summer is outside the edition window: assert the block parses (a
  // garbled summer block means the page changed shape) but do not publish
  // its times.
  weekFromPairs(parseDayValuePairs(SUMMER_LINE.slice(SUMMER_PREFIX.length)));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function borgVenuesForRefresh() {
  return Object.entries(borgPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseBorgPool(html, source, id),
  }));
}
