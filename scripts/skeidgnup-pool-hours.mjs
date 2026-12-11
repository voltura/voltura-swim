// Skeiða- og Gnúpverjahreppur — Neslaug (Árnes) + Skeiðalaug (Brautarholt).
// Sources:
//   https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi
//   https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti
// Captured 2026-12-08 (search results; rendered text). Both pages carry
// the hours as a TABLE ("Opnunartímar | Kl"), so this module asserts
// table rows (not list lines).
//
// Neslaug winter 1 Sep 2026–31 May 2027: weekends only, Sat–Sun
// 10:00–17:00, weekdays closed (municipal news 1 Sep 2026 confirms;
// the official table lists only the two weekend rows, and the
// sundlaugar.is mirror lists Mon–Fri Lokað). 12.5×12.5 m hexagonal
// outdoor pool (opened 1998), hot tub; prices adult 1,500 kr, 11–18
// 500 kr, 0–10 free, 67+/disabled 500 kr, 10-visit 9,900 kr, annual
// 40,000 kr; manager Viktoría Rós Guðmundsdóttir, 486 6117,
// viktoriaros@skeidgnup.is; sales stop 30 min before close. Easter
// 2026 (municipal news 31 Mar 2026): daily 11:00–18:00. Summer hours
// on Facebook only — unknown.
// Skeiðalaug: Mon–Fri 16:00–22:00, Sat–Sun 10:00–22:00; gym daily
// 06:00–22:00 (not parsed — gym hours differ). 16.68×8 m pool, opened
// 15 Nov 1975, architect Jes Einar Þorsteinsson; renovated 2023–2024
// (infrared sauna, dry sauna, indoor cold tub, 2 new large hot tubs,
// one with massage); now a wellness pool; phone 486 5500. Prices:
// adult 3,000 kr, 11–18 500 kr, 67+/disabled 1,500 kr, shower-only
// 500 kr, 10-visit adult 9,900 kr, 30-visit 18,900 kr, 10-visit child
// 2,900 kr, 30-visit child 4,900 kr, annual 40,000 kr (includes gym),
// ≤10 free; sales stop 30 min before close. Easter 2026: daily
// 16:00–22:00. sundlaugar.is says "open every day from 16:00–22:00" —
// wrong for weekends (10:00–22:00); official table wins.
// Christmas 2026 unpublished for both pools.
//
// Validation status: asserted-lines / asserted-table pattern (see shared
// module) — the exact captured table rows must all be present verbatim
// in the fetched page, else the parse throws. Heading levels / exact
// table markup NOT verified — live validation on Lenovo is still
// outstanding. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs
// via scripts/iceland-pool-hours-registry.mjs.

import { load } from "cheerio";
import {
  assertCapturedLines, assertCapturedTableRows, buildWeek, checkEdition,
  CHRISTMAS_DATES, dateIn, EDITION_END, EDITION_START, pageLines, pageTables,
  parseWeekdayLine, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const skeidgnupHoursUrls = {
  neslaug: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi",
  skeidalaug: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const skeidgnupPools = {
  neslaug: { url: skeidgnupHoursUrls.neslaug },
  skeidalaug: { url: skeidgnupHoursUrls.skeidalaug },
};

export const isSkeidgnupPool = slug => Object.hasOwn(skeidgnupPools, slug);

const TABLE_ROWS = {
  neslaug: [
    ["Laugardaga", "10:00-17:00"],
    ["Sunnudaga", "10:00-17:00"],
  ],
  skeidalaug: [
    ["Mánudagar", "16:00-22:00"],
    ["Þriðjudagar", "16:00-22:00"],
    ["Miðvikudagar", "16:00-22:00"],
    ["Fimmtudagar", "16:00-22:00"],
    ["Föstudagar", "16:00-22:00"],
    ["Laugardaga", "10:00-22:00"],
    ["Sunnudagar", "10:00-22:00"],
  ],
};

// Neslaug's official table lists only the weekend rows; the weekday
// closure is established by the municipal winter news (1 Sep 2026,
// weekend hours only) and the sundlaugar.is mirror (Mon–Fri Lokað).
const NESLAUG_WEEKDAY_CLOSED = [
  "Mánudaga Lokað",
  "Þriðjudaga Lokað",
  "Miðvikudaga Lokað",
  "Fimmtudaga Lokað",
  "Föstudaga Lokað",
];

const NESLAUG_SEASON_LABEL = "Vetraropnun 1. september 2026 til 31. maí 2027.";
const NESLAUG_WINTER_START = "2026-09-01";
const NESLAUG_WINTER_END = "2027-05-31";
const TICKET_CUTOFF = "Hætt er að selja ofan í laugina hálftíma fyrir lokun.";

function weekFromTableRows(rows) {
  return buildWeek(rows.map(([label, value]) => parseWeekdayLine(`${label} ${value}`)));
}

export function parseSkeidgnupPool(html, source, slug) {
  if (!isSkeidgnupPool(slug)) throw new Error("Unknown Skeiða- og Gnúpverjahreppur pool: " + slug);
  const isWinterSchedule = slug === "neslaug";
  const validFrom = isWinterSchedule ? NESLAUG_WINTER_START : EDITION_START;
  const validTo = isWinterSchedule ? NESLAUG_WINTER_END : EDITION_END;
  if (isWinterSchedule) {
    const today = dateIn(source);
    if (today < validFrom || today > validTo) throw new Error("Neslaug winter timetable is outside its published dates");
  } else {
    checkEdition(source);
  }
  const $ = load(html);
  const lines = pageLines($);
  const tables = pageTables($);
  assertCapturedTableRows(tables, TABLE_ROWS[slug]);
  assertCapturedLines(lines, [TICKET_CUTOFF]);
  let week;
  if (slug === "neslaug") {
    // Season label must be present (anchors the winter dates), then the
    // two weekend rows plus the documented weekday closure.
    assertCapturedLines(lines, [NESLAUG_SEASON_LABEL]);
    week = buildWeek([
      ...NESLAUG_WEEKDAY_CLOSED.map(line => parseWeekdayLine(line)),
      ...TABLE_ROWS.neslaug.map(([label, value]) => parseWeekdayLine(`${label} ${value}`)),
    ]);
  } else {
    week = weekFromTableRows(TABLE_ROWS[slug]);
  }
  const ticketWeek = week.map(slots => slots.map(({ start, end }) => ({ start, end: end - 30 })));
  return {
    hours: [
      regularHours(isWinterSchedule ? "Vetraropnun" : "Sundlaug", "swim", week, validFrom, validTo, source),
      regularHours("Miðasala", "entry", ticketWeek, validFrom, validTo, source),
    ],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function skeidgnupVenuesForRefresh() {
  return Object.entries(skeidgnupPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseSkeidgnupPool(html, source, id),
  }));
}
