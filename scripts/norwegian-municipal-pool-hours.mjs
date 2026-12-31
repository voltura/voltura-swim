import { adoPool } from "./norwegian-ado-hours.mjs";
import { vardoPool } from "./norwegian-vardo-hours.mjs";
import { grotteHolidayPool } from "./norwegian-grottebadet-holiday.mjs";
import { kjennPool } from "./norwegian-kjenn-hours.mjs";
import { moaPool } from "./norwegian-moa-hours.mjs";
import { norwayAuditPools } from "./norway-audit-winter-hours.mjs";
import { tromsoChristmasProgramme, tromsoHolidayUrl } from "./norwegian-tromso-christmas.mjs";
import { nordnesPool } from "./norwegian-nordnes-hours.mjs";
import { baerumHolidayPools } from "./norwegian-baerum-holiday-closures.mjs";
import { husebyPool } from "./norwegian-husebybadet-hours.mjs";
import { aquaramaPool } from "./norwegian-aquarama-pool-hours.mjs";
import { narvikPools } from "./norwegian-narvik-pool-hours.mjs";
import { gaustadPool } from "./norwegian-gaustad-pool-hours.mjs";
import { ostfoldbadetPool } from "./norwegian-ostfoldbadet-hours.mjs";
import { sarpsborgPool } from "./norwegian-sarpsborg-pool-hours.mjs";
import { knapstadPool } from "./norwegian-knapstad-pool-hours.mjs";
import { porsgrunnPools } from "./norwegian-porsgrunn-pool-hours.mjs";
import { roykenbadetPool } from "./norwegian-roykenbadet-hours.mjs";
import { flaaPool, aukraPool } from "./norwegian-flaa-aukra-hours.mjs";
import { moreSchoolPools } from "./norwegian-more-school-hours.mjs";
import { publicProgrammes } from "./norwegian-public-programmes.mjs";
// Norwegian municipal pool-hour adapters (round 5, 2026-12-08/09) — WIRED 2026-12-09 (see Status below).
// Round 1–4 venues (see round-4 file header) plus round-5 changes:
// - Risenga + Holmen (Asker) NEW, Christmas exceptions only (weeks 52–53,
//   21 Dec 2026–1 Jan 2027) from the official "Avvikende åpningstider
//   Askerbadene" page, published 25.11.2026 and fetched 2026-12-08 23:02
//   UTC. The weeks 52–53 warm-water PDFs (published 08.12.2026) cross-check
//   the building hours but are NOT parsed. Ordinary week NOT parsed: the
//   hall pages' ordinary-hours blocks were seen only in the search index,
//   not in a direct text fetch, so no strict selector can be written from
//   captured HTML. Ticket-sales rule (45 min vs 1 hour) conflicts between
//   official Asker pages — not validated, not published.
// Status 2026-12-09: the 24 plain-fetch parsers validated against live
// raw HTML are WIRED into scripts/prepare-nordic-catalogue.mjs via the
// norwegianPools registry below. The 5 JavaScript-only venues are wired
// too, with a Playwright browser source
// (scripts/norwegian-browser-source.mjs): plain fetch stays the default,
// the browser renders the page only when the plain HTML carries no
// timetable. Rendered-DOM validation on Lenovo is still outstanding for
// those five before relying on them in production.
// The parsers below follow the strict, fail-closed contract of
// scripts/nordic-public-hours.mjs (parseBergenPool / parseStavangerPool /
// parseAarhusPool) and scripts/danish-municipal-pool-hours.mjs: exactly one
// timetable block, a complete 7-day week (except days the operator page is
// reviewed as omitting because the hall is closed there — a missing line for
// those days is treated as closed, a line with hours throws), dated
// exceptions only from an allow-list, and a dated edition window. The
// 24 plain-fetch parsers were validated 2026-12-09 against live raw HTML
// fetched on the build VM; the 5 JavaScript-only venues are wired via the
// Playwright browser source and still need rendered-DOM validation on
// Lenovo. Each parser must still be run against live HTML on Lenovo before
// relying on the wired venues in production. A changed page must throw,
// never publish wrong hours.
//
// Resilience (Sweden-verified, see scripts/nordic-source-resilience.mjs):
// parsers are pure — they return new hours or throw, and never mutate their
// input. A parser throw must fail ONLY that venue: the caller
// (prepare-nordic-catalogue.mjs per-venue try/catch, or refreshNordicBatch)
// logs the failure, keeps the prior section verbatim with its old checkedAt,
// and continues with the next venue. checkedAt is stamped on success only,
// never on failure, so src/availability.ts fresh() (3 h staleness window)
// keeps working. A failed fetch must never wipe last-good hours to unknown.
//
// Pool facts, contacts, amenities and spa are NOT returned here. Those go
// via the reviewed seed (applyReviewedSections in
// scripts/prepare-nordic-catalogue.mjs). Do not mix the two paths without a
// source-precedence rule.
//
// One parser in this file VERIFIES but REFUSES to publish, by design:
// - Pirbadet: the operator page text and its structured-data block disagree
//   on Saturday/Sunday opening (09:00 vs 10:00). Round 2 RESOLVED this in
//   favour of the visible page text (see parsePirbadetPool): the 2022 news
//   post documents the change to 09:00, the EN page agrees, and every
//   secondary source agrees; the structured-data block is a stale Squarespace
//   SEO block. The parser now publishes from the visible timetable and still
//   throws on ANY change to it.
// - Lustrabadet: round 1/2 refused to publish because the Christmas schedule
//   had a hole (26–27 Dec unpublished). Round 3 RESOLVED it (see
//   parseLustrabadetPool): 26–27 Dec are ordinary Sat/Sun hours — every
//   December day that deviates from ordinary hours IS listed on the page,
//   and the weekend already runs 10:00–17:00, so there is nothing to list.
//   The parser now publishes; 1 Jan 2027 is still unpublished and outside
//   the Christmas coverage (exceptions end 31 Dec). Round 4 checked the
//   "Januar — 1. januar: 10:00–17:00" line on the same page: it sits under
//   "Spesielle opningstider 2026", a list of the whole year 2026, so it is
//   1 Jan 2026 (past), NOT 1 Jan 2027 — do not extend the edition to it.
// - Kippermoen publishes CHRISTMAS EXCEPTIONS ONLY (no ordinary week):
//   the ordinary week is still secondary-only, so the parser returns
//   hours: []. The wiring must accept an exceptions-only result (or this
//   parser must be paired with an ordinary-week parser later) — see
//   parseKippermoenPool and README.md. Do not wire it as a week parser.
// See README.md for the full per-venue validation status.
import { load } from "cheerio";
import { isDeepStrictEqual } from "node:util";
import { bakkenteigenPublicAdapter } from "./norwegian-bakkenteigen-access.mjs";
import { askerPublicPool } from "./norwegian-asker-public-hours.mjs";
import { larvikPools } from "./norwegian-larvik-pool-hours.mjs";
import { solaPools } from "./norwegian-sola-pool-hours.mjs";
import { sandnesPools } from "./norwegian-sandnes-pool-hours.mjs";

const noWeekdays = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
// Nynorsk spellings the Høyangerbadet sub-page uses alongside Bokmål
// ("Mandag: Stengt", "Tysdag: 17.00 - 21.00", "Laurdag", "Sundag").
// Validated against live rendered DOM 2026-12-09: the page mixes the two,
// so the shared pattern must accept both.
const nynorskDayIndexesMap = { "måndag": 0, "tysdag": 1, "laurdag": 5, "sundag": 6 };
const dayNamePattern = "(?:mandag|måndag|tirsdag|tysdag|onsdag|torsdag|fredag|lørdag(?:er)?|laurdag|søndag(?:er)?|sundag)";
const dayPartPattern = new RegExp(`^((${dayNamePattern})(?:\\s*(?:,|og|[-–])\\s*${dayNamePattern})*)\\s*,?\\s*[:\\-–]?\\s*(.+)$`, "iu");
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

function assertEdition(source, from, to) {
  const today = dateIn(source, "Europe/Oslo");
  if (today < from || today > to) throw new Error(`Norwegian municipal timetable needs review for the next edition (checked ${today}, edition ${from}–${to})`);
}

const timetable = (label, kind, week, validFrom, validTo, source, extras = {}) =>
  ({ label, kind, week, validFrom, validTo, source, notes: [], ...extras });
const closedDay = (date, kind = "swim") => ({ from: date, to: date, kind, intervals: [] });
const exceptionDay = (date, slots, kind = "swim") => ({ from: date, to: date, kind, intervals: slots });

function dateRange(from, to) {
  const days = [];
  for (let d = new Date(from + "T00:00:00Z"); d <= new Date(to + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

// Christmas schedule as reviewed data: { "2026-12-24": [], "2026-12-27": [{start, end}] }.
// With requireCoverage the schedule must cover every date in [from, to]; a
// hole throws instead of silently falling back to regular hours for that day.
function christmasExceptions(schedule, { from, to, requireCoverage = false } = {}) {
  if (requireCoverage && from && to) {
    const missing = dateRange(from, to).filter(day => !Object.hasOwn(schedule, day));
    if (missing.length) throw new Error(`Christmas timetable incomplete: no hours published for ${missing.join(", ")}`);
  }
  return Object.entries(schedule).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, slots]) => exceptionDay(day, slots));
}

function parseSlot(raw, labels) {
  const match = /^(?:kl\.?|klokken)?\s*(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?(?:\s+(.+))?$/u.exec(normalized(raw));
  if (!match) throw new Error(`Unrecognised Norwegian public swim interval: ${raw}`);
  const [, sh, sm = "00", eh, em = "00", label] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid Norwegian public swim interval");
  if (label === undefined) return { start, end };
  const spec = labels[normalized(label).toLowerCase()];
  if (!spec) throw new Error(`Unreviewed Norwegian swim session label: ${label}`);
  return { start, end, ...(spec.restricted ? { restricted: true } : {}), ...(spec.note ? { note: spec.note } : {}) };
}

function dayIndexes(part) {
  const names = [...part.toLowerCase().matchAll(new RegExp(dayNamePattern, "gu"))]
    .map(([word]) => {
      const cleaned = word.replace(/^(lørdag|søndag)er$/u, "$1");
      if (Object.hasOwn(nynorskDayIndexesMap, cleaned)) return nynorskDayIndexesMap[cleaned];
      return noWeekdays.indexOf(cleaned);
    });
  if (!names.length || names.some(index => index < 0)) throw new Error(`Unknown Norwegian weekday: ${part}`);
  const isRange = /[-–]/u.test(part) && names.length === 2 && !/,/u.test(part) && !/\bog\b/u.test(part);
  if (!isRange) return names;
  const [first, last] = names;
  if (last < first) throw new Error(`Norwegian weekday range runs backwards: ${part}`);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

// Nynorsk weekday names, as used on the Osbadet, Voldabadet and Lustrabadet
// pages ("Måndag, tysdag og torsdag", "LAURDAG", "Tysdag"). Same contract
// as dayIndexes: a list or a "–" range, anything else throws.
const nynorskDays = { "måndag": 0, "tysdag": 1, "onsdag": 2, "torsdag": 3, "fredag": 4, "laurdag": 5, "søndag": 6 };
const nynorskDayPattern = "(?:måndag|tysdag|onsdag|torsdag|fredag|laurdag|søndag)";
function nynorskDayIndexes(part) {
  const cleaned = part.toLowerCase().replace(/[:.]$/u, "");
  const names = [...cleaned.matchAll(new RegExp(nynorskDayPattern, "gu"))].map(([word]) => nynorskDays[word]);
  if (!names.length || names.some(index => index === undefined)) throw new Error(`Unknown Norwegian weekday: ${part}`);
  const isRange = /[-–]/u.test(cleaned) && names.length === 2 && !/,/u.test(cleaned) && !/\bog\b/u.test(cleaned);
  if (!isRange) return names;
  const [first, last] = names;
  if (last < first) throw new Error(`Norwegian weekday range runs backwards: ${part}`);
  return Array.from({ length: last - first + 1 }, (_, i) => first + i);
}

// Parse Norwegian weekday lines ("Mandag 06.15-21.00",
// "Tirsdag og torsdag 06.30-08.00 morgensvømming og 11.00-20.00",
// "Lørdag - søndag 09.00-18.00", "Mandag Lukket"). Exactly one timetable
// block, no duplicates, no leftover text. Returns the week with `null` for
// any day not listed on the page — callers decide what a missing day means.
// `ignoreParagraphs` allow-lists specific stale paragraphs (Ringeriksbadet:
// the therapy-pool notice "frem til og med 3. desember" — the date is
// part of the match, so a re-issued notice with a new date stops matching
// and the parser throws instead of silently ignoring it).
function parseNorwegianWeekPartial(html, source, { anchor, venueId, id, labels = {}, edition, blockHeading, scope = "main", ignoreParagraphs = [] }) {
  assertEdition(source, edition[0], edition[1]);
  if (id !== venueId) throw new Error(`Not a ${anchor} pool`);
  const $ = load(html);
  $("br").replaceWith("\n");
  // Most pages carry a <main>; a few (Hitrahallen's WordPress theme) do not,
  // so those parsers pass scope: "body". The reviewed-week comparison below
  // still guards the result — a wrong block throws instead of publishing.
  const root = scope === "body" ? $("body") : $("main");
  const page = normalized(root.text());
  if (!page.toLowerCase().includes(anchor.toLowerCase())) throw new Error(`Missing ${anchor} timetable page`);
  // `blockHeading` selects the timetable block by its preceding heading, for
  // pages that carry several weekday-bearing blocks (Pirbadet pool/café/
  // Christmas; Øygarden four venues on one page). Without it, exactly one
  // candidate paragraph must exist, as before.
  let blockText;
  if (blockHeading) {
    const headings = root.find("h1, h2, h3, h4, h5, h6").toArray()
      .filter(node => normalized($(node).text()).toLowerCase().includes(blockHeading.toLowerCase()));
    if (headings.length !== 1) throw new Error(`Norwegian municipal timetable changed: heading "${blockHeading}" not found`);
    const lines = [];
    let node = $(headings[0]).next();
    while (node.length && !/^h[1-6]$/iu.test(node[0].tagName ?? "")) {
      if (node.is("p")) lines.push($(node).text());
      node = node.next();
    }
    if (!lines.length) throw new Error(`Norwegian municipal timetable changed: no timetable under heading "${blockHeading}"`);
    blockText = lines.join("\n");
  } else {
    const paragraphs = root.find("p").toArray().map(node => $(node).text());
    const candidates = paragraphs
      .filter(text => !ignoreParagraphs.some(pattern => pattern.test(text)))
      .filter(text => noWeekdays.some(day => text.toLowerCase().includes(day)));
    if (candidates.length !== 1) throw new Error("Norwegian municipal timetable changed: timetable block not found");
    blockText = candidates[0];
  }
  const week = Array(7).fill(null);
  for (const raw of blockText.split("\n").map(normalized).filter(Boolean)) {
    const match = dayPartPattern.exec(raw);
    if (!match) {
      // A line with no weekday and no clock time is a note, not a timetable
      // row (Pirbadet: "Siste inngang er 1 time og 15 minutter før
      // stengetid."). Anything that looks like timetable content but does
      // not parse still throws — it is never silently skipped.
      if (noWeekdays.some(day => raw.toLowerCase().includes(day)) || /\d{1,2}[.:]\d{2}/u.test(raw)) {
        throw new Error(`Norwegian public timetable changed: ${raw}`);
      }
      continue;
    }
    const [, daysPart, , value] = match;
    const days = dayIndexes(daysPart);
    const closed = /^(?:lukket|stengt)\.?$/iu.test(value);
    const slots = closed ? [] : value.split(/\s+og\s+|\s*\+\s*/u).map(slot => parseSlot(slot, labels));
    if (!days.length || (!slots.length && !closed)) throw new Error(`Unexpected Norwegian swim hours: ${raw}`);
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Norwegian swim hours");
    }
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Norwegian weekday");
      week[index] = slots;
    }
  }
  return week;
}

// Full-week version: exactly 7 days, no duplicates, no leftover text.
// `closedIfMissing` lists weekday indexes (0 = Monday) that the operator
// page is known not to list because the hall is closed that day: a missing
// line is treated as closed, a "Lukket" line is accepted, but a line with
// hours for that day throws — it contradicts the reviewed fact. Every
// other missing day still throws, so a changed page can never publish
// wrong hours.
function parseNorwegianWeek(html, source, { closedIfMissing = [], ...options }) {
  const week = parseNorwegianWeekPartial(html, source, options);
  for (const index of closedIfMissing) {
    if (week[index] === null) {
      week[index] = [];
    } else if (week[index].length > 0) {
      throw new Error(`Norwegian timetable changed: ${noWeekdays[index]} is closed in the reviewed timetable but the page now lists hours`);
    }
  }
  if (week.includes(null)) throw new Error("Norwegian timetable is incomplete");
  return week;
}

// Parse one "HH.MM–HH.MM" / "HH:MM - HH:MM" interval (both separators and both
// dash styles occur on Norwegian municipal pages). Throws on anything else.
function parseClockRange(raw) {
  const match = /^(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})$/u.exec(normalized(raw));
  if (!match) throw new Error(`Unrecognised Norwegian time interval: ${raw}`);
  const [, sh, sm, eh, em] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid Norwegian time interval");
  return { start, end };
}

