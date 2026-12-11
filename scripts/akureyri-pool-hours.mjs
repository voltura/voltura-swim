// Akureyri — 4 pools on akureyri.is, one URL pattern
// /ithrottir/sundlaugar/<slug>.
//   Sundlaug Akureyrar: https://www.akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar
//   Glerárlaug:          https://www.akureyri.is/ithrottir/sundlaugar/glerarlaug
//   Hrísey:              https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-hrisey
//   Grímsey:             https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey
//
// Page shape (raw HTML fetched 2026-12-09, curl — the rendered-text
// captures from round 2 were WRONG about the table layout):
// - Main pool, Glerárlaug, Hrísey: ONE combined hours table under the h2
//   "Opnunartímar" (not two tables): a "Vetraropnun ..." label row, the
//   winter weekday rows, a "Sumaropnun ..." label row, the summer rows.
//   Weekday rows are [day label, times]; labels are abbreviated
//   ("Mán. – föstudaga:", "Lau. - sunnudaga") and weekend rows may
//   carry no colon ("Laugardaga" / "09:00 – 14:30").
// - A second table on the same pages is the Christmas table, headed
//   "Afgreiðslutími um jól og áramót / Holiday opening hours", with
//   3-column rows [Icelandic "23. des. Þorláksmessa", English
//   "23rd December", time]. There is NO "Jól 2026" year group and NO
//   "Afgreiðslutími frídaga" section — the round-2 grouped shape was a
//   stale-crawl artefact. The live Christmas tables are current and
//   their values are published below.
// - Grímsey: NO tables and NO "Opnunartímar" heading at all — the hours
//   are one line under "Opnunartími:": "Alla virka daga 17.00-18.15
//   Lokað um helgar". Parsed from that line; no summer hours are
//   published on the page (the summer 17:30–18:45 values are
//   research-only and are NOT asserted here).
//
// Glerárlaug footnote: the winter weekday row reads "6:45 – 8:00 og
// 16:00* – 21:00" and the page carries "*Aðeins opið á útisvæði
// 16:00-18:00" — the * marks the outdoor-area-only window 16:00–18:00
// (pots + sauna); the pool itself opens 18:00. The emitted timetable
// is the POOL timetable (Mon–Fri 06:45–08:00 & 18:00–21:00,
// Sat–Sun 09:00–14:30). The parser asserts the footnote line, checks
// the starred interval starts where the footnote starts, and moves the
// pool opening to the footnote's end — a changed footnote throws.
//
// Main pool Christmas (published, live table): 23 Dec 06:45–18:00,
// 24 Dec 06:45–12:00, 25 Dec closed, 26 Dec 11:00–19:00,
// 31 Dec 06:45–12:00, 1 Jan closed. 27–30 Dec are not listed ->
// regular hours apply (a holiday table lists exceptions; unlisted
// ordinary days follow the regular week).
// Glerárlaug Christmas (published, live table — round 2 called it
// unpublished from the stale crawl): 23 Dec 06:45–13:00,
// 24 Dec 06:45–12:00, 25 Dec closed, 26 Dec closed,
// 31 Dec 06:45–12:00, 1 Jan closed. (28–30 Dec are listed at
// 06:45–21:00 — regular-hours overrides outside the six CHRISTMAS_DATES;
// they are read and skipped, not emitted.)
// Hrísey Christmas (published, live table — round 2 left it unconfirmed
// over a 27–29 Dec conflict that the live table resolves): all six
// dates LOKAÐ.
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
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch of all
// four pages; the combined-table shape, the 3-column Christmas tables,
// the Glerárlaug footnote and the Grímsey one-line hours were found
// then). Wired 2026-12-09 via scripts/iceland-pool-hours-registry.mjs
// except Grímsey (winter hours need phone verification) — see that registry.
// Live validation on Lenovo is still outstanding.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, checkEdition, CHRISTMAS_DATES,
  EDITION_END, EDITION_START, findHeadings, holidayName, icelandInterval,
  interval, normalized, pageLines, pageTables, parseWeekdayLine,
  regularHours, requireSeasonLabel, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const akureyriPools = {
  "sundlaug-akureyrar": { url: "https://www.akureyri.is/ithrottir/sundlaugar/sundlaug-akureyrar" },
  glerarlaug: { url: "https://www.akureyri.is/ithrottir/sundlaugar/glerarlaug" },
  "sundlaugin-i-hrisey": { url: "https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-hrisey" },
  "sundlaugin-i-grimsey": { url: "https://www.akureyri.is/ithrottir/sundlaugar/sundlaugin-i-grimsey" },
};

