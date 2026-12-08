// Akureyri — 4 pools on akureyri.is, one URL pattern
// /ithrottir/sundlaugar/<slug>.
//   Sundlaug Akureyrar: https://akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar
//   Glerárlaug:          https://akureyri.is/ithrottir/sundlaugar/glerarlaug
//   Hrísey:              https://akureyri.is/ithrottir/sundlaugar/sundlaugin-i-hrisey
//   Grímsey:             https://akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey
//
// Page shape (captured from the live pages): an "Opnunartímar" section with
// a winter table and a summer table:
//   "| Vetraropnun 24. ágúst til 31. maí |  |"
//   "| Mánudaga – föstudaga: | 06:45 – 21:00 |"
//   "| Laugardaga: | 09:00 – 19:00 |"
//   "| Sunnudaga: | 09:00 – 19:00 |"
// then an "Afgreiðslutími frídaga" section with dated holiday tables
// ("Name | Date | Time").
//
// CAUTION — stale crawls: the text fetches of the main-pool and Glerárlaug
// pages in this session returned crawls from April 2025 ("Síðast uppfært
// 28. mars 2025", "Verð 2025"). The TIMES below are the Dec 2026 research
// values (pages updated 24 Nov 2026 / 28 Sep 2026); the crawls corroborate
// the table SHAPE and label forms, not the current values.
//   - Main pool winter window: research 29 Aug–30 May vs crawl 24 Aug–31
//     May (annual boundary drift). Both variants are accepted; the window
//     must cover the edition window.
//   - Glerárlaug Sunday: research (Dec 2026) Sat–Sun 09:00–14:30 vs the
//     Apr 2025 crawl's Sunday 09:00–12:00. The parser requires 14:30 and
//     throws on 12:00 — the crawl is superseded, and the throw is the
//     fail-closed behaviour if the operator ever reverts it.
//   - Glerárlaug's winter weekday afternoons are outdoor-area-only
//     16:00–18:00 (pots + sauna); the pool itself opens 18:00. The emitted
//     timetable is the POOL timetable (Mon–Fri 06:45–08:00 & 18:00–21:00,
//     Sat–Sun 09:00–14:30). The outdoor-area split is NOT modelled — the
//     footnote wording was not captured — see README.
//
// Main pool Christmas (published on the page, updated 24 Nov 2026):
//   23 Dec 06:45–18:00, 24 Dec 06:45–12:00, 25 Dec closed,
//   26 Dec 11:00–19:00, 31 Dec 06:45–12:00, 1 Jan closed.
//   27–30 Dec are not listed -> regular hours apply (a holiday table lists
//   exceptions; unlisted ordinary days follow the regular week).
// Glerárlaug Christmas 2026: UNPUBLISHED (2025 pattern only — never carried
// forward) -> all six dates unconfirmed.
// Hrísey Christmas: two sources give different 27–29 Dec hours and the
// 23–26 Dec closure is aggregator-mirrored only -> all six dates unconfirmed.
// Grímsey Christmas: unpublished -> all six dates unconfirmed.
//
// Hrísey winter (17 Aug–5 Jun): Mon–Thu 15:00–19:00, Fri 15:00–18:00,
//   Sat–Sun 13:00–16:00. Summer (6 Jun–16 Aug): Mon–Fri 10:30–19:00,
//   Sat–Sun 10:30–17:00.
// Grímsey (1 Oct–14 May): Mon–Fri 17:00–18:15, Sat–Sun closed.
//   Summer (15 May–30 Sep): Mon–Fri 17:30–18:45, Sat–Sun closed.
//   OPEN-STATUS CAVEAT: the pool closed 24 Oct 2025 for maintenance with
//   reopening "expected Nov 2025"; no 2026 closure notice was found, but
//   phone-verify (461 3155) before relying on winter 2026/27 hours.
// Hrísey/Grímsey pages returned HTTP 403 on re-fetch in this session (do
// not repeat the fetch); their label forms below are inferred from the
// sibling akureyri.is pages (same table shape) — flagged for Lenovo
// validation in README.
//
// Validation status: selectors from rendered text captured 2026-12-08.
// Heading levels are NOT verified — validate against raw HTML on the
// Lenovo before wiring. Not wired into scripts/prepare-nordic-catalogue.mjs.
// No merge.