// Table timetables (Horten, Frolandia, Råholt): find the heading, then the
// first <table> after it in document order, and return its rows as arrays of
// normalised cell texts (header row included). The table is not always a
// sibling of the heading — Horten and Frolandia wrap it in a <div> — so the
// scan walks <main> in document order and stops at the next heading.
// Exactly one matching heading and one table; anything else throws. Callers
// validate the rows against their reviewed shape — a changed table must
// throw, never publish wrong hours.
function tableRowsAfterHeading(html, headingText) {
  const $ = load(html);
  const headings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()).toLowerCase().includes(headingText.toLowerCase()));
  if (headings.length !== 1) throw new Error(`Norwegian table timetable changed: heading "${headingText}" not found`);
  const elements = $("main *").toArray();
  const headingIndex = elements.indexOf(headings[0]);
  let table = null;
  for (let i = headingIndex + 1; i < elements.length; i += 1) {
    const node = elements[i];
    if (/^h[1-6]$/iu.test(node.tagName ?? "")) break;
    if (node.tagName === "table") {
      table = node;
      break;
    }
  }
  if (!table) throw new Error(`Norwegian table timetable changed: no table under heading "${headingText}"`);
  return $(table).find("tr").toArray().map(row =>
    $(row).find("th, td").toArray().map(cell => normalized($(cell).text())));
}

// Table timetables whose heading is ambiguous (the Nordre Follo pages carry
// several "Åpningstider" headings, and "Åpningstider julen 2026" also
// contains the word): find the ONE table in <main> whose header row equals
// the reviewed header. Anything else throws. Callers validate the rows
// against their reviewed shape. `scope: "body"` is for pages with no
// <main> (Jessheimbadet's rendered page has none — its tables sit in
// <body> directly).
function tableByHeader(html, header, scope = "main") {
  const $ = load(html);
  const tables = $(`${scope} table`).toArray().map(table =>
    $(table).find("tr").toArray().map(row =>
      $(row).find("th, td").toArray().map(cell => normalized($(cell).text()))));
  const matches = tables.filter(rows => rows.length && JSON.stringify(rows[0]) === JSON.stringify(header));
  if (matches.length !== 1) throw new Error(`Norwegian table timetable changed: expected exactly one table with header ${header.join(" | ")}`);
  return matches[0];
}

// --- Tromsøbadet -----------------------------------------------------------
// Hours verified 2026-12-08 (tromsobadet.no/apningstider, direct fetch):
// Mon–Fri 06:15–21:00, Sat–Sun 09:00–18:00. Last entry 1 h before closing.
// Normally closed 17 May, 24, 25 Dec (17 May is outside this edition window).
export const tromsobadetPoolUrl = id => id === "no-tromsobadet" ? "https://www.tromsobadet.no/apningstider" : undefined;
// The legacy parser reviews the ordinary table and its gym cross-check. The
// live registration requires the separate, visible dated Christmas edition.
const tromsobadetReviewedWeek = [
  [{ start: 375, end: 1260 }],
  [{ start: 375, end: 1260 }],
  [{ start: 375, end: 1260 }],
  [{ start: 375, end: 1260 }],
  [{ start: 375, end: 1260 }],
  [{ start: 540, end: 1080 }],
  [{ start: 540, end: 1080 }],
];
const tromsobadetReviewedGym = [
  [{ start: 375, end: 1320 }],
  [{ start: 375, end: 1320 }],
  [{ start: 375, end: 1320 }],
  [{ start: 375, end: 1320 }],
  [{ start: 375, end: 1260 }],
  [{ start: 540, end: 1200 }],
  [{ start: 540, end: 1260 }],
];
export function parseTromsobadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-tromsobadet") throw new Error("Not a Tromsøbadet pool");
  const rows = tableByHeader(html, ["Dag", "Tromsøbadet", "Puls treningssenter"]);
  if (rows.length !== 5) throw new Error("Tromsøbadet timetable changed: expected 4 timetable rows");
  const week = Array(7).fill(null);
  const gym = Array(7).fill(null);
  for (const [dayCell, poolCell, gymCell] of rows.slice(1)) {
    const days = dayIndexes(dayCell);
    const pool = parseClockRange(poolCell);
    const gymSlot = parseClockRange(gymCell);
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Tromsøbadet weekday");
      week[index] = [pool];
      gym[index] = [gymSlot];
    }
  }
  if (week.includes(null)) throw new Error("Tromsøbadet timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(tromsobadetReviewedWeek)) {
    throw new Error("Tromsøbadet timetable changed: hours differ from the reviewed week");
  }
  if (JSON.stringify(gym) !== JSON.stringify(tromsobadetReviewedGym)) {
    throw new Error("Tromsøbadet timetable changed: gym hours differ from the reviewed cross-check");
  }
  const entryWeek = week.map(slots => slots
    .map(({ start, end }) => ({ start, end: end - 60 })).filter(slot => slot.start < slot.end));
  const exceptions = ["2026-12-24", "2026-12-25"]
    .flatMap(day => [closedDay(day, "swim"), closedDay(day, "entry")]);
  return {
    hours: [
      timetable("Publikumsbading", "swim", week, from, until, source),
      timetable("Siste innslipp", "entry", entryWeek, from, until, source),
    ],
    exceptions,
  };
}

// --- Jessheimbadet ---------------------------------------------------------
// Hours verified 2026-12-08 (jessheimbadet.no/apningstider/): Mon–Wed & Fri
// 06:00–20:30 (doors to 21:00), Thu 10:00–21:30, Sat–Sun 09:00–16:30.
// Christmas: 24–26 Dec closed, 27–31 Dec 09:00–17:00, 1 Jan closed.
// Rendered-DOM validation 2026-12-09 (VM Chromium, saved DOM in
// tests/fixtures/js-venues/jessheimbadet.html): the timetable is a
// TABLE ("Standard åpningstider | Bassengene Stenger | Dørene stenger") —
// the page has no <main> and no weekday <p>, so the paragraph parser
// threw. Column 1 is the pool hours; column 2 is when the pools close
// and column 3 when the doors close (doors stay open 30 min longer —
// not published). A second table is the café (12:00–20:30) and a third
// is the special-hours table; the header match below picks only the
// pool table, and the special table is cross-checked against the
// Christmas exceptions the parser publishes.
const jessheimbadetReviewedWeek = [
  [{ start: 360, end: 1230 }],
  [{ start: 360, end: 1230 }],
  [{ start: 360, end: 1230 }],
  [{ start: 600, end: 1290 }],
  [{ start: 360, end: 1230 }],
  [{ start: 540, end: 990 }],
  [{ start: 540, end: 990 }],
];
export const jessheimbadetPoolUrl = id => id === "no-jessheimbadet" ? "https://www.jessheimbadet.no/apningstider/" : undefined;
export function parseJessheimbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-jessheimbadet") throw new Error("Not a Jessheimbadet pool");
  const rows = tableByHeader(html, ["Standard åpningstider", "Bassengene Stenger", "Dørene stenger"], "body");
  if (rows.length !== 8) throw new Error("Jessheimbadet timetable changed: expected 7 timetable rows");
  const week = Array(7).fill(null);
  for (const [dayCell, timeCell] of rows.slice(1)) {
    const index = noWeekdays.indexOf(dayCell.toLowerCase());
    if (index < 0) throw new Error(`Unknown Jessheimbadet weekday: ${dayCell}`);
    if (week[index] !== null) throw new Error("Duplicate Jessheimbadet weekday");
    week[index] = [parseClockRange(timeCell)];
  }
  if (week.includes(null)) throw new Error("Jessheimbadet timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(jessheimbadetReviewedWeek)) {
    throw new Error("Jessheimbadet timetable changed: hours differ from the reviewed week");
  }
  // The special-hours table must agree with the Christmas exceptions
  // below: 24–26 Dec closed, 27–31 Dec 09:00–17:00, 1 Jan closed.
  const special = tableByHeader(html, ["Spesielle åpningstider"], "body");
  if (special.length !== 4) throw new Error("Jessheimbadet timetable changed: expected 3 special-hours rows");
  const specialText = special.slice(1).map(cells => normalized(cells.join(" ")));
  const expectedSpecial = [
    /24\.\s*desember 2026.*26\.\s*desember 2026.*STENGT/iu,
    /27\.\s*desember 2026.*31\.\s*desember 2026.*09:00\s*-\s*17:00/iu,
    /1\.\s*januar 2027.*STENGT/iu,
  ];
  if (!expectedSpecial.every((pattern, i) => pattern.test(specialText[i]))) {
    throw new Error("Jessheimbadet timetable changed: special hours differ from the reviewed Christmas exceptions");
  }
  const christmas = {
    "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
    "2026-12-27": [{ start: 540, end: 1020 }], "2026-12-28": [{ start: 540, end: 1020 }],
    "2026-12-29": [{ start: 540, end: 1020 }], "2026-12-30": [{ start: 540, end: 1020 }],
    "2026-12-31": [{ start: 540, end: 1020 }], "2027-01-01": [],
  };
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-24", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Moldebadet ------------------------------------------------------------
// Hours verified 2026-12-08 (moldebadet.no/apningstider/): Mon 14:00–20:00,
// Tue–Fri 11:00–20:00, Sat–Sun 11:00–17:00. Morning swim Tue & Thu
// 06:30–09:00 is NOT in this timetable: it does not run in school holidays,
// so it cannot be published as a fixed weekly slot. Christmas: 23 & 26–31
// Dec 11:00–17:00; 24, 25 Dec, 1 Jan closed.
export const moldebadetPoolUrl = id => id === "no-moldebadet" ? "https://www.moldebadet.no/apningstider/" : undefined;
export function parseMoldebadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  // Raw-HTML validation 2026-12-09: the ordinary hours live in ONE <p> under
  // the "Ordinære åpningstider:" heading (day names in <strong>, lines split
  // by <br>); the page carries several other weekday-bearing paragraphs
  // (holiday variants, morning swim), so the heading selects the block.
  const week = parseNorwegianWeek(html, source, {
    anchor: "Moldebadet", venueId: "no-moldebadet", id, edition: [from, until],
    blockHeading: "Ordinære åpningstider",
  });
  const christmas = {
    "2026-12-23": [{ start: 660, end: 1020 }],
    "2026-12-24": [], "2026-12-25": [],
    "2026-12-26": [{ start: 660, end: 1020 }], "2026-12-27": [{ start: 660, end: 1020 }],
    "2026-12-28": [{ start: 660, end: 1020 }], "2026-12-29": [{ start: 660, end: 1020 }],
    "2026-12-30": [{ start: 660, end: 1020 }], "2026-12-31": [{ start: 660, end: 1020 }],
    "2027-01-01": [],
  };
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-23", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Bakkenteigen Svømmehall (SSN, Horten) ---------------------------------
// Hours verified 2026-12-08 from the official SSN page
// (ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold, fetched
// 2026-12-08 21:56 UTC — resolves the chunk-5 contradiction: Mon + Wed
// 07:00–08:30 and 15:30–17:00, Fri 07:00–08:15; Tue/Thu/Sat/Sun closed).
// Christmas: last swim day 14 Dec, back 4 Jan.
// Raw-HTML validation 2026-12-09: the hours live in the #aapningstider tab
// pane, as <p><strong>Day:</strong><br>times</p> pairs — day and time on
// separate <br> lines, and the page has no <main> — so the shared paragraph
// parser threw. The pane also carries the Christmas sentence the exceptions
// below rest on ("Siste åpningsdag … 14. desember. Velkommen tilbake
// 4. januar!"); the parser requires that exact sentence, so a changed
// Christmas closure throws instead of publishing stale exceptions.
const bakkenteigenReviewedWeek = [
  [{ start: 420, end: 510 }, { start: 930, end: 1020 }],
  [],
  [{ start: 420, end: 510 }, { start: 930, end: 1020 }],
  [],
  [{ start: 420, end: 495 }],
  [],
  [],
];
export const bakkenteigenPoolUrl = id => id === "no-bakkenteigen-svommehall" ? "https://www.ssn.no/trening/vestfold/studentidrettssenteret-i-vestfold" : undefined;
export function parseBakkenteigenPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-bakkenteigen-svommehall") throw new Error("Not a Bakkenteigen pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  const pane = $("#aapningstider");
  if (!pane.length) throw new Error("Bakkenteigen timetable changed: hours tab not found");
  const paneText = normalized(pane.text());
  if (!paneText.toLowerCase().includes("åpningstider i svømmehallen")) throw new Error("Missing Bakkenteigen timetable page");
  if (!paneText.includes("Siste åpningsdag for svømming før juleferien er 14. desember. Velkommen tilbake 4. januar!")) {
    throw new Error("Bakkenteigen timetable changed: Christmas closure sentence not found");
  }
  if (!paneText.includes("Ordinære åpningstider:")) throw new Error("Bakkenteigen timetable changed: ordinary-hours heading not found");
  const week = [[], [], [], [], [], [], []];
  let seen = 0;
  for (const node of pane.find("p").toArray()) {
    const lines = $(node).text().split("\n").map(normalized).filter(Boolean);
    if (lines.length !== 2) continue;
    const [dayLine, timeLine] = lines;
    const dayMatch = new RegExp(`^(${dayNamePattern}(?:\\s*(?:,|og|[-–])\\s*${dayNamePattern})*):?$`, "iu").exec(dayLine);
    if (!dayMatch) continue;
    seen += 1;
    const days = dayIndexes(dayMatch[1]);
    const slots = timeLine.split(/\s+og\s+/u).map(range => parseClockRange(range));
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Bakkenteigen swim hours");
    }
    for (const index of days) {
      if (week[index].length) throw new Error("Duplicate Bakkenteigen weekday");
      week[index] = slots;
    }
  }
  if (seen !== 2) throw new Error("Bakkenteigen timetable changed: expected two hours paragraphs");
  if (JSON.stringify(week) !== JSON.stringify(bakkenteigenReviewedWeek)) {
    throw new Error("Bakkenteigen timetable changed: hours differ from the reviewed week");
  }
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: dateRange("2026-12-15", "2027-01-03").map(day => closedDay(day)),
  };
}

