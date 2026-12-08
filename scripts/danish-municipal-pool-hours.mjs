// DRAFT — Danish municipal pool-hour adapters (Sønderborg, Esbjerg, Hjørring, Viborg)
// Status 2026-12-08/09: NOT wired into scripts/prepare-nordic-catalogue.mjs and
// NOT verified against live HTML on the Lenovo publisher.
// The parsers below follow the strict, fail-closed contract of
// scripts/copenhagen-pool.mjs, scripts/odense-pool.mjs and
// scripts/nordic-public-hours.mjs (parseAarhusPool): exactly one timetable
// block, a complete 7-day week (except Sønderborg Monday, which the
// operator page omits and which is therefore treated as closed), dated
// exceptions only from an allow-list, and a dated edition window. Their
// HTML selectors are DRAFT placeholders derived from rendered text fetched
// 2026-12-08, not from raw HTML. Each parser must be run against live HTML
// via scripts/source-response.mjs / Playwright on Lenovo before merging the
// wiring change. A changed page must throw, never publish wrong hours.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before 2027-01-31.
// The Aarhus adapter expires 2027-01-03 — this file does not touch it and
// does not loosen its guards.
//
// Pool facts, contacts, amenities and spa are NOT returned here. Those go
// via the reviewed seed (applyReviewedSections in
// scripts/prepare-nordic-catalogue.mjs). Do not mix the two paths without a
// source-precedence rule.
//
// Known gaps in the draft data (see docs/denmark-research-2026-12-09.md):
// - Sønderborg: Monday is not listed on the operator page. The parser
//   treats a missing Monday line as closed and throws if a Monday line
//   with hours appears (that would contradict the reviewed fact).
// - Hjørring: the full weekday timetable was NOT captured in the research
//   (only morning swim + Thu 20-22 adult evening are recorded). The parser
//   verifies those captured facts and then REFUSES to publish until the
//   full 7-day timetable is captured on Lenovo — a partial week must never
//   be published as if it were complete.
// - No entry/last-admission rule is published for any of these four cities,
//   so the parsers return swim hours only (no "entry" window).
import { load } from "cheerio";

const editionStart = "2026-12-08";
const editionUntil = "2027-01-31";
const dkWeekdays = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

function assertEdition(source) {
  const today = dateIn(source, "Europe/Copenhagen");
  if (today < editionStart || today > editionUntil) throw new Error("Danish municipal timetable needs review for the next edition");
}