import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  elementLines, findHeadings, holidayName, icelandInterval, normalized,
  parseWeekdayLine, readTables, regularHours, requireSeasonLabel,
  sectionElements, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const akureyriPools = {
  "sundlaug-akureyrar": { url: "https://akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar" },
  glerarlaug: { url: "https://akureyri.is/ithrottir/sundlaugar/glerarlaug" },
  "sundlaugin-i-hrisey": { url: "https://akureyri.is/ithrottir/sundlaugar/sundlaugin-i-hrisey" },
  "sundlaugin-i-grimsey": { url: "https://akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey" },
};

export const isAkureyriPool = slug => Object.hasOwn(akureyriPools, slug);

const WINTER_LABELS = [
  "Vetraropnun 24. ágúst til 31. maí",
  "Vetraropnun 29. ágúst til 30. maí",
];

// One winter/summer table: first row is the season heading
// ("Vetraropnun ... |" / "Sumaropnun ... |"), then weekday rows
// ("Mánudaga – föstudaga: | 06:45 – 21:00 |"). Returns { label, week }.
function readHoursTable(table) {
  if (table.length < 2) throw new Error("Akureyri hours table is too short");
  const label = normalized(table[0][0] ?? "");
  const groups = [];
  for (const row of table.slice(1)) {
    if (row.length < 2 || !row[0] || !row[1]) throw new Error("Unexpected Akureyri hours row: " + row.join(" | "));
    const labelText = normalized(row[0]).replace(/:$/u, "");
    groups.push({ line: `${labelText}: ${normalized(row[1])}` });
  }
  const week = buildWeek(groups.map(({ line }) => parseWeekdayLine(line)));
  return { label, week };
}

function openingTables($) {
  const headings = findHeadings($, "Opnunartímar");
  if (headings.length !== 1) throw new Error("Missing Akureyri Opnunartímar section");
  return readTables($, sectionElements($, headings[0]));
}

function winterWeek($, winterLabels = WINTER_LABELS) {
  const tables = openingTables($);
  const winter = tables.filter(table => /^Vetraropnun/iu.test(normalized(table[0]?.[0] ?? "")));
  const summer = tables.filter(table => /^Sumaropnun/iu.test(normalized(table[0]?.[0] ?? "")));
  if (winter.length !== 1 || summer.length !== 1) {
    throw new Error("Missing Akureyri winter/summer tables");
  }
  const parsed = readHoursTable(winter[0]);
  requireSeasonLabel(parsed.label, winterLabels);
  // Summer is outside the edition window: assert the table parses (a
  // garbled summer table means the page changed shape) but do not publish
  // its times.
  readHoursTable(summer[0]);
  return parsed.week;
}

// Christmas table in the "Afgreiðslutími frídaga" section: rows of
// (holiday name, date, time-or-Lokað), grouped under year headings
// ("Jól 2025", "Páskar 2025", ...). The date cells carry NO year, so a
// row is only accepted under the "Jól 2026" group — the 2025 group (if
// still on the page) must not be read as 2026. `expected` maps ISO date ->
// required value ("HH:MM - HH:MM" or "Lokað"). The holiday NAME is only
// checked to be a known holiday — the DATE + value carry the assertion.
function christmasExceptions($, expected) {
  const headings = findHeadings($, "Afgreiðslutími frídaga");
  if (headings.length !== 1) throw new Error("Missing Akureyri Afgreiðslutími frídaga section");
  const tables = readTables($, sectionElements($, headings[0]));
  const found = new Map();
  let groupYear = null;
  let sawChristmas2026 = false;
  for (const table of tables) {
    for (const row of table) {
      const nonEmpty = row.filter(cell => cell.trim());
      if (nonEmpty.length === 1) {
        const group = /^Jól(aopnun)? (\d{4})$/iu.exec(nonEmpty[0]);
        if (group) { groupYear = group[2]; if (groupYear === "2026") sawChristmas2026 = true; continue; }
        if (/^(Páskar|Sumarfrí|Jól)$/iu.test(nonEmpty[0])) { groupYear = null; continue; }
      }
      if (row.length < 3) continue;
      const [name, dateText, value] = row;
      const dateMatch = /^(\d{1,2})\. (desember|janúar)$/iu.exec(normalized(dateText));
      if (!dateMatch) continue;
      // A dated row outside the Jól 2026 group is not this Christmas.
      if (groupYear !== "2026") continue;
      const [, day, month] = dateMatch;
      const year = month.toLowerCase().startsWith("des") ? "2026" : "2027";
      const iso = `${year}-${month.toLowerCase().startsWith("des") ? "12" : "01"}-${String(day).padStart(2, "0")}`;
      if (!expected.has(iso)) continue;
      holidayName(name);
      if (found.has(iso)) throw new Error("Duplicate Akureyri Christmas row: " + iso);
      found.set(iso, normalized(value));
    }
  }
  if (!sawChristmas2026) throw new Error("Missing Akureyri Jól 2026 Christmas group");
  const exceptions = [];
  for (const [day, want] of [...expected].sort((a, b) => a[0] < b[0] ? -1 : 1)) {
    if (!found.has(day)) throw new Error("Missing Akureyri Christmas row: " + day);
    // Compare intervals, not strings: the page writes "06:45-12:00" where
    // the expected map writes "06:45 – 12:00" — same interval.
    const got = icelandInterval(found.get(day));
    const wanted = icelandInterval(want);
    if (JSON.stringify(got) !== JSON.stringify(wanted)) {
      throw new Error(`Changed Akureyri Christmas row ${day}: ${found.get(day)}`);
    }
    exceptions.push({ from: day, to: day, kind: "swim", intervals: wanted });
  }
  return exceptions;
}