// --- Langevåg Røde Kors-basseng (Sula) -------------------------------------
// Hours verified 2026-12-08 from the official Røde Kors page
// (rodekors.no/lokalforeninger/more-og-romsdal/langevag/, crawled 2026-12-08
// 21:55 UTC). Tue 10:00–12:00 + 19:00–20:00 family, 20:00–21:00 adults;
// Thu 06:00–07:30 morning, 17:00–18:00 small children (0–4 yrs),
// 18:00–20:00 family, 20:00–21:00 adults; Fri 09:00–10:30 pensioners.
// Mon/Wed/Sat/Sun closed. Christmas hours unpublished — edition ends
// 2026-12-20.
// Raw-HTML validation 2026-12-09: the hours are three small TABLES, one per
// weekday, with the weekday in the table <caption> ("Tirsdager",
// "Torsdager", "Fredager") and rows [time, label]. A fourth table is the
// price list. Live labels differ from the round-1 reading ("Kun voksne",
// "Morgenbading", "Småbarnsbading (0-4 år)") and are mapped to the reviewed
// session vocabulary below. No table means closed that day.
const langevagLiveLabels = {
  "familiebading": { note: "Familiebading" },
  "kun voksne": { note: "Voksne", restricted: true },
  "morgenbading": { note: "Morgensvømming" },
  "småbarnsbading (0-4 år)": { note: "Småbarnsbading 0–4 år", restricted: true },
  "pensjonistbading": { note: "Pensjonistbading", restricted: true },
};
const langevagCaptionDays = { "tirsdager": 1, "torsdager": 3, "fredager": 4 };
const langevagReviewedWeek = [
  [],
  [{ start: 600, end: 720, note: "Familiebading" }, { start: 1140, end: 1200, note: "Familiebading" }, { start: 1200, end: 1260, restricted: true, note: "Voksne" }],
  [],
  [{ start: 360, end: 450, note: "Morgensvømming" }, { start: 1020, end: 1080, restricted: true, note: "Småbarnsbading 0–4 år" }, { start: 1080, end: 1200, note: "Familiebading" }, { start: 1200, end: 1260, restricted: true, note: "Voksne" }],
  [{ start: 540, end: 630, restricted: true, note: "Pensjonistbading" }],
  [],
  [],
];
export const langevagPoolUrl = id => id === "no-langevag-rode-kors-basseng" ? "https://www.rodekors.no/lokalforeninger/more-og-romsdal/langevag/" : undefined;
export function parseLangevagPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  if (id !== "no-langevag-rode-kors-basseng") throw new Error("Not a Langevåg pool");
  const $ = load(html);
  if (!normalized($("main").text()).toLowerCase().includes("langevåg")) throw new Error("Missing Langevåg timetable page");
  const captions = $("main table").toArray().map(table => normalized($(table).find("caption").text()).toLowerCase());
  const wanted = Object.keys(langevagCaptionDays).sort();
  const found = captions.filter(caption => Object.hasOwn(langevagCaptionDays, caption)).sort();
  if (JSON.stringify(found) !== JSON.stringify(wanted)) {
    throw new Error("Langevåg timetable changed: expected one hours table per weekday (Tirsdager, Torsdager, Fredager)");
  }
  if (JSON.stringify([...captions].sort()) !== JSON.stringify([...wanted, "priser"].sort())) {
    throw new Error("Langevåg timetable changed: unexpected table on the page");
  }
  const week = [[], [], [], [], [], [], []];
  for (const table of $("main table").toArray()) {
    const caption = normalized($(table).find("caption").text()).toLowerCase();
    const index = langevagCaptionDays[caption];
    if (index === undefined) continue;
    for (const row of $(table).find("tr").toArray()) {
      const cells = $(row).find("td").toArray().map(cell => normalized($(cell).text()));
      if (cells.length !== 2) throw new Error("Langevåg timetable changed: expected [time, label] rows");
      const [timeCell, labelCell] = cells;
      const spec = langevagLiveLabels[labelCell.toLowerCase()];
      if (!spec) throw new Error(`Unreviewed Langevåg swim session label: ${labelCell}`);
      const { start, end } = parseClockRange(timeCell);
      week[index].push({ start, end, ...(spec.restricted ? { restricted: true } : {}), ...(spec.note ? { note: spec.note } : {}) });
    }
    for (let i = 1; i < week[index].length; i += 1) {
      if (week[index][i].start < week[index][i - 1].end) throw new Error("Overlapping Langevåg swim hours");
    }
  }
  if (JSON.stringify(week) !== JSON.stringify(langevagReviewedWeek)) {
    throw new Error("Langevåg timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}

// --- Lofoten Arena (Vestvågøy; catalogue id is the old Leknes hall) --------
// Hours verified 2026-12-08 from the official page
// (lofotenarena.com/apningstider, fetched 2026-12-08 21:56 UTC). The arena
// opened 25 Oct 2025 and replaced the old Leknes svømmehall; the catalogue
// id no-leknes-svommehall is kept until the seed is reviewed. Mon–Fri
// 16:00–19:00 family swim, 19:00–21:00 swimmers only; Tue 14:00–15:30
// pensioners; Wed + Fri 06:30–08:00 morning swim; Sat 10:00–17:00, Sun
// 11:00–17:00 family swim. Wed 19:00–20:00 water aerobics runs inside the
// swimmers-only slot and is not a separate interval. Christmas hours
// unpublished — edition ends 2026-12-20.
// Raw-HTML validation 2026-12-09: the hours are a <ul> under the heading
// "Åpningstider Lofoten Arena" (Squarespace). Each <li> starts with a
// <strong> weekday part, then one or more "HH:MM-HH:MM Label." segments
// separated by ". " — the shared paragraph parser threw (several candidate
// paragraphs, two segments per line). A day may appear twice (the Tuesday
// pensioners line adds to the Mon–Fri line), so slots accumulate per day.
// Live labels differ from the round-1 reading ("Familiesvømming",
// "Kun for svømmere", "Honnør-/pensjonistsvømming") and are mapped to the
// reviewed session vocabulary below. "Vannaerobic" is NOT a separate
// interval: it runs inside the 19:00–21:00 swimmers-only slot, so the
// parser asserts containment and drops it.
const lofotenLiveLabels = {
  "familiesvømming": { note: "Familiebading" },
  "kun for svømmere": { note: "Kun svømmere", restricted: true },
  "honnør-/pensjonistsvømming": { note: "Pensjonistbading", restricted: true },
  "morgensvømming": { note: "Morgensvømming" },
};
const lofotenReviewedWeek = [
  [{ start: 960, end: 1140, note: "Familiebading" }, { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" }],
  [{ start: 840, end: 930, restricted: true, note: "Pensjonistbading" }, { start: 960, end: 1140, note: "Familiebading" }, { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" }],
  [{ start: 390, end: 480, note: "Morgensvømming" }, { start: 960, end: 1140, note: "Familiebading" }, { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" }],
  [{ start: 960, end: 1140, note: "Familiebading" }, { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" }],
  [{ start: 390, end: 480, note: "Morgensvømming" }, { start: 960, end: 1140, note: "Familiebading" }, { start: 1140, end: 1260, restricted: true, note: "Kun svømmere" }],
  [{ start: 600, end: 1020, note: "Familiebading" }],
  [{ start: 660, end: 1020, note: "Familiebading" }],
];
export const lofotenArenaPoolUrl = id => id === "no-leknes-svommehall" ? "https://www.lofotenarena.com/apningstider" : undefined;
export function parseLofotenArenaPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  if (id !== "no-leknes-svommehall") throw new Error("Not a Lofoten Arena pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!normalized($("main").text()).toLowerCase().includes("lofoten arena")) throw new Error("Missing Lofoten Arena timetable page");
  const headings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()).toLowerCase().includes("åpningstider lofoten arena"));
  if (headings.length !== 1) throw new Error("Lofoten Arena timetable changed: heading not found");
  let list = null;
  let node = $(headings[0]).next();
  while (node.length && !/^h[1-6]$/iu.test(node[0].tagName ?? "")) {
    if (node.is("ul")) {
      if (list) throw new Error("Lofoten Arena timetable changed: expected exactly one hours list");
      list = node;
    }
    node = node.next();
  }
  if (!list) throw new Error("Lofoten Arena timetable changed: no hours list under the heading");
  const items = list.find("li").toArray().map(li => $(li).text());
  if (items.length !== 6) throw new Error("Lofoten Arena timetable changed: expected 6 timetable lines");
  const week = [[], [], [], [], [], [], []];
  for (const item of items) {
    const lines = item.split("\n").map(normalized).filter(Boolean);
    if (!lines.length) throw new Error("Lofoten Arena timetable changed: empty timetable line");
    const days = dayIndexes(lines[0]);
    for (const raw of lines.slice(1)) {
      for (const segment of raw.split(/\.\s+/u).map(normalized).filter(Boolean)) {
        const text = segment.replace(/\.$/u, "");
        const match = /^(\d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2})\s+(.+)$/u.exec(text);
        if (!match) throw new Error(`Lofoten Arena timetable changed: ${segment}`);
        const [, range, label] = match;
        if (label.toLowerCase() === "vannaerobic") {
          // Water aerobics runs inside the swimmers-only slot; it must be
          // contained in an already-parsed slot for every listed day.
          const { start, end } = parseClockRange(range);
          for (const index of days) {
            if (!week[index].some(slot => slot.start <= start && slot.end >= end)) {
              throw new Error("Lofoten Arena timetable changed: Vannaerobic outside the swimmers-only slot");
            }
          }
          continue;
        }
        const spec = lofotenLiveLabels[label.toLowerCase()];
        if (!spec) throw new Error(`Unreviewed Lofoten Arena swim session label: ${label}`);
        const { start, end } = parseClockRange(range);
        for (const index of days) {
          week[index].push({ start, end, ...(spec.restricted ? { restricted: true } : {}), ...(spec.note ? { note: spec.note } : {}) });
        }
      }
    }
  }
  for (const slots of week) {
    slots.sort((a, b) => a.start - b.start);
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Lofoten Arena swim hours");
    }
  }
  if (JSON.stringify(week) !== JSON.stringify(lofotenReviewedWeek)) {
    throw new Error("Lofoten Arena timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}

// --- Osbadet (Bjørnafjorden) ------------------------------------------------
// Hours verified 2026-12-08 (osbadet.no/opningstider): Mon/Tue/Thu
// 08:30–21:00, Wed 06:30–21:00, Fri 08:30–20:00, Sat–Sun 10:00–17:00.
// Holiday hours differ and were not captured — edition ends 2026-12-20.
// Raw-HTML validation 2026-12-09: the hours are a Wix repeater — each
// <div role="listitem"> holds a day <p> and a time <p> — not paragraphs, so
// the paragraph parser threw. The page carries TWO repeaters with the same
// times: the ordinary one (days split Sat/Sun) and a holiday one (a single
// "Helg" row, which is not a parseable day). The parser tries every repeater
// group on the page and requires exactly one to parse into a complete week
// matching the reviewed week below; anything else throws.
const osbadetReviewedWeek = [
  [{ start: 510, end: 1260 }],
  [{ start: 510, end: 1260 }],
  [{ start: 390, end: 1260 }],
  [{ start: 510, end: 1260 }],
  [{ start: 510, end: 1200 }],
  [{ start: 600, end: 1020 }],
  [{ start: 600, end: 1020 }],
];
export const osbadetPoolUrl = id => id === "no-osbadet" ? "https://www.osbadet.no/opningstider" : undefined;
export function parseOsbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  if (id !== "no-osbadet") throw new Error("Not an Osbadet pool");
  const $ = load(html);
  if (!normalized($("main").text()).toLowerCase().includes("osbadet")) throw new Error("Missing Osbadet timetable page");
  const items = $("main div[role=\"listitem\"]").toArray();
  if (!items.length) throw new Error("Osbadet timetable changed: no hours repeater found");
  const groups = new Map();
  for (const item of items) {
    const key = $(item).parent()[0];
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(item);
  }
  const parsedWeeks = [];
  for (const group of groups.values()) {
    try {
      const week = Array(7).fill(null);
      for (const item of group) {
        const texts = $(item).find("p").toArray().map(p => normalized($(p).text()));
        if (texts.length !== 2) {
          // The repeater ends with a note item ("Alle må opp av bassenget
          // 15 min før stengetid …") that has no times; anything else that
          // is not a day/time row still throws. (The note's empty
          // paragraphs hold zero-width spaces, so match on the two
          // sentences rather than the exact joined text.)
          const note = texts.join(" ");
          if (!note.includes("Alle må opp av bassenget 15 min før stengetid")
            || !note.includes("Vekeplan i mobilversjon er best \"vannrett\"")) {
            throw new Error(`Osbadet timetable changed: unexpected repeater row ${note}`);
          }
          continue;
        }
        const [dayCell, timeCell] = texts;
        const days = nynorskDayIndexes(dayCell);
        const slot = parseClockRange(timeCell);
        for (const index of days) {
          if (week[index] !== null) throw new Error("Duplicate Osbadet weekday");
          week[index] = [slot];
        }
      }
      if (week.includes(null)) throw new Error("Osbadet timetable is incomplete");
      parsedWeeks.push(week);
    } catch {
      // A repeater that is not a complete ordinary week (the holiday one
      // with its "Helg" row) is skipped, not published.
    }
  }
  if (parsedWeeks.length !== 1) throw new Error("Osbadet timetable changed: expected exactly one complete hours repeater");
  if (JSON.stringify(parsedWeeks[0]) !== JSON.stringify(osbadetReviewedWeek)) {
    throw new Error("Osbadet timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", parsedWeeks[0], from, until, source)], exceptions: [] };
}

// --- Voldabadet (Volda) ------------------------------------------------------
// Hours verified 2026-12-08 (volda.kommune.no/voldabadet/aktuelt/
// opningstider-2026): Mon closed; Tue 06:30–08:00 + 17:00–20:30; Wed
// 15:30–17:30 + 20:00–21:30 ladies 18+; Thu 06:30–08:00 + 20:30–21:45 men
// 18+; Fri 16:00–20:00; Sat 11:00–15:00; Sun 11:00–17:00. Full Christmas
// schedule 22 Dec–3 Jan captured (21 Dec is a Monday, so regular closed).
// Closure rumours are unconfirmed — the parser publishes the official hours
// and throws on any change. Edition ends 2027-01-03 (end of the captured
// Christmas schedule).
// Raw-HTML validation 2026-12-09: the hours are ONE <p> under the "Opningstider
// 2026" heading, with Nynorsk day names in <strong> on their own <br> lines
// ("MÅNDAG" / "STENGT. ⛔", "TYSDAG:" / "06.30 – 08.00: Morgonsymjing …")
// and "Roleg"/"Action" sub-segments inside the "Publikumstid" slot. The
// shared paragraph parser needs day + time on one line, so this dedicated
// parser walks the <br> lines: a day-only line sets the current day, a
// time line adds a slot, "STENGT." closes the day. Roleg/Action segments
// must sit inside the day's Publikumstid slot and are dropped, not
// published as separate slots. "Morgonsymjing" and "Publikumstid" publish
// as plain slots, matching the reviewed week.
const voldabadetReviewedWeek = [
  [],
  [{ start: 390, end: 480 }, { start: 1020, end: 1230 }],
  [{ start: 930, end: 1050 }, { start: 1200, end: 1290, restricted: true, note: "Damer 18+" }],
  [{ start: 390, end: 480 }, { start: 1230, end: 1305, restricted: true, note: "Herrer 18+" }],
  [{ start: 960, end: 1200 }],
  [{ start: 660, end: 900 }],
  [{ start: 660, end: 1020 }],
];
export const voldabadetPoolUrl = id => id === "no-voldabadet" ? "https://www.volda.kommune.no/voldabadet/aktuelt/opningstider-2026.202677.aspx" : undefined;
export function parseVoldabadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-03";
  assertEdition(source, from, until);
  if (id !== "no-voldabadet") throw new Error("Not a Voldabadet pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!normalized($("body").text()).toLowerCase().includes("voldabadet")) throw new Error("Missing Voldabadet timetable page");
  const paragraphs = $("main p").toArray()
    .map(node => $(node).text())
    .filter(text => /måndag/iu.test(text) && /tysdag/iu.test(text));
  if (paragraphs.length !== 1) throw new Error("Voldabadet timetable changed: hours paragraph not found");
  const week = Array(7).fill(null);
  let current = null;
  for (const raw of paragraphs[0].split("\n").map(normalized).filter(Boolean)) {
    const dayMatch = new RegExp(`^(${nynorskDayPattern}):?$`, "iu").exec(raw);
    if (dayMatch) {
      current = nynorskDayIndexes(dayMatch[1])[0];
      if (week[current] !== null) throw new Error("Duplicate Voldabadet weekday");
      week[current] = [];
      continue;
    }
    if (/^stengt\.?/iu.test(raw)) {
      if (current === null) throw new Error("Voldabadet timetable changed: closed line before any weekday");
      continue;
    }
    const slotMatch = /^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})\s*:\s*(.+)$/u.exec(raw);
    if (!slotMatch) throw new Error(`Voldabadet timetable changed: ${raw}`);
    if (current === null) throw new Error("Voldabadet timetable changed: session line before any weekday");
    const [, range, label] = slotMatch;
    const { start, end } = parseClockRange(range);
    const labelText = normalized(label).toLowerCase();
    if (labelText === "roleg" || labelText === "action") {
      if (!week[current].some(slot => slot.start <= start && slot.end >= end)) {
        throw new Error("Voldabadet timetable changed: Roleg/Action outside the public swim slot");
      }
      continue;
    }
    if (labelText.startsWith("morgonsymjing") || labelText.startsWith("publikumstid")) {
      week[current].push({ start, end });
    } else if (labelText.startsWith("damesymjing")) {
      if (labelText !== "damesymjing (kun for kvinner over 18 år)") throw new Error(`Unreviewed Voldabadet swim session label: ${label}`);
      week[current].push({ start, end, restricted: true, note: "Damer 18+" });
    } else if (labelText.startsWith("karasymjing")) {
      if (labelText !== "karasymjing (kun for menn over 18 år)") throw new Error(`Unreviewed Voldabadet swim session label: ${label}`);
      week[current].push({ start, end, restricted: true, note: "Herrer 18+" });
    } else {
      throw new Error(`Unreviewed Voldabadet swim session label: ${label}`);
    }
  }
  if (week.includes(null)) throw new Error("Voldabadet timetable is incomplete");
  for (const slots of week) {
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Voldabadet swim hours");
    }
  }
  if (JSON.stringify(week) !== JSON.stringify(voldabadetReviewedWeek)) {
    throw new Error("Voldabadet timetable changed: hours differ from the reviewed week");
  }
  const christmas = {
    "2026-12-22": [{ start: 480, end: 600 }, { start: 840, end: 1080 }],
    "2026-12-23": [{ start: 540, end: 780 }],
    "2026-12-24": [], "2026-12-25": [],
    "2026-12-26": [{ start: 660, end: 840 }], "2026-12-27": [{ start: 660, end: 840 }],
    "2026-12-28": [{ start: 900, end: 1080 }],
    "2026-12-29": [{ start: 780, end: 960 }],
    "2026-12-30": [{ start: 960, end: 1140 }],
    "2026-12-31": [], "2027-01-01": [],
    "2027-01-02": [{ start: 660, end: 840 }],
    "2027-01-03": [{ start: 660, end: 1020 }],
  };
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-22", to: "2027-01-03", requireCoverage: true }),
  };
}

// --- Nes svømmehall ----------------------------------------------------------
// The public hours moved to a real, server-rendered child page. It also
// specifies two different cutoffs: ticket desk -45 and water time -30.
const nesWebsite = "https://www.nes.kommune.no/tjenester/kultur-og-aktivitet/nes-svommehall/";
const nesId = "no-nes-svommehall";
export const nesPoolUrl = id => id === nesId ? nesWebsite + "apningstider/" : undefined;
const nesDates = [
  ["Mandag 21/12: 06:00–21:00", "2026-12-21", 360, 1260], ["Tirsdag 22/12: 09:00–21:00", "2026-12-22", 540, 1260],
  ["Onsdag 23/12: 06:00-17:00", "2026-12-23", 360, 1020], ["Torsdag 24/12: STENGT", "2026-12-24"],
  ["Fredag 25/12: STENGT", "2026-12-25"], ["Lørdag 26/12: 09:00–17:00", "2026-12-26", 540, 1020],
  ["Søndag 27/12: 09:00–17:00", "2026-12-27", 540, 1020], ["Mandag 28/12: 09:00–17:00", "2026-12-28", 540, 1020],
  ["Tirsdag 29/12: 09:00–17:00", "2026-12-29", 540, 1020], ["Onsdag 30/12: 09:00-17:00", "2026-12-30", 540, 1020],
  ["Torsdag 31/12: STENGT", "2026-12-31"], ["Fredag 1/1: STENGT", "2027-01-01"],
];
const nesRegular = [
  "Mandag: 06:00-21:00", "Tirsdag: 09:00-21:00", "Onsdag: 06:00-21:00", "Torsdag: 09:00-21:00",
  "Fredag: 06:00-19:00", "Lørdag : 09:00-17:00", "Søndag : 09:00-17:00",
];
const nesWeek = [[360,1260],[540,1260],[360,1260],[540,1260],[360,1140],[540,1020],[540,1020]];
const nesHours = source => [
  timetable("Publikumsbading", "swim", nesWeek.map(([start,end]) => [{start,end:end-30}]), "2026-12-08", "2027-01-31", source, {facilityOnly:true}),
  timetable("Billettsalg", "entry", nesWeek.map(([start,end]) => [{start,end:end-45}]), "2026-12-08", "2027-01-31", source),
];
const nesExceptions = () => nesDates.flatMap(([,date,start,end]) => [
  exceptionDay(date, start === undefined ? [] : [{start,end:end-30}], "swim"),
  exceptionDay(date, start === undefined ? [] : [{start,end:end-45}], "entry"),
]);
const nesMatches = (facility, section) => facility.id === nesId && facility.name === "Nes svømmehall" &&
  facility.operator === "Nes kommune" && facility.municipalityCode === "3228" && facility.sections.length === 1 &&
  section.id === nesId && section.name === facility.name && section.address === "Kjuushagen 9, 2150 Årnes" &&
  section.environment === "indoor" && section.website === nesWebsite && !section.closure && !section.reservationOnly &&
  (!section.hours.length && !section.exceptions.length && !section.sources.hours.checkedAt && section.sources.hours.url === nesWebsite ||
    section.sources.hours.url === nesPoolUrl(nesId) && isDeepStrictEqual(section.hours, nesHours(section.sources.hours)) &&
    section.exceptions.every(rule => nesExceptions().some(expected => isDeepStrictEqual(rule, expected))));

export function parseNesPool(html, source, id) {
  const from = "2026-12-08", until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== nesId || source.url !== nesPoolUrl(id)) throw Error("Wrong Nes svømmehall source");
  const $ = load(html);
  if ($("meta[http-equiv=refresh i],base").length) throw Error("Nes redirect");
  $("script,style,noscript,template,footer,svg,s,del,strike,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test(node.attribs.style)).remove();
  const article = $("main article#maincontent");
  if (article.length !== 1 || normalized($("title").text()) !== "Åpningstider - nes kommune" ||
      normalized(article.children("h1").text()) !== "Åpningstider" ||
      !$("main a[href]").toArray().some(a => normalized($(a).text()) === "Nes svømmehall" &&
        new URL($(a).attr("href"), nesWebsite).href === nesWebsite)) throw Error("Nes swimming hall identity changed");
  const paragraphs = article.children("p").toArray().map(node => normalized($(node).text())).filter(Boolean);
  const mark = paragraphs.indexOf("Ordinær åpningstid:");
  const after = "Merk at det vil være avvik i åpningstider ved jul, påske og på sommeren. Det blir oppdatert og publisert her:";
  if (mark !== 0 || !isDeepStrictEqual(paragraphs.slice(1,8), nesRegular) || paragraphs[8] !== after)
    throw Error("Nes ordinary timetable changed");
  const rules = article.children("h4").filter((_,node) => normalized($(node).text()) === "Viktig å vite:");
  const list = rules.next("ul").children("li").toArray().map(node => normalized($(node).text()));
  if (rules.length !== 1 || !list.includes("Billettsalget stenger 45 minutter før stengetid") ||
      !list.includes("Besøkende må ut av bassenget 30 minutter før stengetid") ||
      list.length !== 5) throw Error("Nes ticket/water cutoffs changed");
  const heading = article.children("p").filter((_,node) => normalized($(node).text()) === "Åpningstider julen 2026");
  const day = dateIn(source,"Europe/Oslo");
  let exceptions = [];
  if (heading.length === 1) {
    const rows = heading.next("p").clone().find("br").replaceWith("\n").end().text().split("\n").map(normalized).filter(Boolean);
    if (!isDeepStrictEqual(rows, nesDates.map(row => row[0])) || paragraphs.length !== 11)
      throw Error("Nes holiday timetable changed");
    exceptions = nesExceptions();
  } else if (heading.length || day <= "2027-01-01" || paragraphs.length !== 9) throw Error("Missing Nes holiday or unexplained notice");
  return { hours: nesHours(source), exceptions };
}

// --- Orklandbadet ------------------------------------------------------------
// Hours verified 2026-12-08 (orklandbadet.no/apningstider): Mon–Fri
// 11:00–20:00, Tue/Thu morning swim 06:30–08:00, Sat–Sun 09:00–17:00.
// Christmas: 23/12 09–17, 24+25 closed, 26–30/12 09–17, 31/12+1/1 closed
// (21–22 Dec are regular days).
// Rendered-DOM validation 2026-12-09 (VM Chromium, saved DOM in
// tests/fixtures/js-venues/orklandbadet.html): the
// ordinary week is NOT on the front page (Christmas hours only) but on
// the /apningstider sub-page, so the registry URL points there. The
// sub-page is a Wix page with four weekday-bearing blocks (pool, café,
// climbing hall, reception/gym) as day-line/time-line <p> pairs inside
// separate rich-text divs — the shared paragraph parser's "exactly one
// candidate" rule throws. The pool block is selected by its unique
// "Morgensvømming 06:30 - 08:00" line (only the pool has a morning
// swim); the full line sequence is required, so any change throws.
const orklandLabels = {
  morgensvømming: { note: "Morgensvømming" },
};
const orklandReviewedWeek = [
  [{ start: 660, end: 1200 }],
  [{ start: 390, end: 480, note: "Morgensvømming" }, { start: 660, end: 1200 }],
  [{ start: 660, end: 1200 }],
  [{ start: 390, end: 480, note: "Morgensvømming" }, { start: 660, end: 1200 }],
  [{ start: 660, end: 1200 }],
  [{ start: 540, end: 1020 }],
  [{ start: 540, end: 1020 }],
];
export const orklandbadetPoolUrl = id => id === "no-orklandbadet" ? "https://www.orklandbadet.no/apningstider" : undefined;
export function parseOrklandbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-orklandbadet") throw new Error("Not a Orklandbadet pool");
  const $ = load(html);
  if (!normalized($("body").text()).toLowerCase().includes("orklandbadet")) throw new Error("Missing Orklandbadet timetable page");
  const morning = $("p").toArray()
    .filter(node => normalized($(node).text()) === "Morgensvømming 06:30 - 08:00");
  if (morning.length !== 1) throw new Error("Orklandbadet timetable changed: morning-swim line not found");
  const lines = $(morning[0]).parent().find("p").toArray()
    .map(node => normalized($(node).text())).filter(Boolean);
  const expectedLines = [
    "Mandag - fredag",
    "11:00 - 20:00",
    "Tirsdag og torsdag",
    "Morgensvømming 06:30 - 08:00",
    "(gjelder ikke helligdager, skoleferiene påske, sommer og jul)",
    "Lørdag - søndag",
    "09:00 - 17:00",
    "Opp av vannet en halvtime før stenging.",
    "Vi gjør oppmerksom på at opplæringsbassengene (hev/senk) er stengt hverdager frem til kl. 13.30 pga. skolesvømming.",
  ];
  if (JSON.stringify(lines) !== JSON.stringify(expectedLines)) {
    throw new Error("Orklandbadet timetable changed: pool-hours block differs from the reviewed shape");
  }
  const week = Array(7).fill(null);
  const pairs = [[0, 1], [2, 3], [5, 6]];
  for (const [dayLine, timeLine] of pairs) {
    const days = dayIndexes(lines[dayLine]);
    const timeText = lines[timeLine].replace(/^morgensvømming\s+/iu, "");
    const slot = parseClockRange(timeText);
    const labelled = lines[timeLine].toLowerCase().startsWith("morgensvømming")
      ? { ...slot, ...orklandLabels.morgensvømming }
      : slot;
    for (const index of days) {
      if (week[index] === null) week[index] = [];
      week[index].push(labelled);
    }
  }
  for (const slots of week) slots?.sort((a, b) => a.start - b.start);
  if (week.includes(null)) throw new Error("Orklandbadet timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(orklandReviewedWeek)) {
    throw new Error("Orklandbadet timetable changed: hours differ from the reviewed week");
  }
  const christmas = {
    "2026-12-23": [{ start: 540, end: 1020 }],
    "2026-12-24": [], "2026-12-25": [],
    "2026-12-26": [{ start: 540, end: 1020 }], "2026-12-27": [{ start: 540, end: 1020 }],
    "2026-12-28": [{ start: 540, end: 1020 }], "2026-12-29": [{ start: 540, end: 1020 }],
    "2026-12-30": [{ start: 540, end: 1020 }],
    "2026-12-31": [], "2027-01-01": [],
  };
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-23", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Ringeriksbadet (Hole) -----------------------------------------------------
// Hours verified 2026-12-08 (ringeriksbadet.no/): Mon 06:00–21:00, Tue
// 08:30–21:00, Wed 07:00–21:00, Thu 12:00–21:00, Fri 06:00–20:00, Sat–Sun
// 10:00–17:00. Christmas: closed 14–20 Dec, 21/12 06–21, 22/12 08:30–21,
// 23/12 07–15, 24–26 closed, 27–30/12 10–17, 31/12–1/1 closed.
// Rendered-DOM validation 2026-12-09 (VM Chromium, saved DOM in
// tests/fixtures/js-venues/ringeriksbadet.html): the timetable <p>
// sits OUTSIDE <main> (day in <strong>, times as text, <br>-separated),
// so the parser reads scope "body". The page also carries a notice
// paragraph — therapy pool closed Thursdays 12:00–14:00 "frem til og med
// 3. desember" — which is the only other weekday-bearing <p>. That date
// has passed (validated 2026-12-09), so the notice is stale and is
// allow-listed ONLY while it still says 3 December: the pattern below
// includes the date, so a re-issued notice with a new date stops
// matching and the parser throws instead of silently ignoring it.
const ringeriksReviewedWeek = [
  [{ start: 360, end: 1260 }],
  [{ start: 510, end: 1260 }],
  [{ start: 420, end: 1260 }],
  [{ start: 720, end: 1260 }],
  [{ start: 360, end: 1200 }],
  [{ start: 600, end: 1020 }],
  [{ start: 600, end: 1020 }],
];
export const ringeriksbadetPoolUrl = id => id === "no-ringeriksbadet" ? "https://ringeriksbadet.no/" : undefined;
export function parseRingeriksbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  const week = parseNorwegianWeek(html, source, {
    anchor: "Ringeriksbadet", venueId: "no-ringeriksbadet", id, edition: [from, until],
    scope: "body",
    ignoreParagraphs: [/terapibassenget.*3\.\s*desember/iu],
  });
  if (JSON.stringify(week) !== JSON.stringify(ringeriksReviewedWeek)) {
    throw new Error("Ringeriksbadet timetable changed: hours differ from the reviewed week");
  }
  const christmas = {
    "2026-12-14": [], "2026-12-15": [], "2026-12-16": [], "2026-12-17": [],
    "2026-12-18": [], "2026-12-19": [], "2026-12-20": [],
    "2026-12-21": [{ start: 360, end: 1260 }],
    "2026-12-22": [{ start: 510, end: 1260 }],
    "2026-12-23": [{ start: 420, end: 900 }],
    "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
    "2026-12-27": [{ start: 600, end: 1020 }], "2026-12-28": [{ start: 600, end: 1020 }],
    "2026-12-29": [{ start: 600, end: 1020 }], "2026-12-30": [{ start: 600, end: 1020 }],
    "2026-12-31": [], "2027-01-01": [],
  };
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-14", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Langhusbadet (Nordre Follo) — REWRITTEN in round 4 ---------------------
// Hours verified 2026-12-08 from the live page (nordrefollo.kommune.no/
// langhusbad, direct fetch 2026-12-08 22:53 UTC). The page MOVED from the
// catalogue URL (.../svommehaller/langhus-bad/) to the short URL, and the
// hours are now a TABLE "Dag | Klokkeslett | Baner som er åpne" (the
// round-1 paragraph-form parser would throw on it — the table is found by
// its header, not by heading, because the page carries several
// "Åpningstider" headings).
// Week: Mon 19:00–22:00 (lanes 1–3), Tue 16:00–17:25 whole pool +
// 17:25–18:00 lanes 5–8 only, Wed 06:30–08:00 (whole pool), Thu
// 16:00–18:00 (lanes 1–3), Fri 18:30–21:30 (lanes 1–6), Sat–Sun
// 11:00–14:00 (whole pool). The pool is 25 × 21 m, 8 lanes; lanes 1–3
// have adjustable depth, lanes 4–8 are 2 m deep.
// Christmas 2026 (now published on the page): open the weekends 19–20 Dec
// and 2–3 Jan (ordinary hours); closed 21 Dec–1 Jan. The 23 Dec
// maintenance closure 06:00–16:00 needs no separate exception: the
// ordinary Wednesday slot is 06:30–08:00 only, so no public swim exists
// after 16:00 that day. Edition ends 2027-01-03.
export const langhusbadetPoolUrl = id => id === "no-langhusbadet" ? "https://www.nordrefollo.kommune.no/langhusbad" : undefined;
const langhusbadetReviewedWeek = [
  [{ start: 1140, end: 1320 }],
  [{ start: 960, end: 1045 }, { start: 1045, end: 1080, note: "Kun bane 5 til 8" }],
  [{ start: 390, end: 480 }],
  [{ start: 960, end: 1080 }],
  [{ start: 1110, end: 1290 }],
  [{ start: 660, end: 840 }],
  [{ start: 660, end: 840 }],
];
const langhusbadetReviewedLanes = ["1 til 3", "Hele bassenget", "5 til 8", "Hele bassenget", "1 til 3", "1 til 6", "Hele bassenget", "Hele bassenget"];
export function parseLanghusbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-03";
  assertEdition(source, from, until);
  if (id !== "no-langhusbadet") throw new Error("Not a Langhusbadet pool");
  const rows = tableByHeader(html, ["Dag", "Klokkeslett", "Baner som er åpne"]);
  if (rows.length !== 9) throw new Error("Langhusbadet timetable changed: expected 8 timetable rows");
  const week = Array(7).fill(null);
  const lanes = [];
  for (const [dayCell, timeCell, laneCell] of rows.slice(1)) {
    lanes.push(laneCell);
    if (dayCell) {
      const index = noWeekdays.indexOf(dayCell.toLowerCase());
      if (index < 0) throw new Error(`Unknown Langhusbadet weekday: ${dayCell}`);
      if (week[index] !== null) throw new Error("Duplicate Langhusbadet weekday");
      week[index] = [parseClockRange(timeCell)];
    } else {
      // Sub-row: the Tuesday 17:25–18:00 lanes 5–8 part.
      if (week[1] === null || week[1].length !== 1) throw new Error("Langhusbadet timetable changed: unexpected sub-row");
      const part = parseClockRange(timeCell);
      if (part.start !== week[1][0].end || part.end !== 1080) throw new Error("Langhusbadet timetable changed: sub-row does not extend the Tuesday session to 18:00");
      week[1] = [week[1][0], { ...part, note: "Kun bane 5 til 8" }];
    }
  }
  if (JSON.stringify(lanes) !== JSON.stringify(langhusbadetReviewedLanes)) {
    throw new Error("Langhusbadet timetable changed: lane allocation differs from the reviewed table");
  }
  if (week.includes(null)) throw new Error("Langhusbadet timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(langhusbadetReviewedWeek)) {
    throw new Error("Langhusbadet timetable changed: hours differ from the reviewed week");
  }
  const christmas = {};
  for (const day of dateRange("2026-12-21", "2027-01-01")) christmas[day] = [];
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-21", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Sofiemyr svømmehall (Nordre Follo) — NEW in round 4 ---------------------
// Hours verified 2026-12-08 from the official page
// (nordrefollo.kommune.no/.../svommehaller/Sofiemyr-svommehall/, direct
// fetch 2026-12-08 22:53 UTC). Table "Dag | Klokkeslett" (found by header,
// as for Langhusbadet — the page also carries a second "Åpningstider"
// heading with no table).
// Week: Mon 15:30–17:00 RESTRICTED to pensioners and people with reduced
// mobility ("kun for pensjonister og personer med nedsatt
// funksjonsevne"), Tue 06:30–08:00, Wed 17:30–20:00, Thu 19:30–22:00,
// Fri 16:00–20:00, Sat–Sun 10:00–13:00. The Monday restriction is the
// only parenthetical allowed; any other note throws. Pool facts (seed
// path, not here): main pool 12.5 × 25 m, depth 90 cm–3.2 m, ≥28 °C;
// teaching pool 75 cm deep, ≥32 °C; saunas; HC changing rooms; gym
// (trimrom, 18+). Bathing time 1 hour incl. changing; swim cap required.
// Christmas 2026 (published on the page): open the weekends 19–20 Dec and
// 2–3 Jan (ordinary hours); closed 21 Dec–1 Jan, EXCEPT Mon 22 Dec, when
// the maintenance closure 06:00–16:00 truncates the ordinary Monday slot
// to 16:00–17:00 (still restricted). That truncation is a derivation from
// the two published statements ("stengt fra kl. 06.00-16.00" +
// "Bassengene kan brukes som vanlig etter kl. 16"), recorded here —
// confirm on Lenovo. Edition ends 2027-01-03.
export const sofiemyrPoolUrl = id => id === "no-sofiemyrhallen" ? "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Sofiemyr-svommehall/" : undefined;
const sofiemyrRestrictedNote = "Kun pensjonister og personer med nedsatt funksjonsevne";
const sofiemyrReviewedWeek = [
  [{ start: 930, end: 1020, restricted: true, note: sofiemyrRestrictedNote }],
  [{ start: 390, end: 480 }],
  [{ start: 1050, end: 1200 }],
  [{ start: 1170, end: 1320 }],
  [{ start: 960, end: 1200 }],
  [{ start: 600, end: 780 }],
  [{ start: 600, end: 780 }],
];
function sofiemyrCell(raw) {
  const match = /^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})(?:\s*\((.+)\))?$/u.exec(normalized(raw));
  if (!match) throw new Error(`Unrecognised Sofiemyr time interval: ${raw}`);
  const slot = parseClockRange(match[1]);
  if (match[2] === undefined) return slot;
  if (normalized(match[2]).toLowerCase() !== "kun for pensjonister og personer med nedsatt funksjonsevne") {
    throw new Error(`Unreviewed Sofiemyr session note: ${match[2]}`);
  }
  return { ...slot, restricted: true, note: sofiemyrRestrictedNote };
}
export function parseSofiemyrPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-03";
  assertEdition(source, from, until);
  if (id !== "no-sofiemyrhallen") throw new Error("Not a Sofiemyr pool");
  const rows = tableByHeader(html, ["Dag", "Klokkeslett"]);
  if (rows.length !== 8) throw new Error("Sofiemyr timetable changed: expected 7 timetable rows");
  const week = Array(7).fill(null);
  for (const [dayCell, timeCell] of rows.slice(1)) {
    const index = noWeekdays.indexOf(dayCell.toLowerCase());
    if (index < 0) throw new Error(`Unknown Sofiemyr weekday: ${dayCell}`);
    if (week[index] !== null) throw new Error("Duplicate Sofiemyr weekday");
    week[index] = [sofiemyrCell(timeCell)];
  }
  if (week.includes(null)) throw new Error("Sofiemyr timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(sofiemyrReviewedWeek)) {
    throw new Error("Sofiemyr timetable changed: hours differ from the reviewed week");
  }
  const christmas = {};
  for (const day of dateRange("2026-12-21", "2027-01-01")) christmas[day] = [];
  // Mon 22 Dec: maintenance until 16:00 truncates the ordinary (restricted)
  // Monday slot 15:30–17:00 to 16:00–17:00.
  christmas["2026-12-22"] = [{ start: 960, end: 1020, restricted: true, note: sofiemyrRestrictedNote }];
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-21", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Kråkstad bad (Nordre Follo) — NEW in round 4 ----------------------------
// Hours verified 2026-12-08 from the official page
// (nordrefollo.kommune.no/.../svommehaller/Krakstad-bad/, direct fetch
// 2026-12-08 22:54 UTC). No table: the page states in prose that Kråkstad
// IL organises open bathing on Saturdays 11:00–13:00, and that hours
// follow the school year (closed in school holidays). The parser requires
// the exact Saturday sentence and the exact Christmas sentence below;
// anything else throws. Week: Saturday 11:00–13:00 only, all other days
// closed. Christmas 2026: open Saturday 19 Dec only (ordinary hours);
// Saturday 26 Dec and Saturday 2 Jan are closed (school holiday). The
// 23 Dec maintenance closure 06:00–16:00 needs no exception (no Wednesday
// hours exist). Edition ends 2027-01-03.
export const krakstadPoolUrl = id => id === "no-krakstad-svommehall" ? "https://www.nordrefollo.kommune.no/tjenester/kultur-idrett-og-fritid/svommehaller/Krakstad-bad/" : undefined;
export function parseKrakstadPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-03";
  assertEdition(source, from, until);
  if (id !== "no-krakstad-svommehall") throw new Error("Not a Kråkstad pool");
  const $ = load(html);
  const page = normalized($("main").text());
  if (!page.toLowerCase().includes("kråkstad bad")) throw new Error("Missing Kråkstad bad page");
  if (!/åpent bad på lørdager kl\. 11\s*[-–]\s*13/u.test(page)) {
    throw new Error("Kråkstad timetable changed: Saturday 11–13 sentence not found");
  }
  if (!page.includes("Kråkstad bad holder åpent lørdag 19. desember")) {
    throw new Error("Kråkstad timetable changed: Christmas Saturday 19 December sentence not found");
  }
  const week = [[], [], [], [], [], [{ start: 660, end: 780 }], []];
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: [closedDay("2026-12-26"), closedDay("2027-01-02")],
  };
}

