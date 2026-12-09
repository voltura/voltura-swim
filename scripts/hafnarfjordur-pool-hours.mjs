// Hafnarfjörður — Ásvallalaug + Suðurbæjarlaug + Sundhöll Hafnarfjarðar.
// Sources (official per-pool pages, each with a standing
// "Opnunartímar á almennum frídögum" holiday table):
//   https://hafnarfjordur.is/sundlaug/asvallalaug/
//   https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/
//   https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/
// Captured 2026-12-08 (search results; rendered text).
//
// No dated 2026 Christmas notice found — latest dated notice is
// 22 Dec 2025 (see conflict below). The current official per-pool pages
// each carry a generic, undated holiday table; that table is the best
// 2026 basis and this module publishes Christmas exceptions from it
// (unlike the unconfirmed treatment elsewhere).
//
// Ásvallalaug regular: Mon–Thu 06:30–22:00, Fri 06:30–20:00,
// Sat 08:00–18:00, Sun 08:00–17:00. Christmas: Þorláksmessa 06:30–17:00,
// Aðfangadagur 06:30–13:00, Jóladagur closed, Annar í jólum 08:00–17:00,
// Gamlársdagur 06:30–11:00, Nýársdagur closed. 50 m pool (split 25/50 m),
// 17 m children's pool 32 °C, main pool 28 °C, 10 m wading pool, indoor
// slide, 3 indoor + 2 outdoor hot tubs, steam bath.
// Suðurbæjarlaug regular: same, except Sun 08:00–21:00 (extended
// Jan 2025, news 29 Jan 2025). Christmas: same, except Gamlársdagur
// 06:30–13:00. Easter table differs from Ásvalla (Good Fri 08–17 open,
// Easter Sun closed).
// Sundhöll regular: Mon–Fri 06:30–21:00, weekends closed. Christmas:
// Þorláksmessa 06:30–17:00, Aðfangadagur 06:30–11:00, Jóladagur closed,
// Annar í jólum closed, Gamlársdagur 06:30–11:00, Nýársdagur closed.
// Full 17-row holiday table asserted for Sundhöll (see below).
// Herjólfsgata 10b, 555 0088, sundstadir@hafnarfjordur.is.
// CONFLICT: the 2025 dated notice (22 Dec 2025) said 23 Dec 6:30–18,
// 24 Dec 8–13 (Sundhöll 8–11), 31 Dec 6:30–13, Sundhöll 1 Jan 10–15
// open — differs from the standing tables (23 Dec to 17:00, 24 Dec from
// 06:30, Ásvalla 31 Dec to 11:00, Sundhöll 1 Jan closed). The 2025
// notice was that year's specific hours; the standing tables are the
// best 2026 basis. A 2015 notice (Gamlársdagur closed) is stale.
// Ferdalag/1819 still show Suðurbæjarlaug Sunday 08–17 — stale.
// Sundhöll was summer-closed 23 Jun–17 Aug 2025 (reopened 25 Aug); no
// 2026 summer closure found — unknown.
// REPLACES the expiring catalogue live adapters for these 3 pools
// (expire 2027-01-06); do not wire alongside them.
//
// Validation status: validated against the live pages' raw HTML
// 2026-12-09. Regular hours are per-day lines under "Almennur
// opnunartími" (en-dash, no spaces: "Mánudaga–fimmtudaga 06:30–22:00");
// the Sundhöll weekend line is singular ("Laugardag - sunnudag
// Lokað"). The holiday tables match the captured rows; Ásvallalaug's
// table misspells "Annar í páskum" as "Anna í páskum" (operator typo,
// normalised in parseHolidayTable). Suðurbæjarlaug writes Gamlársdagur
// as "06:30-13.00" (dot separator — interval() accepts it). Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, assertCapturedTableRows, checkEdition,
  CHRISTMAS_DATES, EDITION_END, EDITION_START, holidayName, interval,
  normalized, pageLines, pageTables, regularHours, weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const hafnarfjordurHoursUrls = {
  asvallalaug: "https://hafnarfjordur.is/sundlaug/asvallalaug/",
  sudurbaejarlaug: "https://hafnarfjordur.is/sundlaug/sudurbaejarlaug/",
  sundholl: "https://hafnarfjordur.is/sundlaug/sundholl-hafnarfjardar/",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const hafnarfjordurPools = {
  asvallalaug: { url: hafnarfjordurHoursUrls.asvallalaug },
  sudurbaejarlaug: { url: hafnarfjordurHoursUrls.sudurbaejarlaug },
  sundholl: { url: hafnarfjordurHoursUrls.sundholl },
};

export const isHafnarfjordurPool = slug => Object.hasOwn(hafnarfjordurPools, slug);

const WINTER_LINES = {
  asvallalaug: [
    "Mánudaga–fimmtudaga 06:30–22:00",
    "Föstudaga 06:30–20:00",
    "Laugardaga 08:00–18:00",
    "Sunnudaga 08:00–17:00",
  ],
  sudurbaejarlaug: [
    "Mánudaga–fimmtudaga 06:30–22:00",
    "Föstudaga 06:30–20:00",
    "Laugardaga 08:00–18:00",
    "Sunnudaga 08:00–21:00",
  ],
  sundholl: [
    "Mánudaga - föstudaga 06:30 - 21:00",
    "Laugardag - sunnudag Lokað",
  ],
};

// Holiday name -> Christmas date. "Aðfangadagur jóla" and "Aðfangadagur"
// are the same day; the pages vary the label.
const CHRISTMAS_DAYS = {
  "Þorláksmessa": "2026-12-23",
  "Aðfangadagur": "2026-12-24",
  "Aðfangadagur jóla": "2026-12-24",
  "Jóladagur": "2026-12-25",
  "Annar í jólum": "2026-12-26",
  "Gamlársdagur": "2026-12-31",
  "Nýársdagur": "2027-01-01",
};

// Expected Christmas slots (minutes since midnight), from the standing
// tables. Sundhöll's full 17-row table is asserted separately below.
const EXPECTED_CHRISTMAS = {
  asvallalaug: {
    "2026-12-23": [{ start: 390, end: 1020 }],
    "2026-12-24": [{ start: 390, end: 780 }],
    "2026-12-25": [],
    "2026-12-26": [{ start: 480, end: 1020 }],
    "2026-12-31": [{ start: 390, end: 660 }],
    "2027-01-01": [],
  },
  sudurbaejarlaug: {
    "2026-12-23": [{ start: 390, end: 1020 }],
    "2026-12-24": [{ start: 390, end: 780 }],
    "2026-12-25": [],
    "2026-12-26": [{ start: 480, end: 1020 }],
    "2026-12-31": [{ start: 390, end: 780 }],
    "2027-01-01": [],
  },
  sundholl: {
    "2026-12-23": [{ start: 390, end: 1020 }],
    "2026-12-24": [{ start: 390, end: 660 }],
    "2026-12-25": [],
    "2026-12-26": [],
    "2026-12-31": [{ start: 390, end: 660 }],
    "2027-01-01": [],
  },
};

// Sundhöll's full holiday table, as captured (17 rows).
const SUNDHOLL_HOLIDAY_ROWS = [
  ["Skírdagur", "Lokað"],
  ["Föstudagurinn langi", "Lokað"],
  ["Páskadagur", "Lokað"],
  ["Annar í páskum", "Lokað"],
  ["Sumardagurinn fyrsti", "Lokað"],
  ["Verkalýðsdagurinn", "Lokað"],
  ["Uppstigningardagur", "Lokað"],
  ["Hvítasunnudagur", "Lokað"],
  ["Annar í hvítasunnu", "Lokað"],
  ["Þjóðhátíðardagurinn", "09:00-16:00"],
  ["Frídagur verslunarmanna", "Lokað"],
  ["Þorláksmessa", "06:30-17:00"],
  ["Aðfangadagur jóla", "06:30-11:00"],
  ["Jóladagur", "Lokað"],
  ["Annar í jólum", "Lokað"],
  ["Gamlársdagur", "06:30-11:00"],
  ["Nýársdagur", "Lokað"],
];

// Read the holiday table: every 2-cell row must name a known holiday
// (holidayName throws otherwise) with a valid interval or Lokað; the
// header row is skipped. Returns a Map of Christmas date -> slots;
// throws unless all six Christmas dates are present. Only the table
// headed "Frídagar | Opnunartímar" is read — the page also carries a
// price table ("Verðskrá | kr.") whose rows are not holidays.
function parseHolidayTable(tables) {
  const found = new Map();
  const seen = new Set();
  for (const table of tables) {
    const header = table[0]?.map(normalized) ?? [];
    if (header[0] !== "Frídagar" || header[1] !== "Opnunartímar") continue;
    for (const row of table) {
      if (row.length !== 2) continue;
      const [rawName, value] = row.map(normalized);
      if (!rawName || /^frídagar$/iu.test(rawName)) continue;
      // Operator typo on the Ásvallalaug page: "Anna í páskum".
      const name = rawName === "Anna í páskum" ? "Annar í páskum" : rawName;
      const holiday = holidayName(name);
      if (seen.has(holiday)) throw new Error("Duplicate Hafnarfjörður holiday row: " + holiday);
      seen.add(holiday);
      const slots = /^lokað$/iu.test(value) ? [] : [interval(value)];
      const day = CHRISTMAS_DAYS[holiday];
      if (day) found.set(day, slots);
    }
  }
  for (const day of CHRISTMAS_DATES) {
    if (!found.has(day)) throw new Error("Missing Hafnarfjörður Christmas row: " + day);
  }
  return found;
}

const sameSlots = (a, b) =>
  a.length === b.length && a.every((slot, i) => slot.start === b[i].start && slot.end === b[i].end);

export function parseHafnarfjordurPool(html, source, slug) {
  checkEdition(source);
  if (!isHafnarfjordurPool(slug)) throw new Error("Unknown Hafnarfjörður pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES[slug]);
  const tables = pageTables($);
  if (slug === "sundholl") assertCapturedTableRows(tables, SUNDHOLL_HOLIDAY_ROWS);
  const christmas = parseHolidayTable(tables);
  const expected = EXPECTED_CHRISTMAS[slug];
  for (const day of CHRISTMAS_DATES) {
    if (!sameSlots(christmas.get(day), expected[day])) {
      throw new Error(`Unexpected Hafnarfjörður Christmas hours for ${slug} on ${day}`);
    }
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES[slug]), EDITION_START, EDITION_END, source)],
    exceptions: CHRISTMAS_DATES.map(day => ({ from: day, to: day, kind: "swim", intervals: christmas.get(day) })),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function hafnarfjordurVenuesForRefresh() {
  return Object.entries(hafnarfjordurPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseHafnarfjordurPool(html, source, id),
  }));
}
