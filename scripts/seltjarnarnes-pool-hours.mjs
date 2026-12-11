// Seltjarnarnes — 1 pool, the cleanest single-pool candidate.
// Source: https://www.seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug
// Captured live 2026-12-08 (fresh crawl).
//
// Regular hours under "Opnunartími":
//   "Mán-fös: Kl. 06:30-22:00"
//   "Lau-sun: Kl. 08:00-19:30"
//   "Rauðir virkir dagar: 8:00-19:30"  (generic red-weekday rule; required
//   exactly as a guard, not emitted — the Christmas table below decides
//   the in-window red days.)
//
// Holiday table "Almennir frídagar - opnun / lokun" (Frídagur | Opnunartími):
//   Nýársdagur Lokað; Föstudagurinn langi Lokað; Páskadagur Lokað;
//   Annar í páskum Lokað; Verkalýðsdagurinn, 1. maí Lokað;
//   Hvítasunnudagur Lokað; Lýðveldisdagurinn, 17. júní Lokað;
//   Frídagur Verslunarmanna Lokað; Aðfangadagur jóla 9:00 - 12:30;
//   Jóladagur Lokað; Annar í jólum Lokað; Gamlársdagur 9:00 - 12:30.
// Þorláksmessa (23 Dec) is NOT in the table -> 23 Dec is emitted as
// { unconfirmed: true }. The other five Christmas dates are decided by
// the table: 24 Dec 09:00-12:30, 25 Dec closed, 26 Dec closed,
// 31 Dec 09:00-12:30, 1 Jan closed.
//
// Traps on the same page (all must be ignored by scoping):
//   - school-swim times ("Skólasund ... Litla/Stóra sundlaugin" with
//     weekday lines and times) — different section, not public hours;
//   - "Opið í dag kl. 09-15" today-widget line;
//   - the annual May closure (5 weekdays, dates announced separately) —
//     outside the edition window, noted here, not modelled.
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch). The
// regular hours do NOT sit under the main-content "Opnunartími"
// heading — they live in a sidebar box (div.box#box_tiny_125, h2
// "Opnunartími" inside .boxTitle, hours <p> inside .boxText), so the
// parser anchors on that box, not on heading siblings. The holiday
// table is in the main content. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  buildWeek, checkEdition, EDITION_END, EDITION_START, elementLines,
  findHeadings, holidayName, icelandInterval, normalized, parseWeekdayLine,
  readTables, regularHours,
} from "./iceland-pool-hours-shared.mjs";

export const seltjarnarnesHoursUrl = "https://www.seltjarnarnes.is/is/ibuar/ithrottir-og-tomstundir/sundlaug";

// Catalogue id is NOT in this module: it lives in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const seltjarnarnesPools = {
  seltjarnarneslaug: { url: seltjarnarnesHoursUrl, heading: "Sundlaug Seltjarnarness" },
};

export const isSeltjarnarnesPool = slug => Object.hasOwn(seltjarnarnesPools, slug);

// Exact holiday-table rows captured from the live page (label -> value).
// The table is a full-year list; any missing, extra or changed row throws.
const HOLIDAY_TABLE = new Map([
  ["Nýársdagur", "Lokað"],
  ["Föstudagurinn langi", "Lokað"],
  ["Páskadagur", "Lokað"],
  ["Annar í páskum", "Lokað"],
  ["Verkalýðsdagurinn, 1. maí", "Lokað"],
  ["Hvítasunnudagur", "Lokað"],
  ["Lýðveldisdagurinn, 17. júní", "Lokað"],
  ["Frídagur Verslunarmanna", "Lokað"],
  ["Aðfangadagur jóla", "9:00 - 12:30"],
  ["Jóladagur", "Lokað"],
  ["Annar í jólum", "Lokað"],
  ["Gamlársdagur", "9:00 - 12:30"],
]);

// Holiday-table label -> Christmas date it decides (2026-12 / 2027-01).
const CHRISTMAS_ROWS = new Map([
  ["Aðfangadagur jóla", "2026-12-24"],
  ["Jóladagur", "2026-12-25"],
  ["Annar í jólum", "2026-12-26"],
  ["Gamlársdagur", "2026-12-31"],
  ["Nýársdagur", "2027-01-01"],
]);