// --- Høyangerbadet -------------------------------------------------------------
// Hours verified 2026-12-08 (hoyanger.kommune.no/hoyangerbadet/opningstider/):
// Tue–Fri 17:00–21:00, Sat 10:30–16:30, Sun 12:00–18:00, Mon closed.
// Christmas closures published: 24, 25, 26, 31 Dec closed.
// Rendered-DOM validation 2026-12-09 (VM Chromium, saved DOM in
// tests/fixtures/js-venues/hoyangerbadet.html): the
// landing page carries NO pool hours — they live on the /opningstider/
// sub-page, so the registry URL points there. The sub-page is in
// NYNORSK, mixing Bokmål "Mandag" with "Tysdag", "Laurdag", "Sundag"
// (the shared dayNamePattern now accepts both), one day per <p>
// ("Mandag: Stengt", "Tysdag: 17.00 - 21.00"). <main> carries no
// "Høyangerbadet" anchor — the page is identified by its <h1>
// "Opningstider" instead. The fixed closed-dates line on the page
// ("Faste datoar vi held stengt: 1. januar, 1. mai, 17. mai, 24./25./26.
// desember, 31. desember") also publishes 1 January as closed, so the
// exceptions below now close 2027-01-01 too — the earlier "1 Jan is NOT
// published" note described the landing page, which has no hours at all.
const hoyangerReviewedWeek = [
  [],
  [{ start: 1020, end: 1260 }],
  [{ start: 1020, end: 1260 }],
  [{ start: 1020, end: 1260 }],
  [{ start: 1020, end: 1260 }],
  [{ start: 630, end: 990 }],
  [{ start: 720, end: 1080 }],
];
export const hoyangerbadetPoolUrl = id => id === "no-hoyangerbadet" ? "https://www.hoyanger.kommune.no/hoyangerbadet/opningstider/" : undefined;
export function parseHoyangerbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-hoyangerbadet") throw new Error("Not a Høyangerbadet pool");
  const $ = load(html);
  if (normalized($("main h1").text()) !== "Opningstider") throw new Error("Missing Høyangerbadet timetable page");
  const lines = $("main p").toArray().map(node => normalized($(node).text())).filter(Boolean);
  const closedDates = lines.find(line => line.startsWith("Faste datoar vi held stengt:"));
  if (!closedDates
    || !["1. januar", "1. mai", "17. mai", "24. desember", "25. desember", "26. desember", "31. desember"]
      .every(date => closedDates.includes(date))) {
    throw new Error("Høyangerbadet timetable changed: fixed closed-dates line not found");
  }
  if (!lines.includes("Alle skal vera ute av bassenget 15 min før stengetid.")) {
    throw new Error("Høyangerbadet timetable changed: pool-exit note not found");
  }
  const week = Array(7).fill(null);
  let dayLines = 0;
  for (const raw of lines) {
    const match = dayPartPattern.exec(raw);
    if (!match) continue;
    dayLines += 1;
    const [, daysPart, , value] = match;
    const days = dayIndexes(daysPart);
    const closed = /^(?:lukket|stengt)\.?$/iu.test(value);
    const slots = closed ? [] : value.split(/\s+og\s+/u).map(slot => parseSlot(slot, {}));
    if (!days.length || (!slots.length && !closed)) throw new Error(`Unexpected Høyangerbadet swim hours: ${raw}`);
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Høyangerbadet weekday");
      week[index] = slots;
    }
  }
  if (dayLines !== 7) throw new Error("Høyangerbadet timetable changed: expected 7 weekday lines");
  if (week.includes(null)) throw new Error("Høyangerbadet timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(hoyangerReviewedWeek)) {
    throw new Error("Høyangerbadet timetable changed: hours differ from the reviewed week");
  }
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"].map(day => closedDay(day)),
  };
}