export const isAkureyriPool = slug => Object.hasOwn(akureyriPools, slug);

// Exact winter labels, per pool (live pages, 2026-12-09). The main pool
// keeps its annual-drift variant (24 Aug–31 May, seen on the 2025 crawl).
const WINTER_LABELS = {
  "sundlaug-akureyrar": ["Vetraropnun 29. ágúst til 30. maí", "Vetraropnun 24. ágúst til 31. maí"],
  glerarlaug: ["Vetraropnun 24. ágúst til 2. júní"],
  "sundlaugin-i-hrisey": ["Vetraropnun 17. ágúst til 5. júní", "Vetraropnun 19. ágúst til 5. júní"],
};

// One table in the document whose first cell matches `prefix`.
function tableStartingWith(tables, prefix, what) {
  const found = tables.filter(table => prefix.test(normalized(table[0]?.[0] ?? "")));
  if (found.length !== 1) throw new Error(`Expected exactly one Akureyri ${what} table, found ${found.length}`);
  return found[0];
}

// Split the combined hours table at its "Sumaropnun" label row.
function splitHoursTable(table) {
  const winterLabel = normalized(table[0]?.[0] ?? "");
  if (!/^Vetraropnun/iu.test(winterLabel)) throw new Error("Missing Akureyri winter label row");
  const summerAt = table.findIndex((row, index) => index > 0 && /^Sumaropnun/iu.test(normalized(row[0] ?? "")));
  if (summerAt < 0) throw new Error("Missing Akureyri summer label row");
  return {
    winterLabel,
    winterRows: table.slice(1, summerAt),
    summerRows: table.slice(summerAt + 1),
  };
}

// Parse [day label, times] rows into a week. `footnote` (Glerárlaug only)
// is { start, end } from "*Aðeins opið á útisvæði HH:MM-HH:MM": a
// starred interval opens for the pool at the footnote's end.
function parseHoursRows(rows, footnote) {
  const groups = rows.map(row => {
    if (row.length < 2 || !row[0] || !row[1]) {
      throw new Error("Unexpected Akureyri hours row: " + row.join(" | "));
    }
    let value = normalized(row[1]);
    if (value.includes("*")) {
      if (!footnote) throw new Error("Unexpected Akureyri starred hours row: " + row.join(" | "));
      const replaced = value.replace(
        /(\d{1,2}:\d{2})\*\s*[–—-]\s*(\d{1,2}:\d{2})/u,
        (_, start, end) => {
          if (normalized(start) !== footnote.start) {
            throw new Error("Unexpected Akureyri starred interval: " + value);
          }
          return `${footnote.end} – ${end}`;
        });
      if (replaced.includes("*")) throw new Error("Unparsed Akureyri starred interval: " + value);
      value = replaced;
    }
    return parseWeekdayLine(`${normalized(row[0]).replace(/:$/u, "")}: ${value}`);
  });
  return buildWeek(groups);
}

function glerarlaugFootnote(lines) {
  const line = lines.find(candidate => /^\*Aðeins opið á útisvæði \d{1,2}:\d{2}-\d{1,2}:\d{2}$/u.test(normalized(candidate)));
  if (!line) throw new Error("Missing Glerárlaug outdoor-area footnote");
  const match = /^.* (\d{1,2}:\d{2})-(\d{1,2}:\d{2})$/u.exec(normalized(line));
  return { start: match[1], end: match[2] };
}

// Winter week from the combined hours table; the summer rows must parse
// (guard) but are not published — summer is outside the edition window.
function winterWeek($, slug) {
  const tables = pageTables($);
  const table = tableStartingWith(tables, /^Vetraropnun/iu, "hours");
  const { winterLabel, winterRows, summerRows } = splitHoursTable(table);
  requireSeasonLabel(winterLabel, WINTER_LABELS[slug]);
  const footnote = slug === "glerarlaug" ? glerarlaugFootnote(pageLines($)) : null;
  const week = parseHoursRows(winterRows, footnote);
  parseHoursRows(summerRows, footnote);
  return week;
}