export function parseSeltjarnarnesPool(html, source, slug = "seltjarnarneslaug") {
  checkEdition(source);
  if (!isSeltjarnarnesPool(slug)) throw new Error("Unknown Seltjarnarnes pool: " + slug);
  const $ = load(html);

  // Regular hours: the sidebar "Opnunartími" box only (school-swim
  // lines and the "Opið í dag" widget live elsewhere on the page).
  // The h2 sits inside .boxTitle, so heading siblings are empty — read
  // the .boxText of the enclosing div.box instead.
  const openingHeadings = findHeadings($, "Opnunartími");
  if (openingHeadings.length !== 1) throw new Error("Missing Seltjarnarnes Opnunartími section");
  const boxText = $(openingHeadings[0]).closest("div.box").find("div.boxText");
  if (boxText.length !== 1) throw new Error("Missing Seltjarnarnes Opnunartími box");
  const lines = elementLines($, boxText.toArray());
  const groups = [];
  let redDayLine = null;
  for (const line of lines) {
    if (/^rauðir virkir dagar:/iu.test(line)) {
      redDayLine = line;
      continue;
    }
    // Pointer lines to the holiday table (exact text, asserted below by
    // the holiday-table check itself) — not schedule lines.
    if (line === "Opnun/Lokun á almennum frídögum" ||
        line === "má skoða í töflunni hér til hliðar.") continue;
    groups.push(parseWeekdayLine(line));
  }
  if (redDayLine !== "Rauðir virkir dagar: 8:00-19:30") {
    throw new Error("Missing Seltjarnarnes red-weekday rule: " + String(redDayLine));
  }
  const week = buildWeek(groups);

  // Holiday table: find the table headed "Frídagur | Opnunartími" anywhere
  // on the page (it sits before the Opnunartími section in the crawl).
  const tables = readTables($, [$("body")[0]]);
  const holiday = tables.find(table =>
    table[0]?.[0] === "Frídagur" && table[0]?.[1] === "Opnunartími");
  if (!holiday) throw new Error("Missing Seltjarnarnes holiday table");
  const rows = holiday.slice(1).filter(row => row.some(Boolean));
  if (rows.length !== HOLIDAY_TABLE.size) {
    throw new Error(`Unexpected Seltjarnarnes holiday table size: ${rows.length}`);
  }
  const seen = new Set();
  for (const row of rows) {
    if (row.length !== 2) throw new Error("Unexpected Seltjarnarnes holiday row shape: " + row.join(" | "));
    const [label, value] = row;
    holidayName(label);
    if (!HOLIDAY_TABLE.has(label)) throw new Error("Unknown Seltjarnarnes holiday row: " + label);
    if (normalized(HOLIDAY_TABLE.get(label)) !== normalized(value)) {
      throw new Error(`Changed Seltjarnarnes holiday row ${label}: ${value}`);
    }
    seen.add(label);
  }
  for (const label of HOLIDAY_TABLE.keys()) {
    if (!seen.has(label)) throw new Error("Missing Seltjarnarnes holiday row: " + label);
  }

  const exceptions = [
    // Þorláksmessa (23 Dec) is not in the holiday table: unpublished.
    { from: "2026-12-23", to: "2026-12-23", kind: "swim", unconfirmed: true },
  ];
  for (const [label, day] of [...CHRISTMAS_ROWS].sort((a, b) => a[1] < b[1] ? -1 : 1)) {
    exceptions.push({
      from: day, to: day, kind: "swim",
      intervals: icelandInterval(HOLIDAY_TABLE.get(label)),
    });
  }
  return {
    hours: [
      { ...regularHours("Opnunartími", "swim", week, EDITION_START, EDITION_END, source), facilityOnly: true },
      regularHours("Aðgangur að einstökum laugum óstaðfestur", "entry", Array(7).fill(null), EDITION_START, EDITION_END, source),
    ],
    exceptions,
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function seltjarnarnesVenuesForRefresh() {
  return Object.entries(seltjarnarnesPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseSeltjarnarnesPool(html, source, id),
  }));
}