// --- Vennesla svømmehall --------------------------------------------------------
// Hours verified 2026-12-08 (vennesla.kommune.no/.../svommehall/): Tue/Wed/Fri
// 15:00–20:30, Thu 06:00–07:45 + 15:00–20:30, Sat–Sun 11:00–17:30, Mon
// closed. Christmas hours unpublished — edition ends 2026-12-20.
// Raw-HTML validation 2026-12-09: the parent page carries NO hours — the
// timetable is a table (Dag | Klokkeslett) on the "Åpningstider og priser"
// sub-page, so the parser URL points there. "Stengt" is a closed day;
// "06:00–07:45 og 15:00–20:30" splits into two slots.
const venneslaReviewedWeek = [
  [],
  [{ start: 900, end: 1230 }],
  [{ start: 900, end: 1230 }],
  [{ start: 360, end: 465 }, { start: 900, end: 1230 }],
  [{ start: 900, end: 1230 }],
  [{ start: 660, end: 1050 }],
  [{ start: 660, end: 1050 }],
];
export const venneslaPoolUrl = id => id === "no-vennesla-svommehall" ? "https://www.vennesla.kommune.no/kulturhuset/tjenester/svommehall-og-idrettsanlegg/svommehall/apningstider-og-priser/" : undefined;
export function parseVenneslaPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  if (id !== "no-vennesla-svommehall") throw new Error("Not a Vennesla pool");
  const rows = tableByHeader(html, ["Dag", "Klokkeslett"]);
  if (rows.length !== 8) throw new Error("Vennesla timetable changed: expected 7 timetable rows");
  const week = Array(7).fill(null);
  for (const [dayCell, timeCell] of rows.slice(1)) {
    const index = noWeekdays.indexOf(dayCell.toLowerCase());
    if (index < 0) throw new Error(`Unknown Vennesla weekday: ${dayCell}`);
    if (week[index] !== null) throw new Error("Duplicate Vennesla weekday");
    if (/^stengt$/iu.test(timeCell)) {
      week[index] = [];
      continue;
    }
    week[index] = timeCell.split(/\s+og\s+/u).map(range => parseClockRange(range));
    for (let i = 1; i < week[index].length; i += 1) {
      if (week[index][i].start < week[index][i - 1].end) throw new Error("Overlapping Vennesla swim hours");
    }
  }
  if (week.includes(null)) throw new Error("Vennesla timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(venneslaReviewedWeek)) {
    throw new Error("Vennesla timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}

// --- Pirbadet (Trondheim) — RESOLVED in round 2, now publishes ----------------
// Hours verified 2026-12-08 (pirbadet.no/apningstider/, re-fetched 2026-12-08
// 22:21 UTC): Mon/Wed/Fri 06:30–21:00, Tue/Thu 12:00–21:00, Sat/Sun
// 09:00–19:00. Last entry 1 h 15 min before closing.
// The Sat/Sun contradiction is RESOLVED in favour of the visible page text:
// the page text says 09:00, the structured-data block on the same page says
// 10:00, and the 2022 news post documents the change ("Vi utvider
// åpningstiden og åpner allerede kl. 09.00"), the EN page agrees, and every
// secondary source agrees on 09:00. The structured-data block is a stale
// Squarespace SEO block the operator never updated, so it is NOT consulted:
// the parser publishes from the visible timetable and throws on ANY change
// to it. The round-1 verify-and-refuse cross-check is removed deliberately,
// with this reasoning recorded here and in gapfill round 2 §1.
// The page carries three weekday-bearing blocks (pool hours, café hours,
// Christmas hours), so the pool block is selected by its heading
// ("Ordinære åpningstider badet") via the shared parser's blockHeading
// option — the old "exactly one candidate paragraph" rule throws on the real
// page. The café and Christmas blocks are not parsed as week lines.
// Christmas hours as published (full coverage 23 Dec–1 Jan): 23 Dec
// 06:30–16:00, 24–25 Dec closed, 26–27 Dec 09:00–19:00, 28 Dec 06:30–19:00,
// 29 Dec 10:00–19:00, 30 Dec 06:30–19:00, 31 Dec 10:00–16:00, 1 Jan closed.
export const pirbadetPoolUrl = id => id === "no-pirbadet" ? "https://www.pirbadet.no/apningstider/" : undefined;
const pirbadetReviewedWeek = [
  [{ start: 390, end: 1260 }],
  [{ start: 720, end: 1260 }],
  [{ start: 390, end: 1260 }],
  [{ start: 720, end: 1260 }],
  [{ start: 390, end: 1260 }],
  [{ start: 540, end: 1140 }],
  [{ start: 540, end: 1140 }],
];
export function parsePirbadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  const week = parseNorwegianWeek(html, source, {
    anchor: "Pirbadet", venueId: "no-pirbadet", id, edition: [from, until],
    blockHeading: "Ordinære åpningstider badet",
  });
  // The page text and the structured data disagreed on Sat/Sun (09:00 vs
  // 10:00); the visible text won (see round-2 research §1). Compare against
  // the reviewed week so the page flipping back to 10:00 throws instead of
  // silently publishing the stale value.
  if (JSON.stringify(week) !== JSON.stringify(pirbadetReviewedWeek)) {
    throw new Error("Pirbadet timetable changed: hours differ from the reviewed week");
  }
  const entryWeek = week.map(slots => slots
    .map(({ start, end }) => ({ start, end: end - 75 })).filter(slot => slot.start < slot.end));
  const christmas = {
    "2026-12-23": [{ start: 390, end: 960 }],
    "2026-12-24": [], "2026-12-25": [],
    "2026-12-26": [{ start: 540, end: 1140 }], "2026-12-27": [{ start: 540, end: 1140 }],
    "2026-12-28": [{ start: 390, end: 1140 }],
    "2026-12-29": [{ start: 600, end: 1140 }],
    "2026-12-30": [{ start: 390, end: 1140 }],
    "2026-12-31": [{ start: 600, end: 960 }],
    "2027-01-01": [],
  };
  return {
    hours: [
      timetable("Publikumsbading", "swim", week, from, until, source),
      timetable("Siste innslipp", "entry", entryWeek, from, until, source),
    ],
    exceptions: christmasExceptions(christmas, { from: "2026-12-23", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Lustrabadet — PUBLISHES (round 3: Christmas resolved) ------------------
// Week verified 2026-12-08 (lustrabadet.no/opningstider): Mon & Thu
// 15:00–20:30, Tue 10:00–20:30, Wed & Fri 06:30–08:30 (morgonsvømming) +
// 12:00–20:30, Sat–Sun 10:00–17:00. The real page writes the day groups with
// a trailing comma ("Mandag og torsdag, 15:00 - 20:30") and the morning slot
// with a "(morgonsvømming)" label — the shared dayPartPattern accepts the
// comma, and the label is allow-listed below (keyed with its parentheses, as
// printed). The parsed week is compared against the reviewed week, so any
// change throws.
// Christmas 2026 as published (full coverage 21–31 Dec; 1 Jan NOT published
// and NOT covered): 21–22 Dec 10:00–18:00, 23–25 Dec closed, 26–27 Dec
// ORDINARY Sat/Sun 10:00–17:00, 28–30 Dec 10:00–18:00, 31 Dec 10:00–17:00.
// The 26–27 Dec reading is an inference, recorded in round-3 research §2:
// the page lists every December day that deviates from ordinary hours
// (including all closed days), and the weekend already runs 10:00–17:00, so
// no special entry is needed for those days. If the operator confirms
// 26–27 Dec closed instead, change the Christmas map below — the parser
// will keep publishing ordinary hours for those days until then, so confirm
// on Lenovo. 31 Dec was corrected in round 3 (10:00–17:00, not 10:00–18:00
// as round 1/2 recorded).
// The 25 Dec "Bade-disco" family event listed by Sognasamla (round 2 §17)
// is NOT seeded: the official page says closed 23–25 Dec. The Sognasamla
// page returned HTTP 403 when re-checked in round 3.
// Raw-HTML validation 2026-12-09: the ordinary hours are pairs of <p>s
// under the exact heading "Opningstider" (Squarespace): a day <p>
// ("Måndag og torsdag") then one or two time <p>s ("15:00 - 20:30",
// "06:30 - 08:30 (morgonsymjing)" + "12:00 - 20:30"). Day and time are
// never on one line, so the shared paragraph parser threw. The heading
// match is exact: the page also has "Spesielle opningstider 2026", whose
// December list was spot-checked against the Christmas map below
// (21–22 Dec 10:00–18:00, 23–25 Dec closed, 28–30 Dec 10:00–18:00,
// 31 Dec 10:00–17:00 — matches; 26–27 Dec stay ordinary by inference).
const lustrabadetLabels = { "(morgonsymjing)": { note: "Morgensvømming" } };
const lustrabadetReviewedWeek = [
  [{ start: 900, end: 1230 }],
  [{ start: 600, end: 1230 }],
  [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 720, end: 1230 }],
  [{ start: 900, end: 1230 }],
  [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 720, end: 1230 }],
  [{ start: 600, end: 1020 }],
  [{ start: 600, end: 1020 }],
];
export const lustrabadetPoolUrl = id => id === "no-lustrabadet" ? "https://www.lustrabadet.no/opningstider" : undefined;
export function parseLustrabadetPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-lustrabadet") throw new Error("Not a Lustrabadet pool");
  const $ = load(html);
  if (!normalized($("body").text()).toLowerCase().includes("lustrabadet")) throw new Error("Missing Lustrabadet timetable page");
  const headings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()) === "Opningstider");
  if (headings.length !== 1) throw new Error("Lustrabadet timetable changed: heading \"Opningstider\" not found");
  const paragraphs = [];
  let node = $(headings[0]).next();
  while (node.length && !/^h[1-6]$/iu.test(node[0].tagName ?? "")) {
    if (node.is("p")) paragraphs.push(normalized($(node).text()));
    node = node.next();
  }
  const week = Array(7).fill(null);
  let current = null;
  for (const raw of paragraphs) {
    const dayMatch = new RegExp(`^(${nynorskDayPattern}(?:\\s*(?:,|og|[-–])\\s*${nynorskDayPattern})*)$`, "iu").exec(raw);
    if (dayMatch) {
      const days = nynorskDayIndexes(dayMatch[1]);
      if (days.some(index => week[index] !== null)) throw new Error("Duplicate Lustrabadet weekday");
      current = days;
      for (const index of days) week[index] = [];
      continue;
    }
    if (current === null) throw new Error(`Lustrabadet timetable changed: ${raw}`);
    const slot = parseSlot(raw, lustrabadetLabels);
    for (const index of current) week[index].push(slot);
  }
  if (week.includes(null)) throw new Error("Lustrabadet timetable is incomplete");
  for (const slots of week) {
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Lustrabadet swim hours");
    }
  }
  if (JSON.stringify(week) !== JSON.stringify(lustrabadetReviewedWeek)) {
    throw new Error("Lustrabadet timetable changed: hours differ from the reviewed week");
  }
  const christmas = {
    "2026-12-21": [{ start: 600, end: 1080 }], "2026-12-22": [{ start: 600, end: 1080 }],
    "2026-12-23": [], "2026-12-24": [], "2026-12-25": [],
    // 26–27 Dec: ordinary Sat/Sun hours (see comment above — inference).
    "2026-12-26": [{ start: 600, end: 1020 }], "2026-12-27": [{ start: 600, end: 1020 }],
    "2026-12-28": [{ start: 600, end: 1080 }], "2026-12-29": [{ start: 600, end: 1080 }],
    "2026-12-30": [{ start: 600, end: 1080 }],
    "2026-12-31": [{ start: 600, end: 1020 }],
  };
  const exceptions = christmasExceptions(christmas, { from: "2026-12-21", to: "2026-12-31", requireCoverage: true });
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions,
  };
}

