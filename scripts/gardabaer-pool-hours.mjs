// Garðabær — Ásgarðslaug + Álftaneslaug.
// Pool pages:
//   https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug
//   https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug
// Hub Christmas notice (second fetch, required):
//   https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae
// Captured 2026-12-08 (search snippets from the official pages + fresh hub
// crawl). parseGardabaerPool(html, source, slug, hubHtml) — hubHtml is
// REQUIRED; without it the Christmas reconciliation below cannot run.
//
// Regular hours — the "Opnunartími" SUMMARY lines (current):
//   Ásgarð: "Virka daga: 06:30 til 22:00 Laugardaga: 08:00 til 18:00
//     Sunnudaga: 08:00 til 18:00"
//   Álftanes: "Virka daga: 06:30 til 22:00 Laugardaga: 09:00 til 18:00
//     Sunnudaga: 09:00 til 18:00"
//
// STALE TABLE: the embedded "Almennir opnunartímar" table still says
// Sunnudaga 08:00–22:00 (Ásgarð) / 09:00–22:00 (Álftanes) — the summer
// Sunday extension to 22:00 (1 Jun–30 Sep, then extended to end of Oct
// 2026, council news 09 Oct 2026) has expired, but the table was never
// updated. The parser publishes the summary (18:00) and requires the
// table's Sunday cell to be EITHER the summary value (operator fixed it)
// OR exactly the known-stale 22:00 — any other value throws.
//
// Holiday table "Opnunartímar á helgidögum" (name | time), per pool:
//   Ásgarð: Þorláksmessa 06:30–22:00, Aðfangadagur 08:00–11:30,
//     Jóladagur Lokað, Annar í jólum Lokað, Gamlársdagur 08:00–11:30,
//     Nýársdagur Lokað. (Plus Easter etc. rows — label must be a known
//     holiday, value a valid interval or Lokað.)
//   Álftanes: same, except Aðfangadagur / Gamlársdagur 09:00–11:30.
//
// CHRISTMAS CONFLICT (do not publish through it): the hub notice
// "Opnunartími yfir jól og áramót" says for BOTH pools
// 24 Dec 06:30–11:30 and 31 Dec 06:30–11:30, while the per-pool tables say
// Ásgarð 08:00–11:30 / Álftanes 09:00–11:30. The hub notice and the tables
// AGREE on 23 Dec 06:30–22:00, 25/26 Dec Lokað, 27–30 Dec regular hours
// ("Venjuleg opnun") and 1 Jan Lokað. The parser emits the agreed dates
// and emits 24 + 31 Dec as { unconfirmed: true }. A disagreement on any
// other date, or a Lokað-vs-hours disagreement, throws.
//
// Entry rule: no entry/exit rule is published on the pool pages (a 2023
// news post mentions 30 min before close — not current-page verified),
// so only swim hours are emitted. Do not invent an entry timetable.
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch). The
// live pages are a site-builder layout: the hub Christmas dated lines
// are NOT siblings of their h2 (heading in a header div, lines in a
// separate content div), so the hub notice is parsed from the whole
// page's lines starting at its intro line; each pool page carries TWO
// "Opnunartími" h2s (a card with the schedule lines, and an empty
// section header) — the parser uses the heading whose section holds
// the schedule lines. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  checkEdition, EDITION_END, EDITION_START, elementLines, findHeadings,
  holidayName, icelandInterval, normalized, pageLines,
  parseDayValuePairs, readTables, regularHours, sectionElements,
} from "./iceland-pool-hours-shared.mjs";

export const gardabaerHubUrl = "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const gardabaerPools = {
  asgardslaug: {
    url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/asgardslaug",
    saturday: { start: 480, end: 1080 },
    holidayStart: "08:00",
  },
  alftaneslaug: {
    url: "https://www.gardabaer.is/ithrottir-og-tomstundir/sundlaugar-i-gardabae/alftaneslaug",
    saturday: { start: 540, end: 1080 },
    holidayStart: "09:00",
  },
};

export const isGardabaerPool = slug => Object.hasOwn(gardabaerPools, slug);

// Per-pool Christmas table rows (holiday name -> value). 24/31 Dec rows are
// asserted here AND reconciled against the hub notice below.
const CHRISTMAS_TABLE = {
  asgardslaug: new Map([
    ["Þorláksmessa", "06:30–22:00"],
    ["Aðfangadagur", "08:00–11:30"],
    ["Jóladagur", "Lokað"],
    ["Annar í jólum", "Lokað"],
    ["Gamlársdagur", "08:00–11:30"],
    ["Nýársdagur", "Lokað"],
  ]),
  alftaneslaug: new Map([
    ["Þorláksmessa", "06:30–22:00"],
    ["Aðfangadagur", "09:00–11:30"],
    ["Jóladagur", "Lokað"],
    ["Annar í jólum", "Lokað"],
    ["Gamlársdagur", "09:00–11:30"],
    ["Nýársdagur", "Lokað"],
  ]),
};