const MAIN_POOL_CHRISTMAS = new Map([
  ["2026-12-23", "06:45 – 18:00"],
  ["2026-12-24", "06:45 – 12:00"],
  ["2026-12-25", "Lokað"],
  ["2026-12-26", "11:00 – 19:00"],
  ["2026-12-31", "06:45 – 12:00"],
  ["2027-01-01", "Lokað"],
]);

function parseMainPool(html, source) {
  const $ = load(html);
  const week = winterWeek($);
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: christmasExceptions($, MAIN_POOL_CHRISTMAS),
  };
}

function parseGlerarlaug(html, source) {
  const $ = load(html);
  const week = winterWeek($);
  // Pool timetable (see header): Mon-Fri 06:45-08:00 & 18:00-21:00,
  // Sat-Sun 09:00-14:30. The Apr 2025 crawl's Sunday 09:00-12:00 is
  // superseded — requiring 14:30 throws if the operator ever reverts it.
  const expected = [
    [{ start: 405, end: 480 }, { start: 1080, end: 1260 }],
    [{ start: 405, end: 480 }, { start: 1080, end: 1260 }],
    [{ start: 405, end: 480 }, { start: 1080, end: 1260 }],
    [{ start: 405, end: 480 }, { start: 1080, end: 1260 }],
    [{ start: 405, end: 480 }, { start: 1080, end: 1260 }],
    [{ start: 540, end: 870 }],
    [{ start: 540, end: 870 }],
  ];
  if (JSON.stringify(week) !== JSON.stringify(expected)) {
    throw new Error("Unexpected Glerárlaug winter hours: " + JSON.stringify(week));
  }
  return {
    hours: [regularHours("Vetraropnun (sundlaug)", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

function parseHrisey(html, source) {
  const $ = load(html);
  const week = winterWeek($, [
    "Vetraropnun 17. ágúst til 5. júní",
    "Vetraropnun 19. ágúst til 5. júní",
  ]);
  const expected = [
    [{ start: 900, end: 1140 }], [{ start: 900, end: 1140 }], [{ start: 900, end: 1140 }],
    [{ start: 900, end: 1140 }], [{ start: 900, end: 1080 }],
    [{ start: 780, end: 960 }], [{ start: 780, end: 960 }],
  ];
  if (JSON.stringify(week) !== JSON.stringify(expected)) {
    throw new Error("Unexpected Hrísey winter hours: " + JSON.stringify(week));
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

function parseGrimsey(html, source) {
  const $ = load(html);
  const week = winterWeek($, [
    "Vetraropnun 1. október til 14. maí",
    "Vetraropnun 1. okt. til 14. maí",
  ]);
  const expected = [
    [{ start: 1020, end: 1095 }], [{ start: 1020, end: 1095 }], [{ start: 1020, end: 1095 }],
    [{ start: 1020, end: 1095 }], [{ start: 1020, end: 1095 }], [], [],
  ];
  if (JSON.stringify(week) !== JSON.stringify(expected)) {
    throw new Error("Unexpected Grímsey winter hours: " + JSON.stringify(week));
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

export function parseAkureyriPool(html, source, slug) {
  checkEdition(source);
  if (!isAkureyriPool(slug)) throw new Error("Unknown Akureyri pool: " + slug);
  if (slug === "sundlaug-akureyrar") return parseMainPool(html, source);
  if (slug === "glerarlaug") return parseGlerarlaug(html, source);
  if (slug === "sundlaugin-i-hrisey") return parseHrisey(html, source);
  return parseGrimsey(html, source);
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function akureyriVenuesForRefresh() {
  return Object.entries(akureyriPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseAkureyriPool(html, source, id),
  }));
}