// --- Oasen svømme- og miljøsenter (Namsos) ----------------------------------
// Hours verified 2026-12-08 from the operator booking system
// (billett.oasennamsos.no/, fetched 2026-12-08 22:22 UTC — the page text DOES
// render). The front page carries a three-column table (Basseng | Badstuer |
// Boblebad), one row per weekday. The parser extracts all three columns and
// asserts each against the reviewed week below — the sauna and hot-tub columns
// are cross-checks, only the pool column is published. A changed row throws.
// Reviewed week: pool Mon–Fri 09:00–19:30, Sat–Sun 10:00–15:30; saunas
// Mon–Fri 09:30–19:45, Sat–Sun 10:30–15:45; hot tub Mon 10:00–19:15, Tue–Fri
// 09:30–19:15, Sat–Sun 09:30–15:15.
// Christmas 2026 (booking page): 23 Dec facility 09:00–12:00 — the pool time
// 09:00–11:30 below is DERIVED from that plus the page's own rule "Basseng
// stenger 30 min før anlegget stenger", not stated directly; 24–26 Dec closed,
// 31 Dec closed, 1 Jan closed; 27–30 Dec and 2 Jan normal ("Ellers holder vi
// åpent som vanlig"). Full coverage 23 Dec–1 Jan, with the regular days
// listed explicitly as regular-hours exceptions.
const oasenReviewed = {
  pool: [[540, 1170], [540, 1170], [540, 1170], [540, 1170], [540, 1170], [600, 930], [600, 930]],
  sauna: [[570, 1185], [570, 1185], [570, 1185], [570, 1185], [570, 1185], [630, 945], [630, 945]],
  hottub: [[600, 1155], [570, 1155], [570, 1155], [570, 1155], [570, 1155], [570, 915], [570, 915]],
};
export const oasenPoolUrl = id => id === "no-oasen-svomme-og-miljosenter" ? "https://billett.oasennamsos.no/" : undefined;
export function parseOasenPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-oasen-svomme-og-miljosenter") throw new Error("Not an Oasen pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!normalized($("body").text()).toLowerCase().includes("oasen")) throw new Error("Missing Oasen timetable page");
  const body = normalized($("body").text());
  if (!/basseng/iu.test(body) || !/badstuer/iu.test(body) || !/boblebad/iu.test(body)) {
    throw new Error("Oasen timetable changed: pool/sauna/hot-tub table not found");
  }
  const rowPattern = new RegExp(`(${noWeekdays.join("|")})(?![-–])\\s+(\\d{1,2}[.:]\\d{2}\\s*[-–]\\s*\\d{1,2}[.:]\\d{2})\\s+(\\d{1,2}[.:]\\d{2}\\s*[-–]\\s*\\d{1,2}[.:]\\d{2})\\s+(\\d{1,2}[.:]\\d{2}\\s*[-–]\\s*\\d{1,2}[.:]\\d{2})`, "giu");
  const rows = [...body.matchAll(rowPattern)];
  if (rows.length !== 7) throw new Error("Oasen timetable changed: expected 7 weekday rows");
  const week = Array(7).fill(null);
  rows.forEach((row, position) => {
    const [, day, pool, sauna, hottub] = row;
    const index = noWeekdays.indexOf(day.toLowerCase());
    if (index !== position) throw new Error("Oasen timetable changed: weekdays out of order");
    if (week[index] !== null) throw new Error("Duplicate Oasen weekday");
    const parsed = [pool, sauna, hottub].map(parseClockRange);
    (["pool", "sauna", "hottub"]).forEach((column, columnIndex) => {
      const [wantStart, wantEnd] = oasenReviewed[column][index];
      if (parsed[columnIndex].start !== wantStart || parsed[columnIndex].end !== wantEnd) {
        throw new Error(`Oasen timetable changed: ${noWeekdays[index]} ${column}`);
      }
    });
    week[index] = [parsed[0]];
  });
  const christmas = {
    "2026-12-23": [{ start: 540, end: 690 }],
    "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
    "2026-12-27": [{ start: 600, end: 930 }],
    "2026-12-28": [{ start: 540, end: 1170 }], "2026-12-29": [{ start: 540, end: 1170 }],
    "2026-12-30": [{ start: 540, end: 1170 }],
    "2026-12-31": [], "2027-01-01": [],
  };
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-23", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Horten svømmehall -------------------------------------------------------
// Hours verified 2026-12-08 from the official Horten kommune page
// (horten.kommune.no/.../horten-svommehall/, last changed 02.12.2026, fetched
// 2026-12-08 22:22 UTC). Two tables on the page: the ordinary-hours table
// (Dag | Type bad | Klokkeslett) and the Christmas table with the same shape.
// Session labels: Morgenbad (morning swim), Fellesbad (public), Voksenbad
// (adults-only, restricted). Monday has no row — the hall is closed on
// Mondays; a Monday row with hours throws. Both tables are parsed generically
// and then compared against the reviewed week/schedule below — any difference
// throws, so a changed page can never publish wrong hours.
// Christmas 2026/2027 (full coverage 24 Dec–1 Jan): 24, 25, 26 Dec closed;
// 27 Dec Fellesbad 10:30–15:00; 28 Dec closed; 29 Dec Morgenbad 06:00–08:30 +
// Fellesbad 15:00–21:00; 30 Dec Morgenbad 06:00–08:30 + Fellesbad 12:00–17:00;
// 31 Dec + 1 Jan closed. Normal hours from Sat 2 Jan.
const hortenLabels = {
  morgenbad: { note: "Morgenbad" },
  fellesbad: { note: "Fellesbad" },
  voksenbad: { note: "Voksenbad", restricted: true },
};
const hortenReviewedWeek = [
  [],
  [{ start: 360, end: 510, note: "Morgenbad" }, { start: 900, end: 1140, note: "Fellesbad" }, { start: 1140, end: 1260, restricted: true, note: "Voksenbad" }],
  [{ start: 360, end: 510, note: "Morgenbad" }, { start: 720, end: 1020, note: "Fellesbad" }],
  [{ start: 360, end: 510, note: "Morgenbad" }, { start: 900, end: 1140, note: "Fellesbad" }, { start: 1140, end: 1260, restricted: true, note: "Voksenbad" }],
  [{ start: 900, end: 1260, note: "Fellesbad" }],
  [{ start: 600, end: 900, note: "Fellesbad" }],
  [{ start: 630, end: 900, note: "Fellesbad" }],
];
const hortenReviewedChristmas = {
  "2026-12-24": [], "2026-12-25": [], "2026-12-26": [],
  "2026-12-27": [{ start: 630, end: 900, note: "Fellesbad" }],
  "2026-12-28": [],
  "2026-12-29": [{ start: 360, end: 510, note: "Morgenbad" }, { start: 900, end: 1260, note: "Fellesbad" }],
  "2026-12-30": [{ start: 360, end: 510, note: "Morgenbad" }, { start: 720, end: 1020, note: "Fellesbad" }],
  "2026-12-31": [], "2027-01-01": [],
};
function hortenSlot(label, range) {
  const spec = hortenLabels[normalized(label).toLowerCase()];
  if (!spec) throw new Error(`Unreviewed Horten swim session label: ${label}`);
  const { start, end } = parseClockRange(range);
  return { start, end, ...(spec.restricted ? { restricted: true } : {}), ...(spec.note ? { note: spec.note } : {}) };
}
export const hortenPoolUrl = id => id === "no-horten-svommehall" ? "https://www.horten.kommune.no/kultur-idrett-og-fritid/idrett-og-friluftsliv/horten-svommehall/" : undefined;
export function parseHortenPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-31";
  assertEdition(source, from, until);
  if (id !== "no-horten-svommehall") throw new Error("Not a Horten pool");
  const rows = tableRowsAfterHeading(html, "Åpningstider Horten svømmehall");
  if (JSON.stringify(rows[0]) !== JSON.stringify(["Dag", "Type bad", "Klokkeslett"])) {
    throw new Error("Horten timetable changed: ordinary-hours table header not found");
  }
  const week = Array(7).fill(null);
  let current = null;
  for (const [dayCell, label, range] of rows.slice(1)) {
    if (dayCell) {
      current = noWeekdays.indexOf(dayCell.toLowerCase());
      if (current < 0) throw new Error(`Unknown Horten weekday: ${dayCell}`);
      if (week[current] !== null) throw new Error("Duplicate Horten weekday");
      week[current] = [];
    }
    if (current === null) throw new Error("Horten timetable changed: session row before any weekday");
    week[current].push(hortenSlot(label, range));
  }
  for (let index = 0; index < 7; index += 1) {
    if (week[index] === null) week[index] = [];
    const slots = week[index];
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Horten swim hours");
    }
  }
  if (JSON.stringify(week) !== JSON.stringify(hortenReviewedWeek)) {
    throw new Error("Horten timetable changed: ordinary hours differ from the reviewed week");
  }
  const christmasRows = tableRowsAfterHeading(html, "Åpningstider jul og nyttår 2026/2027");
  if (JSON.stringify(christmasRows[0]) !== JSON.stringify(["Dag", "Type bad", "Klokkeslett"])) {
    throw new Error("Horten timetable changed: Christmas table header not found");
  }
  const christmas = {};
  let currentDate = null;
  for (const [dayCell, label, range] of christmasRows.slice(1)) {
    if (dayCell) {
      const match = /^(\S+) (\d{1,2})\. (desember|januar)/u.exec(dayCell);
      if (!match) throw new Error(`Horten Christmas timetable changed: ${dayCell}`);
      const [, weekday, dayNumber, month] = match;
      const year = month === "januar" ? 2027 : 2026;
      currentDate = `${year}-${month === "januar" ? "01" : "12"}-${dayNumber.padStart(2, "0")}`;
      const actual = new Intl.DateTimeFormat("en-US", { weekday: "long", timeZone: "Europe/Oslo" })
        .format(new Date(`${currentDate}T12:00:00+01:00`)).toLowerCase();
      const norwegian = { monday: "mandag", tuesday: "tirsdag", wednesday: "onsdag", thursday: "torsdag", friday: "fredag", saturday: "lørdag", sunday: "søndag" }[actual];
      if (norwegian !== weekday.toLowerCase()) throw new Error(`Horten Christmas timetable changed: ${dayCell} is not a ${weekday}`);
      if (Object.hasOwn(christmas, currentDate)) throw new Error("Duplicate Horten Christmas day");
      christmas[currentDate] = [];
    }
    if (currentDate === null) throw new Error("Horten Christmas timetable changed: session row before any date");
    if (/^stengt$/iu.test(range)) {
      if (label) throw new Error("Horten Christmas timetable changed: closed day with a session label");
    } else {
      christmas[currentDate].push(hortenSlot(label, range));
    }
  }
  if (JSON.stringify(christmas) !== JSON.stringify(hortenReviewedChristmas)) {
    throw new Error("Horten timetable changed: Christmas hours differ from the reviewed schedule");
  }
  return {
    hours: [timetable("Publikumsbading", "swim", week, from, until, source)],
    exceptions: christmasExceptions(christmas, { from: "2026-12-24", to: "2027-01-01", requireCoverage: true }),
  };
}