const CHRISTMAS_DATES_BY_NAME = new Map([
  ["Þorláksmessa", "2026-12-23"],
  ["Aðfangadagur", "2026-12-24"],
  ["Jóladagur", "2026-12-25"],
  ["Annar í jólum", "2026-12-26"],
  ["Gamlársdagur", "2026-12-31"],
  ["Nýársdagur", "2027-01-01"],
]);

// Hub notice lines (both pools share one notice). Exact text captured.
const HUB_NOTICE = new Map([
  ["23. des. (Þorláksmessa)", "06:30 – 22:00"],
  ["24. des. (aðfangadagur)", "06:30 – 11:30"],
  ["25. des. (jóladagur)", "Lokað"],
  ["26. des. (annar í jólum)", "Lokað"],
  ["27., 28., 29. og 30. des.", "Venjuleg opnun"],
  ["31. des. (gamlársdagur)", "06:30 – 11:30"],
  ["1. jan. (nýársdagur)", "Lokað"],
  ["2. jan.", "Venjuleg opnun"],
]);
const HUB_DATE_BY_LINE = new Map([
  ["23. des. (Þorláksmessa)", "2026-12-23"],
  ["24. des. (aðfangadagur)", "2026-12-24"],
  ["25. des. (jóladagur)", "2026-12-25"],
  ["26. des. (annar í jólum)", "2026-12-26"],
  ["31. des. (gamlársdagur)", "2026-12-31"],
  ["1. jan. (nýársdagur)", "2027-01-01"],
]);

function parseHubNotice(hubHtml) {
  if (!hubHtml) throw new Error("Missing Garðabær hub Christmas notice (second fetch required)");
  const $ = load(hubHtml);
  const headings = findHeadings($, "Opnunartími yfir jól og áramót");
  if (headings.length !== 1) throw new Error("Missing Garðabær hub Christmas heading");
  // The dated lines are NOT siblings of the h2 on the live page (the
  // site builder puts the heading in a header div and the lines in a
  // separate content div inside the same section), so read the whole
  // page's lines and parse the contiguous dated block that starts at
  // the intro line.
  const lines = pageLines($);
  const found = new Map();
  let started = false;
  for (const line of lines) {
    // Intro line before the dated block.
    if (/^Opnunartími sundlauganna/iu.test(line)) { started = true; continue; }
    if (!started) continue;
    const match = /^(\d{1,2}\.\s*(?:des|jan)\.\s*(?:\([^)]+\)\s*)?|27\., 28\., 29\. og 30\. des\.|2\. jan\.)\s*(.+)$/iu.exec(line);
    if (!match) {
      // The dated block is contiguous; once all 8 lines are found, the
      // sports-hall lines that follow are out of scope — stop, don't throw.
      if (found.size === HUB_NOTICE.size) break;
      throw new Error("Unexpected Garðabær hub Christmas line: " + line);
    }
    const [, datePart, value] = match;
    const key = [...HUB_NOTICE.keys()].find(k => normalized(k).replace(/\s+/gu, " ") ===
      normalized(datePart).replace(/\s+/gu, " "));
    if (!key) throw new Error("Unexpected Garðabær hub Christmas date: " + datePart);
    if (found.has(key)) throw new Error("Duplicate Garðabær hub Christmas line: " + key);
    if (normalized(HUB_NOTICE.get(key)) !== normalized(value)) {
      throw new Error(`Changed Garðabær hub Christmas line ${key}: ${value}`);
    }
    found.set(key, value);
  }
  for (const key of HUB_NOTICE.keys()) {
    if (!found.has(key)) throw new Error("Missing Garðabær hub Christmas line: " + key);
  }
  return found;
}