function interval(value) {
  const match = /^(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?$/u.exec(normalized(value));
  if (!match) throw new Error(`Unrecognised public swim interval: ${value}`);
  const [, sh, sm = "00", eh, em = "00"] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid public swim interval");
  return { start, end };
}

const regularHours = (label, kind, week, validFrom, validTo, source) => ({ label, kind, week, validFrom, validTo, source, notes: [] });
const closedDays = (from, to) => {
  const days = [];
  for (let d = new Date(from + "T00:00:00Z"); d <= new Date(to + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    days.push({ from: d.toISOString().slice(0, 10), to: d.toISOString().slice(0, 10), kind: "swim", intervals: [] });
  }
  return days;
};

// Parse Danish weekday lines ("Mandag 06.00-21.00", "Tirsdag 06.00-07.45 og 14.00-20.00",
// "Lørdag Lukket", "Mandag - torsdag 06-21"). Exactly one timetable block,
// no duplicates, no leftover text. Returns the week with `null` for any day
// not listed on the page — callers decide what a missing day means.
function parseDanishWeekPartial(html, source, { anchor, venueId, id }) {
  assertEdition(source);
  if (id !== venueId) throw new Error(`Not a ${anchor} pool`);
  const $ = load(html);
  $("br").replaceWith("\n");
  const page = normalized($("main").text());
  if (!page.toLowerCase().includes(anchor.toLowerCase())) throw new Error(`Missing ${anchor} timetable page`);
  const paragraphs = $("main p").toArray().map(node => $(node).text());
  const candidates = paragraphs.filter(text => dkWeekdays.some(day => text.toLowerCase().includes(day)));
  if (candidates.length !== 1) throw new Error("Danish municipal timetable changed: timetable block not found");
  const week = Array(7).fill(null);
  for (const raw of candidates[0].split("\n").map(normalized).filter(Boolean)) {
    const match = /^([\p{L}]+(?:\s*[-–]\s*[\p{L}]+)?)\s*[:\-–]?\s*(.+)$/u.exec(raw);
    if (!match) throw new Error(`Danish public timetable changed: ${raw}`);
    const [, daysPart, value] = match;
    const dayNames = [...daysPart.toLowerCase().matchAll(/[\p{L}]+/gu)].map(([word]) => word);
    const indexes = dayNames.map(word => dkWeekdays.indexOf(word));
    if (indexes.some(index => index < 0)) throw new Error(`Unknown Danish weekday: ${raw}`);
    const days = indexes.length === 2 && /[-–]/u.test(daysPart)
      ? dkWeekdays.slice(indexes[0], indexes[1] + 1).map(label => dkWeekdays.indexOf(label)) : indexes;
    const slots = /lukket/iu.test(value) ? [] : value.split(/\s+og\s+|\s*\+\s*/u).map(interval);
    if (!days.length || (!slots.length && !/lukket/iu.test(value))) throw new Error(`Unexpected Danish swim hours: ${raw}`);
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Danish weekday");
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
function parseDanishWeek(html, source, { anchor, venueId, id, closedIfMissing = [] }) {
  const week = parseDanishWeekPartial(html, source, { anchor, venueId, id });
  for (const index of closedIfMissing) {
    if (week[index] === null) {
      week[index] = [];
    } else if (week[index].length > 0) {
      throw new Error(`Danish timetable changed: ${dkWeekdays[index]} is closed in the reviewed timetable but the page now lists hours`);
    }
  }
  if (week.includes(null)) throw new Error("Danish timetable is incomplete");
  return { week, swim: regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source) };
}

export const sonderborgPoolUrl = id => id === "dk-humlehoej-svoemmehal" ? "https://sonderborg.dk/kultur/svoemmehal/" : undefined;
export const esbjergPoolUrl = id => id === "dk-svoemmestadion-danmark" ? "https://svdk.dk/aabningstider-svdk/" : undefined;
export const hjoerringPoolUrl = id => id === "dk-vandhuset-hjoerring" ? "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser" : undefined;
export const viborgPoolUrl = id => id === "dk-viborg-svoemmehal" ? "https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/" : undefined;

export function parseSonderborgPool(html, source, id) {
  // Monday is not listed on the operator page: a missing Monday line is
  // treated as closed, a Monday line with hours throws.
  const { swim } = parseDanishWeek(html, source, { anchor: "Humlehøj", venueId: "dk-humlehoej-svoemmehal", id, closedIfMissing: [0] });
  // Operator: closed 24 Dec–1 Jan, normal from 2 Jan 2027.
  return { hours: [swim], exceptions: closedDays("2026-12-24", "2027-01-01") };
}

export function parseEsbjergPool(html, source, id) {
  const { swim } = parseDanishWeek(html, source, { anchor: "Svømmestadion", venueId: "dk-svoemmestadion-danmark", id });
  // Operator: Sat/Sun/holidays 09-18 is the published holiday rule; no
  // dated Christmas closure is published, so no dated exceptions are invented.
  return { hours: [swim], exceptions: [] };
}

export function parseHjoerringPool(html, source, id) {
  // Only two facts were captured in the research (2026-12-08):
  // morning swim Mon-Thu 06-08, Fri 06-10, Sat 07-09, and Thu 20-22
  // adult evening (16+). The full weekday timetable was NOT captured.
  // Verify the captured facts, then refuse to publish: a partial week
  // must never be published as if it were complete. Capture the full
  // timetable on Lenovo and only then return hours from a complete week.
  const week = parseDanishWeekPartial(html, source, { anchor: "Vandhuset", venueId: "dk-vandhuset-hjoerring", id });
  const morning = [[360, 480], [360, 480], [360, 480], [360, 480], [360, 600], [420, 540], null];
  for (let index = 0; index < 7; index += 1) {
    if (morning[index] && (!week[index] || !week[index].some(slot => slot.start <= morning[index][0] && slot.end >= morning[index][1]))) {
      throw new Error("Hjørring morning swim does not match the reviewed timetable");
    }
  }
  if (!week[3] || !week[3].some(slot => slot.start <= 1200 && slot.end >= 1320)) throw new Error("Hjørring Thursday adult evening missing");
  if (week.includes(null)) throw new Error("Hjørring full timetable not yet captured — verify on Lenovo before wiring");
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

export function parseViborgPool(html, source, id) {
  const { swim } = parseDanishWeek(html, source, { anchor: "Viborg Svømmehal", venueId: "dk-viborg-svoemmehal", id });
  // Operator: closed 24, 25, 31 Dec + 1 Jan.
  const exceptions = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]
    .map(day => ({ from: day, to: day, kind: "swim", intervals: [] }));
  return { hours: [swim], exceptions };
}