// --- Frolandia (Froland) --------------------------------------------------------
// Hours verified 2026-12-08 from the official Froland kommune table
// (froland.kommune.no/frolandia/bad/apningstider/, search crawl 2026-12-08).
// Table shape (Ukedag | Morgen | Kveld), one row per weekday plus one sub-row
// for Tuesday: the Tuesday evening cell carries the footnote "** KUN
// voksensvømming kl.17-20" and the sub-row ("** Voksensvømming", 17:00–20:00)
// is the restricted part — the evening splits into public 15:00–17:00 and
// adults-only 17:00–20:00. Monday evening is adults-only for the whole
// 16:00–20:00 ("* KUN voksensvømming…"). Footnote remainders come from an
// allow-list; any other remainder throws. The parsed week is compared against
// the reviewed week below — any difference throws.
// Christmas 2026 hours are unpublished — edition ends 2026-12-20.
const frolandiaFootnotes = {
  "": null,
  "* KUN voksensvømming. Terapi-/varmtvannsbasseng stengt. Badstue åpent.": "restricted",
  "** KUN voksensvømming kl.17-20": "split",
};
const frolandiaReviewedWeek = [
  [{ start: 960, end: 1200, restricted: true, note: "KUN voksensvømming" }],
  [{ start: 390, end: 660 }, { start: 900, end: 1020 }, { start: 1020, end: 1200, restricted: true, note: "KUN voksensvømming" }],
  [{ start: 540, end: 660 }, { start: 900, end: 1200 }],
  [{ start: 510, end: 660 }, { start: 900, end: 1200 }],
  [{ start: 900, end: 1200 }],
  [{ start: 660, end: 1020 }],
  [{ start: 660, end: 1020 }],
];
function frolandiaCell(cell) {
  const text = normalized(cell);
  if (text === "" || /^stengt$/iu.test(text)) return null;
  const match = /^(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})(.*)$/u.exec(text);
  if (!match) throw new Error(`Frolandia timetable changed: ${cell}`);
  const [, range, remainder] = match;
  const kind = frolandiaFootnotes[normalized(remainder)];
  if (kind === undefined) throw new Error(`Unreviewed Frolandia timetable footnote: ${remainder}`);
  return { slot: parseClockRange(range), kind };
}
export const frolandiaPoolUrl = id => id === "no-frolandia-bad" ? "https://www.froland.kommune.no/frolandia/bad/apningstider/" : undefined;
export function parseFrolandiaPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  if (id !== "no-frolandia-bad") throw new Error("Not a Frolandia pool");
  const rows = tableRowsAfterHeading(html, "Åpningstider bad");
  if (JSON.stringify(rows[0]) !== JSON.stringify(["Ukedag", "Morgen", "Kveld"])) {
    throw new Error("Frolandia timetable changed: table header not found");
  }
  if (rows.length !== 9) throw new Error("Frolandia timetable changed: expected 8 timetable rows");
  const week = Array(7).fill(null);
  for (const [dayCell, morningCell, eveningCell] of rows.slice(1)) {
    // Sub-row first: on the live page it REPEATS the weekday in the day
    // cell ("Tirsdag | ** Voksensvømming | 17:00 - 20:00"), so the marker
    // is the "** Voksensvømming" morning cell, not an empty day cell.
    if (normalized(morningCell) === "** Voksensvømming") {
      const part = frolandiaCell(eveningCell);
      if (!part || part.kind) throw new Error("Frolandia timetable changed: sub-row session not a plain interval");
      const daySlots = week.flat().filter(Boolean);
      const split = daySlots.find(slot => slot.__split);
      if (!split) throw new Error("Frolandia timetable changed: sub-row without a split evening");
      if (part.slot.start < split.start || part.slot.end !== split.end) {
        throw new Error("Frolandia timetable changed: sub-row outside the split evening");
      }
      const index = week.findIndex(slots => slots?.some(slot => slot.__split));
      week[index] = week[index].map(slot => {
        if (!slot.__split) return slot;
        const { __split, ...rest } = slot;
        return rest;
      });
      const publicSlot = { start: split.start, end: part.slot.start };
      const restrictedSlot = { ...part.slot, restricted: true, note: "KUN voksensvømming" };
      week[index] = [...week[index].filter(slot => slot.start !== split.start), publicSlot, restrictedSlot]
        .sort((a, b) => a.start - b.start);
      continue;
    }
    if (dayCell) {
      const index = noWeekdays.indexOf(dayCell.toLowerCase());
      if (index < 0) throw new Error(`Unknown Frolandia weekday: ${dayCell}`);
      if (week[index] !== null) throw new Error("Duplicate Frolandia weekday");
      week[index] = [];
      const morning = frolandiaCell(morningCell);
      if (morning) {
        if (morning.kind) throw new Error("Frolandia timetable changed: footnote on a morning session");
        week[index].push(morning.slot);
      }
      const evening = frolandiaCell(eveningCell);
      if (evening) {
        if (evening.kind === "restricted") {
          week[index].push({ ...evening.slot, restricted: true, note: "KUN voksensvømming" });
        } else if (evening.kind === "split") {
          week[index].push({ __split: true, ...evening.slot });
        } else {
          week[index].push(evening.slot);
        }
      }
    } else {
      throw new Error(`Frolandia timetable changed: unexpected sub-row ${morningCell}`);
    }
  }
  for (let index = 0; index < 7; index += 1) {
    if (week[index] === null) throw new Error("Frolandia timetable is incomplete");
    const slots = week[index];
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Frolandia swim hours");
    }
  }
  if (JSON.stringify(week) !== JSON.stringify(frolandiaReviewedWeek)) {
    throw new Error("Frolandia timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}

// --- Øygarden public pools (one page, three venues with catalogue ids) ---------
// Hours verified 2026-12-08 from the municipal page
// (oygarden.kommune.no/.../idrett/offentleg-bading/, last changed 27.10.2026,
// fetched 2026-12-08 22:22 UTC). One page lists four pools, each under its
// own heading with bullet lines in Nynorsk: "Tysdagar familiebading
// kl. 17.00 - 19.00 og vaksenbading kl. 19.00 - 21.00". The label comes BEFORE
// the time here (unlike the Bokmål week parser), so this is a dedicated
// parser: it finds the venue heading, takes the list items until the next
// heading, and parses each line as (Nynorsk plural weekday) + one or more
// "<label> kl. HH.MM - HH.MM" segments joined by "og". Labels: familiebading
// (public), vaksenbading (adults-only, restricted); a segment without a label
// is public. Only <li> items are read — the contact paragraph under each
// heading is not a timetable line. The parsed week is compared against the
// reviewed week — any difference throws.
// Hours follow the school calendar and the pools are closed in school
// holidays, so no Christmas hours exist — every Øygarden parser edition ends
// 2026-12-20. Stranda symjehall is NOT built here: it has no catalogue id
// (confirmed absent from the venue list) — the same parser extends to it once
// a seed id exists. Do not invent one.
const oygardenDays = { måndagar: 0, tysdagar: 1, onsdagar: 2, torsdagar: 3, fredagar: 4, laurdagar: 5, søndagar: 6 };
const oygardenLabels = {
  familiebading: {},
  vaksenbading: { restricted: true, note: "Vaksenbading" },
};
const oygardenVenues = {
  "no-hjeltefjorden-arena-svommehall": {
    heading: "Hjeltefjorden Arena symjehall",
    closedIfMissing: [0, 1, 3, 4],
    week: [[], [], [{ start: 1020, end: 1260 }], [], [], [{ start: 600, end: 900 }], [{ start: 600, end: 900 }]],
  },
  "no-straume-terapibad": {
    heading: "Straume terapibasseng",
    closedIfMissing: [0, 1, 2, 3],
    week: [[], [], [], [], [{ start: 960, end: 1200 }], [{ start: 600, end: 900 }], [{ start: 600, end: 900 }]],
  },
  "no-agotnes": {
    heading: "Symjebasseng på Ågotnes",
    closedIfMissing: [0, 2, 4, 5, 6],
    week: [[], [{ start: 1050, end: 1245 }], [], [{ start: 1050, end: 1245 }], [], [], []],
  },
};
const oygardenPageUrl = "https://www.oygarden.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/offentleg-bading/";
export const hjeltefjordenPoolUrl = id => id === "no-hjeltefjorden-arena-svommehall" ? oygardenPageUrl : undefined;
export const straumePoolUrl = id => id === "no-straume-terapibad" ? oygardenPageUrl : undefined;
export const agotnesPoolUrl = id => id === "no-agotnes" ? oygardenPageUrl : undefined;
function parseOygardenPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  const venue = oygardenVenues[id];
  if (!venue) throw new Error("Not an Øygarden pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!normalized($("main").text()).toLowerCase().includes("offentleg bading")) {
    throw new Error("Missing Offentleg bading page");
  }
  const headings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()).toLowerCase().includes(venue.heading.toLowerCase()));
  if (headings.length !== 1) throw new Error(`Øygarden timetable changed: heading "${venue.heading}" not found`);
  const lines = [];
  let node = $(headings[0]).next();
  while (node.length && !/^h[1-6]$/iu.test(node[0].tagName ?? "")) {
    if (node.is("ul, ol")) node.find("li").each((_, li) => lines.push($(li).text()));
    node = node.next();
  }
  if (!lines.length) throw new Error(`Øygarden timetable changed: no hours under heading "${venue.heading}"`);
  const week = Array(7).fill(null);
  for (const raw of lines.map(normalized).filter(Boolean)) {
    const match = /^(\S+)\s+(.+)$/u.exec(raw);
    if (!match) throw new Error(`Øygarden timetable changed: ${raw}`);
    const [, dayWord, rest] = match;
    const index = oygardenDays[dayWord.toLowerCase()];
    if (index === undefined) throw new Error(`Unknown Øygarden weekday: ${dayWord}`);
    if (week[index] !== null) throw new Error("Duplicate Øygarden weekday");
    const slots = rest.split(/\s+og\s+/u).map(segment => {
      const seg = /^(?:(\S+)\s+)?kl\.?\s*(\d{1,2})[.:](\d{2})\s*[-–]\s*(\d{1,2})[.:](\d{2})$/u.exec(segment);
      if (!seg) throw new Error(`Øygarden timetable changed: ${segment}`);
      const [, label, sh, sm, eh, em] = seg;
      const start = +sh * 60 + +sm;
      const end = +eh * 60 + +em;
      if (start >= end || end > 1440) throw new Error("Invalid Øygarden swim interval");
      if (label === undefined) return { start, end };
      const spec = oygardenLabels[normalized(label).toLowerCase()];
      if (!spec) throw new Error(`Unreviewed Øygarden swim session label: ${label}`);
      return { start, end, ...(spec.restricted ? { restricted: true } : {}), ...(spec.note ? { note: spec.note } : {}) };
    });
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Øygarden swim hours");
    }
    week[index] = slots;
  }
  for (const index of venue.closedIfMissing) {
    if (week[index] === null) {
      week[index] = [];
    } else if (week[index].length > 0) {
      throw new Error(`Øygarden timetable changed: ${Object.keys(oygardenDays)[index]} is closed in the reviewed timetable but the page now lists hours`);
    }
  }
  if (week.includes(null)) throw new Error("Øygarden timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(venue.week)) {
    throw new Error("Øygarden timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}
export function parseHjeltefjordenPool(html, source, id) {
  if (id !== "no-hjeltefjorden-arena-svommehall") throw new Error("Not a Hjeltefjorden pool");
  return parseOygardenPool(html, source, id);
}
export function parseStraumePool(html, source, id) {
  if (id !== "no-straume-terapibad") throw new Error("Not a Straume pool");
  return parseOygardenPool(html, source, id);
}
export function parseAgotnesPool(html, source, id) {
  if (id !== "no-agotnes") throw new Error("Not an Ågotnes pool");
  return parseOygardenPool(html, source, id);
}

// --- Råholt Bad (Eidsvoll) -----------------------------------------------------
// Hours verified 2026-12-08 from the official main page
// (eidsvoll.kommune.no/.../raholt-bad/, last changed 16.11.2026, fetched
// 2026-12-08 22:23 UTC). Table shape (Morgensvøm | Svømming), one row per
// weekday. The morning-swim column is a separate session (note
// "Morgensvømming"); the swimming column is the main public swim. The parsed
// week is compared against the reviewed week below — any difference throws.
// NOTE: round 1 recorded different hours from this same page (Mon/Tue
// 10:00–20:00, Wed/Thu 10:00–15:00). The page was re-saved 16.11.2026 and the
// current crawl is authoritative; the parser is built from it, and Lenovo
// raw-HTML validation must confirm which reading is live. The stale sub-page
// (…/raholt-bad/apningstider/, last changed 22.03.2024) is NOT used.
// Christmas 2026 hours are unpublished — edition ends 2026-12-20.
const raaholtReviewedWeek = [
  [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 660, end: 1200 }],
  [{ start: 840, end: 1200 }],
  [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 840, end: 1200 }],
  [{ start: 840, end: 1200 }],
  [{ start: 390, end: 510, note: "Morgensvømming" }, { start: 660, end: 1200 }],
  [{ start: 540, end: 1020 }],
  [{ start: 540, end: 1020 }],
];
export const raaholtPoolUrl = id => id === "no-raholt-bad" ? "https://www.eidsvoll.kommune.no/tjenester/Kultur-idrett-og-fritid/raholt-bad/" : undefined;
export function parseRaaholtPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-20";
  assertEdition(source, from, until);
  if (id !== "no-raholt-bad") throw new Error("Not a Råholt pool");
  const rows = tableRowsAfterHeading(html, "Åpningstider");
  if (JSON.stringify(rows[0]) !== JSON.stringify(["", "Morgensvøm", "Svømming"])) {
    throw new Error("Råholt timetable changed: table header not found");
  }
  if (rows.length !== 8) throw new Error("Råholt timetable changed: expected 7 timetable rows");
  const week = Array(7).fill(null);
  for (const [dayCell, morningCell, swimCell] of rows.slice(1)) {
    const index = noWeekdays.indexOf(dayCell.toLowerCase());
    if (index < 0) throw new Error(`Unknown Råholt weekday: ${dayCell}`);
    if (week[index] !== null) throw new Error("Duplicate Råholt weekday");
    const slots = [];
    if (normalized(morningCell) !== "") {
      const morning = parseClockRange(morningCell);
      slots.push({ ...morning, note: "Morgensvømming" });
    }
    slots.push(parseClockRange(swimCell));
    for (let i = 1; i < slots.length; i += 1) {
      if (slots[i].start < slots[i - 1].end) throw new Error("Overlapping Råholt swim hours");
    }
    week[index] = slots;
  }
  if (week.includes(null)) throw new Error("Råholt timetable is incomplete");
  if (JSON.stringify(week) !== JSON.stringify(raaholtReviewedWeek)) {
    throw new Error("Råholt timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}

// --- Hitrahallen (Hitra) ----------------------------------------------------
// Ordinary week verified 2026-12-08 from the official hours page
// (hitrahallen.com/apningstider/, fetched 2026-12-08 22:40 UTC): swim hall
// Mon–Tue closed, Wed–Fri 16:00–20:00, Sat–Sun 11:00–17:00. The page writes
// abbreviated weekday ranges ("Man-tirs", "Ons-fre", "Lør-søn"); the parser
// expands those abbreviations before parsing, scoped to the SVØMMEHALL
// block (the page carries weekday-bearing blocks for bowling, the activity
// hall, the gym and the solarium too). The parsed week is compared against
// the reviewed week, so any change throws.
// Christmas 2026 (24 Dec closed, 25 Dec closed, 26–30 Dec 11:00–17:00,
// 31 Dec closed, 1 Jan closed) is published on the front page ONLY as an
// image (apningstider-jul-hitrahallen-2026.png) — it is NOT in the HTML, so
// no Christmas exceptions are published here and the edition ends 23 Dec
// 2026. Do not extend the edition past Christmas without an HTML source for
// the Christmas hours (or an image-OCR step in the pipeline).
// The Wed morning swim 06:30–08:00 (round 1, from an older crawl) does NOT
// appear on the current hours page. It is NOT seeded; if the live page
// carries a morning-swim line, the strict week parse throws instead of
// publishing an incomplete week.
const hitrahallenAbbreviations = [
  [/man-tirs/giu, "Mandag - tirsdag"],
  [/ons-fre/giu, "Onsdag - fredag"],
  [/lør-søn/giu, "Lørdag - søndag"],
];
export const hitrahallenPoolUrl = id => id === "no-hitrahallen-svommebasseng" ? "https://www.hitrahallen.com/apningstider/" : undefined;
const hitrahallenReviewedWeek = [
  [], [],
  [{ start: 960, end: 1200 }],
  [{ start: 960, end: 1200 }],
  [{ start: 960, end: 1200 }],
  [{ start: 660, end: 1020 }],
  [{ start: 660, end: 1020 }],
];
export function parseHitrahallenPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2026-12-23";
  const expanded = hitrahallenAbbreviations.reduce(
    (text, [pattern, replacement]) => text.replace(pattern, replacement), html);
  // Raw-HTML validation 2026-12-09: the page has no <main> (WordPress
  // tagdiv theme), so the week parser reads <body> instead.
  const week = parseNorwegianWeek(expanded, source, {
    anchor: "Hitrahallen", venueId: "no-hitrahallen-svommebasseng", id, edition: [from, until],
    blockHeading: "SVØMMEHALL", scope: "body",
  });
  if (JSON.stringify(week) !== JSON.stringify(hitrahallenReviewedWeek)) {
    throw new Error("Hitrahallen timetable changed: hours differ from the reviewed week");
  }
  return { hours: [timetable("Publikumsbading", "swim", week, from, until, source)], exceptions: [] };
}

// --- Kippermoen idrettssenter (Mosjøen) — CHRISTMAS EXCEPTIONS ONLY --------
// Christmas hours verified 2026-12-08 from the official Vefsn kommune news
// page "Våre åpningstider i julen" (published 1 Dec 2026, fetched 2026-12-08
// 22:41 UTC). The list gives centre hours with pool hours in brackets —
// the POOL hours are published below. The ordinary week is still
// secondary-only (svom.no Tue–Fri 16:00–19:00, Sat/Sun 12:00–17:00), so this
// parser returns hours: [] and ONLY the dated exceptions. The wiring must
// accept an exceptions-only result; do not treat the empty hours array as a
// failed parse, and do not wire this as a week parser.
// Reviewed list (verbatim from the page — every line is validated, a changed
// line throws):
//   23. desember: 10:00 – 16:00 (Basseng 11:00 – 15:00)
//   Julaften: Stengt
//   25. og 26. desember: Stengt
//   Søndag 27. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)
//   Mandag 28. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)
//   Tirsdag 29. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)
//   Onsdag 30. desember: 10:00 – 18:00 (Basseng 12:00 – 17:00)
//   Nyttårsaften: Stengt
//   1. januar: Stengt
//   2. januar: Vanlige åpningstider
//   3. januar: Vanlige åpningstider
//   4. januar: Stengt for planleggingsdager
//   5. januar: Stengt for planleggingsdager
// 2–3 Jan ("Vanlige åpningstider") carry no times and are validated but NOT
// published as hours — the ordinary week is unknown. 4–5 Jan are published
// as closed: the whole centre is closed for planning days, so the pool is
// closed too (inference recorded here). Weekday names on the dated lines are
// checked against the real calendar (27 Dec 2026 is a Sunday, 28 Mon,
// 29 Tue, 30 Wed).
const kippermoenReviewed = {
  "2026-12-23": { centre: [600, 960], pool: [660, 900] },
  "2026-12-24": "closed",
  "2026-12-25": "closed", "2026-12-26": "closed",
  "2026-12-27": { centre: [600, 1080], pool: [720, 1020] },
  "2026-12-28": { centre: [600, 1080], pool: [720, 1020] },
  "2026-12-29": { centre: [600, 1080], pool: [720, 1020] },
  "2026-12-30": { centre: [600, 1080], pool: [720, 1020] },
  "2026-12-31": "closed",
  "2027-01-01": "closed",
  "2027-01-02": "ordinary", "2027-01-03": "ordinary",
  "2027-01-04": "closed", "2027-01-05": "closed",
};
const kippermoenMonths = { desember: ["2026", "12"], januar: ["2027", "01"] };
const kippermoenNamedDays = { julaften: "2026-12-24", "nyttårsaften": "2026-12-31" };
export const kippermoenPoolUrl = id => id === "no-kippermoen-idrettssenter" ? "https://www.vefsn.kommune.no/nyhetsarkiv/nyheter-forside/2026-12-01-vare-apningstider-i-julen" : undefined;
export function parseKippermoenPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-05";
  assertEdition(source, from, until);
  if (id !== "no-kippermoen-idrettssenter") throw new Error("Not a Kippermoen pool");
  const $ = load(html);
  if (!normalized($("main").text()).toLowerCase().includes("kippermoen")) {
    throw new Error("Missing Kippermoen timetable page");
  }
  const headings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()).toLowerCase().includes("åpningstider kippermoen idrettssenter"));
  if (headings.length !== 1) throw new Error("Kippermoen timetable changed: heading not found");
  const lines = [];
  let node = $(headings[0]).next();
  while (node.length && !/^h[1-6]$/iu.test(node[0].tagName ?? "")) {
    // Only the <ul> list is the Christmas list. A trailing note paragraph
    // ("Qvales mestringshus har siste åpningsdag …") follows the list on the
    // live page and must not be parsed as a timetable line.
    if (node.is("ul, ol")) node.find("li").each((_, li) => lines.push(normalized($(li).text())));
    node = node.next();
  }
  if (!lines.length) throw new Error("Kippermoen timetable changed: no Christmas list found");
  const parsed = {};
  const addDate = (date, value) => {
    if (Object.hasOwn(parsed, date)) throw new Error(`Duplicate Kippermoen date: ${date}`);
    parsed[date] = value;
  };
  const toDate = (day, monthName) => {
    const [year, month] = kippermoenMonths[monthName.toLowerCase()] ?? [];
    if (!year) throw new Error(`Unknown Kippermoen month: ${monthName}`);
    return `${year}-${month}-${String(day).padStart(2, "0")}`;
  };
  const checkWeekday = (date, weekdayName) => {
    const index = noWeekdays.indexOf(weekdayName.toLowerCase());
    if (index < 0) throw new Error(`Unknown Kippermoen weekday: ${weekdayName}`);
    // getUTCDay: 0 = Sunday; noWeekdays: 0 = Monday.
    const actual = (new Date(`${date}T00:00:00Z`).getUTCDay() + 6) % 7;
    if (actual !== index) throw new Error(`Kippermoen timetable changed: ${date} is not a ${weekdayName}`);
  };
  for (const raw of lines) {
    let match = /^(?:(\S+)\s+)?(\d{1,2})\. (desember|januar): (\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2}) \(Basseng (\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})\)$/iu.exec(raw);
    if (match) {
      const [, weekday, day, month, centreStart, centreEnd, poolStart, poolEnd] = match;
      const date = toDate(+day, month);
      if (weekday) checkWeekday(date, weekday);
      const centre = parseClockRange(`${centreStart} - ${centreEnd}`);
      const pool = parseClockRange(`${poolStart} - ${poolEnd}`);
      addDate(date, { centre: [centre.start, centre.end], pool: [pool.start, pool.end] });
      continue;
    }
    match = /^(\d{1,2})\. og (\d{1,2})\. (desember|januar): Stengt$/iu.exec(raw);
    if (match) {
      const [, first, second, month] = match;
      addDate(toDate(+first, month), "closed");
      addDate(toDate(+second, month), "closed");
      continue;
    }
    match = /^(Julaften|Nyttårsaften): Stengt$/iu.exec(raw);
    if (match) {
      addDate(kippermoenNamedDays[match[1].toLowerCase()], "closed");
      continue;
    }
    match = /^(\d{1,2})\. (desember|januar): Stengt$/iu.exec(raw);
    if (match) {
      addDate(toDate(+match[1], match[2]), "closed");
      continue;
    }
    match = /^(\d{1,2})\. (desember|januar): Vanlige åpningstider$/iu.exec(raw);
    if (match) {
      addDate(toDate(+match[1], match[2]), "ordinary");
      continue;
    }
    match = /^(\d{1,2})\. (desember|januar): Stengt for planleggingsdager$/iu.exec(raw);
    if (match) {
      addDate(toDate(+match[1], match[2]), "closed");
      continue;
    }
    throw new Error(`Kippermoen timetable changed: ${raw}`);
  }
  if (JSON.stringify(parsed) !== JSON.stringify(kippermoenReviewed)) {
    throw new Error("Kippermoen timetable changed: Christmas list differs from the reviewed list");
  }
  const exceptions = Object.entries(parsed)
    .filter(([, value]) => value !== "ordinary")
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, value]) => (value === "closed"
      ? closedDay(day)
      : exceptionDay(day, [{ start: value.pool[0], end: value.pool[1] }])));
  return { hours: [], exceptions };
}