export function parseGardabaerPool(html, source, slug, hubHtml) {
  checkEdition(source);
  const pool = gardabaerPools[slug];
  if (!pool) throw new Error("Unknown Garðabær pool: " + slug);
  const hub = parseHubNotice(hubHtml);
  const $ = load(html);

  // Regular hours from the summary lines (authoritative, current).
  // Two "Opnunartími" h2s exist on the live page: a card whose section
  // holds the schedule lines, and a section header whose section is
  // empty (site-builder layout) — use the heading whose section
  // actually contains a "Virka daga" line.
  const summaryHeadings = findHeadings($, "Opnunartími");
  const summaryHeading = summaryHeadings.find(heading =>
    elementLines($, sectionElements($, heading)).some(line => /^Virka daga:/iu.test(line)));
  if (!summaryHeading) throw new Error("Missing Garðabær Opnunartími section");
  const summaryLines = elementLines($, sectionElements($, summaryHeading));
  // The "Opið í dag frá ..." today-widget line is not a schedule line.
  const scheduleText = normalized(summaryLines
    .filter(line => !/^Opið í dag frá /iu.test(line)).join(" "));
  const pairs = parseDayValuePairs(scheduleText);
  if (pairs.size !== 7) throw new Error("Incomplete Garðabær summary hours");
  const week = [...pairs.entries()].sort((a, b) => a[0] - b[0]).map(([, slots]) => slots);
  const weekday = [{ start: 390, end: 1320 }];
  const weekend = [pool.saturday];
  const expectedWeek = [weekday, weekday, weekday, weekday, weekday, weekend, weekend];
  if (JSON.stringify(week) !== JSON.stringify(expectedWeek)) {
    throw new Error("Unexpected Garðabær summary hours: " + JSON.stringify(week));
  }

  // Embedded "Almennir opnunartímar" table: must agree with the summary,
  // except the Sunday cell which may still hold the known-stale 22:00.
  const tables = readTables($, [$("body")[0]]);
  const regular = tables.find(table => table[0]?.[0] === "Almennir opnunartímar");
  if (!regular) throw new Error("Missing Garðabær regular-hours table");
  const regularRows = new Map(regular.slice(1).map(row => [row[0], row[1]]));
  if (normalized(regularRows.get("Virkir dagar") ?? "") !== "06:30–22:00") {
    throw new Error("Garðabær regular table disagrees on weekdays: " + String(regularRows.get("Virkir dagar")));
  }
  const saturdayCell = normalized(regularRows.get("Laugardaga") ?? "");
  const saturdayExpected = slug === "asgardslaug" ? "08:00–18:00" : "09:00–18:00";
  if (saturdayCell !== saturdayExpected) {
    throw new Error("Garðabær regular table disagrees on Saturday: " + saturdayCell);
  }
  const sundayCell = normalized(regularRows.get("Sunnudaga") ?? "");
  const sundayExpected = saturdayExpected;
  const sundayStale = slug === "asgardslaug" ? "08:00–22:00" : "09:00–22:00";
  if (sundayCell !== sundayExpected && sundayCell !== sundayStale) {
    throw new Error("Garðabær regular table Sunday is neither current nor known-stale: " + sundayCell);
  }

  // Holiday table "Opnunartímar á helgidögum": assert the Christmas rows
  // exactly; other rows must be known holidays with a valid value.
  const holiday = tables.find(table => table[0]?.[0] === "Opnunartímar á helgidögum");
  if (!holiday) throw new Error("Missing Garðabær holiday table");
  const tableChristmas = new Map();
  for (const row of holiday.slice(1).filter(r => r.some(Boolean))) {
    if (row.length !== 2) throw new Error("Unexpected Garðabær holiday row shape: " + row.join(" | "));
    const [label, value] = row;
    const name = holidayName(label);
    if (CHRISTMAS_TABLE[slug].has(name)) {
      if (normalized(CHRISTMAS_TABLE[slug].get(name)) !== normalized(value)) {
        throw new Error(`Changed Garðabær holiday row ${name}: ${value}`);
      }
      tableChristmas.set(name, value);
    } else if (!/^lokað$/iu.test(value)) {
      icelandInterval(value); // must be a valid interval or Lokað
    }
  }
  for (const name of CHRISTMAS_TABLE[slug].keys()) {
    if (!tableChristmas.has(name)) throw new Error("Missing Garðabær holiday row: " + name);
  }

  // Reconcile table vs hub notice per date. Agree -> emit. Start-time-only
  // disagreement (same end, both intervals) -> unconfirmed. Anything else
  // (Lokað vs hours, different end) -> throw.
  const exceptions = [];
  for (const [name, day] of [...CHRISTMAS_DATES_BY_NAME].sort((a, b) => a[1] < b[1] ? -1 : 1)) {
    const tableValue = normalized(tableChristmas.get(name));
    const hubLine = [...HUB_DATE_BY_LINE.entries()].find(([, d]) => d === day)?.[0];
    const hubValue = normalized(hub.get(hubLine));
    const tableSlots = icelandInterval(tableValue);
    const hubSlots = hubValue === "Venjuleg opnun" ? null : icelandInterval(hubValue);
    if (hubSlots !== null && JSON.stringify(tableSlots) === JSON.stringify(hubSlots)) {
      exceptions.push({ from: day, to: day, kind: "swim", intervals: tableSlots });
      continue;
    }
    if (hubSlots !== null && tableSlots.length === 1 && hubSlots.length === 1 &&
        tableSlots[0].end === hubSlots[0].end && tableSlots[0].start !== hubSlots[0].start) {
      // KNOWN CONFLICT, 24 + 31 Dec only: hub 06:30 vs table 08:00/09:00 start.
      exceptions.push({ from: day, to: day, kind: "swim", unconfirmed: true });
      continue;
    }
    throw new Error(`Garðabær Christmas disagreement on ${day}: table ${tableValue} vs hub ${hubValue}`);
  }

  return {
    hours: [regularHours("Opnunartími", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions,
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// Each pool needs its own page PLUS the shared hub Christmas notice
// (extraUrl); the runner downloads both inside one per-venue try/catch.
export function gardabaerVenuesForRefresh() {
  return Object.entries(gardabaerPools).map(([slug, { url }]) => ({
    slug, url, extraUrl: gardabaerHubUrl,
    parse: (html, source, id, extraHtml) => parseGardabaerPool(html, source, id, extraHtml),
  }));
}