// Christmas table: one table headed "Afgreiðslutími um jól og áramót /
// Holiday opening hours", rows [Icelandic "23. des. Þorláksmessa",
// English "23rd December", time]. `expected` maps ISO date -> required
// value ("HH:MM - HH:MM" or "Lokað"). Rows outside `expected` (e.g.
// Glerárlaug's 28–30 Dec regular-hours rows) are read and skipped.
function christmasExceptions($, expected) {
  const tables = pageTables($);
  const table = tableStartingWith(tables, /^Afgreiðslutími um jól/iu, "Christmas");
  const found = new Map();
  for (const row of table.slice(1)) {
    if (row.length < 3) continue;
    const [icelandic, , value] = row;
    const match = /^(\d{1,2})\. (desember|des|janúar|jan)\.?\s*(.*)$/iu.exec(normalized(icelandic));
    if (!match) continue;
    const [, day, month, name] = match;
    const year = month.toLowerCase().startsWith("des") ? "2026" : "2027";
    const iso = `${year}-${month.toLowerCase().startsWith("des") ? "12" : "01"}-${String(day).padStart(2, "0")}`;
    if (!expected.has(iso)) continue;
    if (name) holidayName(name);
    if (found.has(iso)) throw new Error("Duplicate Akureyri Christmas row: " + iso);
    found.set(iso, normalized(value));
  }
  const exceptions = [];
  for (const [day, want] of [...expected].sort((a, b) => (a[0] < b[0] ? -1 : 1))) {
    if (!found.has(day)) throw new Error("Missing Akureyri Christmas row: " + day);
    // Compare intervals, not strings: the page writes "6:45 - 18:00"
    // where the expected map writes "06:45 – 18:00" — same interval.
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

const GLERARLAUG_CHRISTMAS = new Map([
  ["2026-12-23", "06:45 – 13:00"],
  ["2026-12-24", "06:45 – 12:00"],
  ["2026-12-25", "Lokað"],
  ["2026-12-26", "Lokað"],
  ["2026-12-31", "06:45 – 12:00"],
  ["2027-01-01", "Lokað"],
]);

const HRISEY_CHRISTMAS = new Map(CHRISTMAS_DATES.map(day => [day, "Lokað"]));

function parseMainPool(html, source) {
  const $ = load(html);
  const headings = findHeadings($, "Opnunartímar");
  if (headings.length !== 1) throw new Error("Missing Akureyri Opnunartímar section");
  const week = winterWeek($, "sundlaug-akureyrar");
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: christmasExceptions($, MAIN_POOL_CHRISTMAS),
  };
}

function parseGlerarlaug(html, source) {
  const $ = load(html);
  const headings = findHeadings($, "Opnunartímar");
  if (headings.length !== 1) throw new Error("Missing Akureyri Opnunartímar section");
  const week = winterWeek($, "glerarlaug");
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
    exceptions: christmasExceptions($, GLERARLAUG_CHRISTMAS),
  };
}

function parseHrisey(html, source) {
  const $ = load(html);
  const headings = findHeadings($, "Opnunartímar");
  if (headings.length !== 1) throw new Error("Missing Akureyri Opnunartímar section");
  const week = winterWeek($, "sundlaugin-i-hrisey");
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
    exceptions: christmasExceptions($, HRISEY_CHRISTMAS),
  };
}

function parseGrimsey(html, source) {
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, ["Opnunartími:", "Alla virka daga 17.00-18.15 Lokað um helgar"]);
  // "Alla virka daga 17.00-18.15" — Mon-Fri 17:00-18:15; weekends closed.
  const match = /^Alla virka daga (\d{1,2}\.\d{2})-(\d{1,2}\.\d{2}) Lokað um helgar$/u
    .exec(normalized(lines.find(line => normalized(line).startsWith("Alla virka daga"))));
  if (!match) throw new Error("Unexpected Grímsey hours line");
  const slot = interval(`${match[1]}-${match[2]}`);
  const day = [slot];
  return {
    hours: [regularHours("Vetraropnun", "swim",
      [day, day, day, day, day, [], []], EDITION_START, EDITION_END, source)],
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