// --- Risenga + Holmen svømmehall (Asker) — CHRISTMAS EXCEPTIONS ONLY -----
// NEW in round 5. Source: official Asker kommune page "Avvikende
// åpningstider Askerbadene"
// (https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/,
// "Sist oppdatert: 25.11.2026", fetched 2026-12-08 23:02 UTC). The page
// lists building-level hours ("Åpningstidene gjelder for bassengområdet")
// for weeks 52–53 under the heading "Skolens juleferie, uke 52-53", one
// <ul> per hall. This is the ONLY Asker Christmas source the parsers read:
// the warm-water and 25 m timeplan PDFs for weeks 52–53
// (hol_vvb_h26_u52-53_1208.pdf, ris_vvb_h26_u52-53_1208.pdf,
// hol_25m_h26_u52-53_1208.pdf, ris_25m_h26_u52-53_1208.pdf — all published
// 08.12.2026, i.e. the day of this round; round 4 could not find them
// because they did not exist yet) are used as CROSS-CHECKS only, not parsed.
// Cross-check results (recorded here so a later PDF-parsing change can be
// validated against them):
// - Warm-water pool, BOTH halls, weeks 52–53: a single "Publikum" span per
//   open day, covering the FULL building hours from the Christmas page, at
//   130 cm depth (Hydrohex virtual-training slots inside those hours).
//   No reserved/course split appears in weeks 52–53, so the warm-water
//   pool is public for every hour the building is open.
// - 25 m pool: the PDFs extract as time segments WITHOUT their lane-colour
//   coding (colour is lost in text extraction), so per-lane public hours
//   cannot be derived from the captured text — the round-2 PDF lane-colour
//   problem STANDS for the 25 m pool. One exception IS readable as text:
//   Risenga Wed 23 Dec 16:30–17:30 "Organisert trening - hele bassenget
//   stengt for publikum" — the 25 m pool closes to the public at 16:30
//   that day while the building (and warm-water pool) stays open to 17:30.
//   The parsers publish BUILDING hours and flag this in the README; a
//   per-pool note belongs in the seed review, not in this parser.
// - Risenga warm-water PDF mislabels Fri 25 Dec "(2. juledag)": 25 Dec is
//   1. juledag (26 Dec is 2. juledag). Dates and weekday order in the PDF
//   are correct; only the label is wrong. Do not "correct" the Christmas
//   page from the PDF.
// - Ticket-sales rule CONFLICTS between official Asker pages: the Christmas
//   page says ticket sales end 45 minutes before closing; BOTH hall pages
//   say "Billettsalg og inngang avsluttes én time før stengetid" (1 hour).
//   Round 4 recorded the official rule as 1 hour (teaterfabrikken.no's
//   45 min was wrong); now an official page itself says 45 min, so the
//   rule is genuinely unresolved between official sources. The parsers do
//   NOT validate or publish any ticket-sales sentence. Do not seed either
//   value until the operator confirms which page is current.
// This helper still parses only dated exceptions. The wired adapter in
// norwegian-asker-public-hours.mjs also validates the separate hall contact
// block now present in raw HTML (reviewed 2026-12-11), keeping the two
// evidence scopes separate and an unknown arrival gate.
// Weekday check: the Christmas list carries no weekday names; the dates
// were verified against the real calendar (21 Dec 2026 is a Monday …
// 1 Jan 2027 is a Friday) with `date -d` in the research notes.
const askerChristmasMonths = { des: ["2026", "12"], jan: ["2027", "01"] };
const askerChristmasPoolUrl = "https://www.asker.kommune.no/kultur-idrett-og-fritid/idrett/svommehaller/holmen-svommehall/avvikende-apningstider-askerbadene/";
export const risengaPoolUrl = id => id === "no-risenga-svommehall" ? askerChristmasPoolUrl : undefined;
export const holmenPoolUrl = id => id === "no-holmen-svommehall" ? askerChristmasPoolUrl : undefined;
// Reviewed Christmas lists, verbatim from the page (every line validated;
// a changed line throws). Labels in brackets are part of the reviewed
// line: "Lille julaften" (23 Dec), "Julaften" (24 Dec), "1. juledag"
// (25 Dec), "2. juledag" (26 Dec), "Nyttårsaften" (31 Dec),
// "1. nyttårsdag" (1 Jan). Days with no bracket have no label.
const askerChristmasReviewed = {
  "no-risenga-svommehall": {
    "2026-12-21": [540, 1050], "2026-12-22": [540, 1050],
    "2026-12-23": [540, 1050], "2026-12-24": "closed",
    "2026-12-25": "closed", "2026-12-26": [540, 1050],
    "2026-12-27": [540, 1050], "2026-12-28": [540, 1050],
    "2026-12-29": [540, 1050], "2026-12-30": [540, 1050],
    "2026-12-31": [540, 930], "2027-01-01": "closed",
  },
  "no-holmen-svommehall": {
    "2026-12-21": [360, 1245], "2026-12-22": [360, 1245],
    "2026-12-23": [360, 1065], "2026-12-24": "closed",
    "2026-12-25": "closed", "2026-12-26": "closed",
    "2026-12-27": [540, 1065], "2026-12-28": [540, 1065],
    "2026-12-29": [540, 1065], "2026-12-30": [540, 1065],
    "2026-12-31": [540, 945], "2027-01-01": "closed",
  },
};
const askerChristmasLabels = {
  "2026-12-23": "Lille julaften", "2026-12-24": "Julaften",
  "2026-12-25": "1. juledag", "2026-12-26": "2. juledag",
  "2026-12-31": "Nyttårsaften", "2027-01-01": "1. nyttårsdag",
};
function parseAskerChristmasPool(html, source, id) {
  const from = "2026-12-08";
  const until = "2027-01-01";
  const reviewed = askerChristmasReviewed[id];
  if (!reviewed) throw new Error("Not an Asker Christmas pool");
  assertEdition(source, from, until);
  const $ = load(html);
  const editionHeadings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()).toLowerCase().includes("skolens juleferie, uke 52-53"));
  if (editionHeadings.length !== 1) throw new Error("Asker Christmas timetable changed: edition heading not found");
  const hallName = id === "no-risenga-svommehall" ? "Risenga svømmehall" : "Holmen svømmehall";
  const hallHeadings = $("main h1, main h2, main h3, main h4, main h5, main h6").toArray()
    .filter(node => normalized($(node).text()) === hallName);
  if (hallHeadings.length !== 1) throw new Error(`Asker Christmas timetable changed: ${hallName} heading not found`);
  const list = $(hallHeadings[0]).next("ul");
  if (!list.length) throw new Error(`Asker Christmas timetable changed: no hours list under ${hallName}`);
  const lines = list.find("li").toArray().map(li => normalized($(li).text()));
  if (!lines.length) throw new Error(`Asker Christmas timetable changed: empty hours list under ${hallName}`);
  const parsed = {};
  for (const raw of lines) {
    let match = /^(\d{1,2})\. (des|jan) kl\. (\d{1,2}:\d{2})-(\d{1,2}:\d{2})(?: \((.+)\))?$/u.exec(raw);
    if (match) {
      const [, day, month, start, end, label] = match;
      const [year, monthNum] = askerChristmasMonths[month] ?? [];
      if (!year) throw new Error(`Unknown Asker Christmas month: ${month}`);
      const date = `${year}-${monthNum}-${String(day).padStart(2, "0")}`;
      const expectedLabel = askerChristmasLabels[date];
      if ((label ?? undefined) !== expectedLabel) throw new Error(`Asker Christmas timetable changed: unexpected label on ${date}`);
      if (Object.hasOwn(parsed, date)) throw new Error(`Duplicate Asker Christmas date: ${date}`);
      const { start: s, end: e } = parseClockRange(`${start}-${end}`);
      parsed[date] = [s, e];
      continue;
    }
    match = /^(\d{1,2})\. (des|jan) Stengt \((.+)\)$/u.exec(raw);
    if (match) {
      const [, day, month, label] = match;
      const [year, monthNum] = askerChristmasMonths[month] ?? [];
      if (!year) throw new Error(`Unknown Asker Christmas month: ${month}`);
      const date = `${year}-${monthNum}-${String(day).padStart(2, "0")}`;
      if (label !== askerChristmasLabels[date]) throw new Error(`Asker Christmas timetable changed: unexpected label on ${date}`);
      if (Object.hasOwn(parsed, date)) throw new Error(`Duplicate Asker Christmas date: ${date}`);
      parsed[date] = "closed";
      continue;
    }
    throw new Error(`Asker Christmas timetable changed: ${raw}`);
  }
  if (JSON.stringify(parsed) !== JSON.stringify(reviewed)) {
    throw new Error("Asker Christmas timetable changed: list differs from the reviewed list");
  }
  const missing = dateRange("2026-12-21", "2027-01-01").filter(day => !Object.hasOwn(parsed, day));
  if (missing.length) throw new Error(`Asker Christmas timetable incomplete: no hours published for ${missing.join(", ")}`);
  const exceptions = Object.entries(parsed)
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, value]) => (value === "closed"
      ? closedDay(day)
      : exceptionDay(day, [{ start: value[0], end: value[1] }])));
  return { hours: [], exceptions };
}
export function parseRisengaPool(html, source, id) {
  return parseAskerChristmasPool(html, source, id);
}
export function parseHolmenPool(html, source, id, keepReviewedCompetition = false) {
  const holiday = parseAskerChristmasPool(html, source, id);
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(new Date(source.checkedAt));
  if (!keepReviewedCompetition && localDay > "2026-12-13") return holiday;
  const $ = load(html);
  const heading = $("main h3").filter((_, node) => normalized($(node).text()) === "NM Ungdom 2026 11.-13. desember");
  const eventInfo = "Torsdag 10.: Svømmehallen åpent frem til kl. 15:45, billettsalg avsluttes kl. 15, alle må være ute av hallen til kl. 16:00. Fredag - søndag 11.-13.: Svømmehallen stengt.";
  if (heading.length !== 1 || normalized(heading.next("ul").text()) !== eventInfo) {
    throw new Error("Holmen December competition closure needs review");
  }
  return { ...holiday, exceptions: [...["2026-12-11", "2026-12-12", "2026-12-13"].map(day => closedDay(day)), ...holiday.exceptions] };
}

// Wired registry — scripts/prepare-nordic-catalogue.mjs refreshes exactly
// these venues. The 24 plain-fetch venues were validated against live raw
// HTML on 2026-12-09 (see norway.md in the validation notes). The 5
// JavaScript-only venues are wired WITH a Playwright browser source
// (scripts/norwegian-browser-source.mjs, `browser: true`): their hours
// are not in the raw HTML, so a plain fetch returns a shell and the
// wiring renders the page in headless Chromium and parses the rendered
// DOM with the same strict parser. Rendered-DOM validation on Lenovo is
// still outstanding for those five — on this VM Chromium cannot reach
// their hosts (net::ERR_TUNNEL_CONNECTION_FAILED, curl returns 200),
// so a browser failure fails the venue closed and keeps last-good hours
// until Lenovo confirms the render. Kippermoen
// return exceptions only (hours: []) — the wiring keeps the venue's
// ordinary hours and publishes only their dated exceptions.
const algardClosureUrl = id => id === "no-algard-svommehall" ? "https://www.gjesdal.kommune.no/aktuelt/algard-svommehall-pusses-opp-slik-at-innbyggere-vil-far-mye-bedre-svommeopplevelser.534265.aspx" : undefined;
const algardClosureThrough = "2026-12-31";

function parseAlgardClosure(html, source) {
  const $ = load(html);
  const notices = $("main p").toArray().filter(node =>
    $(node).text().trim().endsWith("ikke kan tilby videre svømmeaktivitet i Ålgård Svømmehall i 2026."));
  if (notices.length !== 1) throw new Error("Missing verified 2026 Ålgård renovation notice");
  return { closure: {
    from: "2026-04-13", to: algardClosureThrough, url: source.url,
    text: "Stengt for rehabilitering ut 2026. Offentlig bading er flyttet til Oltedal. Gjenåpningsdato er ikke fastsatt.",
  } };
}

import { bolgenPool } from "./bolgen-drobak-hours.mjs";

export const norwegianPools = [
  adoPool,
  vardoPool,
  grotteHolidayPool,
  kjennPool,
  moaPool,
  ...norwayAuditPools,
  bolgenPool,
  ...publicProgrammes,
  ...moreSchoolPools,
  flaaPool,
  aukraPool,
  nordnesPool,
  husebyPool,
  aquaramaPool,
  ...narvikPools,
  gaustadPool,
  ostfoldbadetPool,
  sarpsborgPool,
  knapstadPool,
  { id: "no-algard-svommehall", url: algardClosureUrl, parse: parseAlgardClosure, through: algardClosureThrough },
  ...porsgrunnPools,
  roykenbadetPool,
  ...baerumHolidayPools,
  { id: "no-tromsobadet", url: tromsobadetPoolUrl, extraUrl: tromsoHolidayUrl,
    parse: (html, source, id, christmas) => ({...parseTromsobadetPool(html, source, id), ...tromsoChristmasProgramme(html, christmas, source)}) },
  { id: "no-jessheimbadet", url: jessheimbadetPoolUrl, parse: parseJessheimbadetPool, browser: true },
  { id: "no-nes-svommehall", url: nesPoolUrl, parse: parseNesPool, matches: nesMatches, through: "2027-01-31" },
  { id: "no-orklandbadet", url: orklandbadetPoolUrl, parse: parseOrklandbadetPool, browser: true },
  { id: "no-ringeriksbadet", url: ringeriksbadetPoolUrl, parse: parseRingeriksbadetPool, browser: true },
  { id: "no-hoyangerbadet", url: hoyangerbadetPoolUrl, parse: parseHoyangerbadetPool, browser: true },
  { id: "no-moldebadet", url: moldebadetPoolUrl, parse: parseMoldebadetPool },
  bakkenteigenPublicAdapter(parseBakkenteigenPool),
  // This parser requires a new reviewed edition after 20 December. A
  // failed network read cannot change that: avoid repeated fetch/browser
  // work for the expired programme, while retaining the venue and source.
  { id: "no-langevag-rode-kors-basseng", url: langevagPoolUrl, parse: parseLangevagPool, browser: true, through: "2026-12-20" },
  { id: "no-leknes-svommehall", url: lofotenArenaPoolUrl, parse: parseLofotenArenaPool },
  { id: "no-osbadet", url: osbadetPoolUrl, parse: parseOsbadetPool },
  { id: "no-voldabadet", url: voldabadetPoolUrl, parse: parseVoldabadetPool },
  { id: "no-langhusbadet", url: langhusbadetPoolUrl, parse: parseLanghusbadetPool },
  { id: "no-sofiemyrhallen", url: sofiemyrPoolUrl, parse: parseSofiemyrPool },
  { id: "no-krakstad-svommehall", url: krakstadPoolUrl, parse: parseKrakstadPool },
  { id: "no-vennesla-svommehall", url: venneslaPoolUrl, parse: parseVenneslaPool },
  { id: "no-pirbadet", url: pirbadetPoolUrl, parse: parsePirbadetPool },
  { id: "no-lustrabadet", url: lustrabadetPoolUrl, parse: parseLustrabadetPool },
  { id: "no-oasen-svomme-og-miljosenter", url: oasenPoolUrl, parse: parseOasenPool },
  { id: "no-horten-svommehall", url: hortenPoolUrl, parse: parseHortenPool },
  { id: "no-frolandia-bad", url: frolandiaPoolUrl, parse: parseFrolandiaPool },
  { id: "no-hjeltefjorden-arena-svommehall", url: hjeltefjordenPoolUrl, parse: parseHjeltefjordenPool },
  { id: "no-straume-terapibad", url: straumePoolUrl, parse: parseStraumePool },
  { id: "no-agotnes", url: agotnesPoolUrl, parse: parseAgotnesPool },
  { id: "no-raholt-bad", url: raaholtPoolUrl, parse: parseRaaholtPool },
  { id: "no-hitrahallen-svommebasseng", url: hitrahallenPoolUrl, parse: parseHitrahallenPool },
  { id: "no-kippermoen-idrettssenter", url: kippermoenPoolUrl, parse: parseKippermoenPool },
  askerPublicPool("no-risenga-svommehall", parseRisengaPool),
  askerPublicPool("no-holmen-svommehall", parseHolmenPool),
  ...larvikPools,
  ...solaPools,
  ...sandnesPools,
];
