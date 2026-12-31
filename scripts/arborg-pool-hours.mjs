// Árborg — Sundhöll Selfoss + Sundlaug Stokkseyrar.
// Pool pages (captured 2026-12-08, search snippets from arborg.is):
//   Selfoss: https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss
//   Stokkseyri: https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/
//     (the Sundlaugar hub page carries the Stokkseyri section; the pool has
//     no dedicated page. The overview page
//     https://www.arborg.is/opnunartimar/sundlaug-stokkseyrar-1 carries a
//     CONFLICTING variant — see below — and is NOT read.)
//
// Selfoss regular hours (summary on the pool page):
//   "Opnunartími mán.- fim.: 06:30 - 22:00 föstudaga: 06:30 - 19:00
//    laug. - sun: 09:00 - 18:00"
//   -> Mon-Thu 06:30-22:00, Fri 06:30-19:00, Sat-Sun 09:00-18:00.
// Raw-HTML note (2026-12-09): on the live page the summary is THREE
// lines (one <p> with <br>s), not one glued line — the parser collects
// the consecutive pair-lines starting at the "mán.- fim." line.
// Entry rule (exact sentence on the Selfoss page, Árborg-wide —
// "sundlaugarnar", the pools, plural):
//   "Hætt er að selja inn í sundlaugarnar 15 mínútum fyrir auglýstan
//    lokunartíma."
//   -> swim timetable at published close + entry timetable at close-15.
//   The rule is asserted on the Selfoss page and applied to both pools;
//   the Stokkseyri parser does not require the sentence on its own page.
//
// Selfoss "Frídagar 2026" list (bullets "Name, D. month: value"):
//   Þorláksmessa, 23. desember: Opið til 18:00
//   Aðfangadagur, 24. desember: Opið til 11:30
//   Jóladagur, 25. desember: Lokað
//   Annar í jólum, 26. desember: Lokað
//   Gamlársdagur, 31. desember: Opið til 11:30
//   (Nýársdagur, 1. janúar: Lokað — that row is 1 Jan 2026, under a 2026
//   heading. It does NOT decide 2027-01-01.)
// "Opið til HH:MM" gives a closing time but NO start time. It cannot be
// converted to an interval without assuming the regular start, so 23/24/31
// Dec are emitted as { unconfirmed: true }. 25/26 Dec are closed.
// 2027-01-01 has no row -> unconfirmed.
//
// Stokkseyri winter (dated window on the pool page):
//   "Vetraropnun, frá 16. ágúst 2026 til 31. maí 2027
//    Mánudaga - fimmtudaga: 16:30 – 20:00 Laugardaga: 11:00 – 15:00"
//   -> Mon-Thu 16:30-20:00, Fri closed, Sat 11:00-15:00, Sun closed.
//   Summer (1 Jun-mid Aug): Mon-Fri 13:00-21:00, Sat-Sun 10:00-17:00.
//   Raw-HTML note (2026-12-09): the season label is its own line and
//   the summer block is ONE glued line ("Sumaropnun 1. júní til miðjan
//   ágústMánudaga – föstudaga: 13:00 – 21:00Laugar- og sunnudaga:
//   10:00 – 17:00Opening hours") — "til miðjan ágúst", not "til 15.
//   ágúst" as captured in round 2.
//   Christmas: NO "Frídagar 2026" list exists on the hub page (nor on
//   the overview page) — the Lokað values captured in round 2 cannot
//   be validated from the fetched pages, so all six Christmas dates
//   are emitted unconfirmed here. Do NOT re-add the round-2 Lokað rows
//   without a live source for them.
// CONFLICT (Stokkseyri): the overview page + the leisure-centre subsite
// (fristundamidstod.arborg.is) say Tue/Thu 16:30–19:30, Sat–Sun 11:00–15:00.
// The parser trusts the DATED per-pool page (16 Aug 2026–31 May 2027) and
// the mirrors that reproduce it (sundlaugar.is, leika.is). If the operator
// changes the pool page to the overview variant, the parser throws.
// CONFLICT (Selfoss): the overview page says Mon–Thu 06:30–21:00 vs the
// pool page's 22:00. Same handling: the pool page wins, the conflict is
// flagged here for Lenovo confirmation.
//
// A municipal 17 December 2026 bulletin supplies the complete named holiday
// intervals for both pools; the older per-pool summaries below remain the
// ordinary-hours evidence.
// Validation status: raw-HTML validated 2026-12-09 (curl fetch).
// The "Frídagar 2026" <ul> is nested inside the <h4> immediately
// after its heading (not a sibling <ul>), one holiday row
// ("Uppstigningardagur 14. maí: ...") has NO comma after the name,
// and the Stokkseyri summer block is one glued line — all matched
// below. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  elementLines, findHeadings, holidayName, interval, normalized,
  parseDayValuePairs, parseWeekdayLine, regularHours,
  requireSeasonLabel, sectionElements, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const arborgSelfossUrl = "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundholl-selfoss";
export const arborgStokkseyriUrl = "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/";

export const arborgPools = {
  "sundholl-selfoss": { url: arborgSelfossUrl },
  "sundlaug-stokkseyrar": { url: arborgStokkseyriUrl },
};

export const isArborgPool = slug => Object.hasOwn(arborgPools, slug);

export const ARBORG_ENTRY_RULE = "Hætt er að selja inn í sundlaugarnar 15 mínútum fyrir auglýstan lokunartíma.";
const ENTRY_OFFSET_MIN = 15;

// The Stokkseyri summer block as one glued line on the live hub page
// (see parseStokkseyri below).
const STOKKSEYRI_SUMMER_LINE = "Sumaropnun 1. júní til miðjan ágústMánudaga – föstudaga: 13:00 – 21:00Laugar- og sunnudaga: 10:00 – 17:00Opening hours";

// Parse one "Frídagar 2026" list (Selfoss page). The heading is found
// document-wide; the <ul> is nested inside the <h4> immediately after
// the heading — NOT a sibling <ul>. Returns a Map of ISO date ->
// { name, value } for December rows whose holiday name is in
// `christmas`. Every row must be a known holiday with a valid value
// (Lokað / "Opið HH:MM - HH:MM" / "Opið til HH:MM"). One row
// ("Uppstigningardagur 14. maí: ...") has NO comma after the name,
// so the comma is optional in the row pattern.
// NOTE: a "Nýársdagur, 1. janúar" row is 1 Jan 2026 (list year) — it is
// validated but decides NOTHING in-window; 2027-01-01 has no row.
function parseHolidayList($, christmas) {
  const headings = findHeadings($, /^Frídagar 2026/iu);
  if (headings.length !== 1) throw new Error("Missing Árborg Frídagar 2026 heading");
  const next = $(headings[0]).next();
  const list = next.is("ul") ? next : next.find("ul").first();
  if (!list.length) throw new Error("Árborg Frídagar 2026 list is not a bullet list");
  const items = list.children("li").toArray().map(li => normalized($(li).text()));
  if (items.length < 10) throw new Error("Árborg holiday list looks truncated");
  const decided = new Map();
  for (const line of items) {
    // Bullet rows look like "Þorláksmessa, 23. desember: Opið til 18:00"
    // (one row has no comma: "Uppstigningardagur 14. maí: ...").
    const match = /^(.+?),?\s*(\d{1,2})\. ([a-záðéíóúýþæö]+):\s*(.+)$/iu.exec(line);
    if (!match) throw new Error("Unexpected Árborg holiday line: " + line);
    const [, name, day, month, value] = match;
    holidayName(name);
    const cleanValue = normalized(value);
    if (!/^lokað$/iu.test(cleanValue) &&
        !/^opið \d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2}$/iu.test(cleanValue) &&
        !/^opið til \d{1,2}:\d{2}$/iu.test(cleanValue)) {
      throw new Error(`Unrecognised Árborg holiday value ${name}: ${value}`);
    }
    if (month.toLowerCase().startsWith("des") && christmas.has(name)) {
      decided.set(`2026-12-${String(day).padStart(2, "0")}`, { name, value: cleanValue });
    }
  }
  return decided;
}

// "Opið til HH:MM" (close only, no start) -> unconfirmed; "Lokað" -> [];
// "Opið HH:MM - HH:MM" -> that interval. Anything else throws.
function holidayException(day, value) {
  if (/^lokað$/iu.test(value)) return { from: day, to: day, kind: "swim", intervals: [] };
  if (/^opið til /iu.test(value)) return { from: day, to: day, kind: "swim", unconfirmed: true };
  const open = /^opið (.+)$/iu.exec(value);
  if (open) return { from: day, to: day, kind: "swim", intervals: [interval(open[1])] };
  throw new Error(`Unrecognised Árborg holiday value for ${day}: ${value}`);
}

function swimAndEntry(week, label, source) {
  const entryWeek = week.map(slots => slots.map(({ start, end }) => {
    if (end - ENTRY_OFFSET_MIN <= start) throw new Error("Invalid Árborg entry window");
    return { start, end: end - ENTRY_OFFSET_MIN };
  }));
  return [
    regularHours(label, "swim", week, EDITION_START, EDITION_END, source),
    // Entry timetable derived from the 15-minute rule (label is descriptive,
    // not page text — the page states the rule, not a timetable name).
    regularHours("Síðasta innganga", "entry", entryWeek, EDITION_START, EDITION_END, source),
  ];
}

function parseSelfoss(html, source) {
  const $ = load(html);
  const text = normalized($("main").text() || $("body").text());
  if (!text.includes(ARBORG_ENTRY_RULE)) throw new Error("Missing Árborg entry rule");
  // The summary is three consecutive pair-lines (one <p> with <br>s),
  // not one glued line — collect them starting at the "mán.- fim."
  // line until a line that is not a day-value pair (the English
  // "Opening hours" block follows).
  const mainElements = ($("main").length ? $("main").children().toArray() : $("body").children().toArray());
  const lines = elementLines($, mainElements);
  const summaryAt = lines.findIndex(line => /mán\.- fim\./iu.test(line));
  if (summaryAt < 0) throw new Error("Missing Árborg Selfoss summary line");
  const pairs = new Map();
  for (const line of lines.slice(summaryAt)) {
    let linePairs;
    try {
      linePairs = parseDayValuePairs(line, "Opnunartími");
    } catch {
      break;
    }
    for (const [index, slots] of linePairs) {
      if (pairs.has(index)) throw new Error("Duplicate Árborg Selfoss weekday");
      pairs.set(index, slots);
    }
  }
  if (pairs.size !== 7) throw new Error("Incomplete Árborg Selfoss summary hours");
  const week = [...pairs.entries()].sort((a, b) => a[0] - b[0]).map(([, slots]) => slots);
  const decided = parseHolidayList($, new Set(["Þorláksmessa", "Aðfangadagur", "Jóladagur", "Annar í jólum", "Gamlársdagur"]));
  const exceptions = [];
  for (const day of ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31"]) {
    const row = decided.get(day);
    if (!row) throw new Error("Missing Árborg Selfoss holiday decision for " + day);
    exceptions.push(holidayException(day, row.value));
  }
  // 2027-01-01: the list's Nýársdagur row is 1 Jan 2026 — no decision.
  exceptions.push({ from: "2027-01-01", to: "2027-01-01", kind: "swim", unconfirmed: true });
  const entryExceptions = exceptions.map(exception => exception.unconfirmed
    ? { ...exception, kind: "entry" }
    : { ...exception, kind: "entry", intervals: exception.intervals.map(({ start, end }) => ({ start, end: end - ENTRY_OFFSET_MIN })) });
  return { hours: swimAndEntry(week, "Opnunartími", source), exceptions: [...exceptions, ...entryExceptions] };
}

function parseStokkseyri(html, source) {
  const $ = load(html);
  const headings = findHeadings($, "Sundlaug Stokkseyrar");
  if (headings.length !== 1) throw new Error("Missing Árborg Stokkseyri heading");
  const lines = elementLines($, sectionElements($, headings[0]));
  const winterAt = lines.findIndex(line => /^Vetraropnun,/iu.test(line));
  if (winterAt < 0) throw new Error("Missing Árborg Stokkseyri winter heading");
  // The heading and the first weekday pairs may share one line
  // ("Vetraropnun, frá ... Mánudaga - fimmtudaga: 16:30 – 20:00 ...").
  const labelMatch = /^(Vetraropnun, frá 16\. ágúst 2026 til 31\. maí 2027)(.*)$/iu.exec(lines[winterAt]);
  if (!labelMatch) throw new Error("Unexpected Árborg Stokkseyri winter heading: " + lines[winterAt]);
  requireSeasonLabel(labelMatch[1], ["Vetraropnun, frá 16. ágúst 2026 til 31. maí 2027"]);
  const groups = [];
  const rest = normalized(labelMatch[2]);
  if (rest) {
    for (const [index, slots] of parseDayValuePairs(rest)) groups.push({ indexes: [index], slots });
  }
  for (const line of lines.slice(winterAt + 1)) {
    if (/^Sumaropnun/iu.test(line)) break;
    if (!line.trim()) continue;
    groups.push(parseWeekdayLine(line));
  }
  const week = [];
  // This page lists OPEN days only — Friday and Sunday are closed by
  // omission (no "Lokað" line for them). That is the operator's format,
  // not a truncation: the winter block must parse to exactly the known
  // open days (Mon-Thu + Sat) with the known slots, and the missing days
  // are filled as closed. Any change to the open days throws.
  const expected = new Map([
    [0, [{ start: 990, end: 1200 }]], [1, [{ start: 990, end: 1200 }]],
    [2, [{ start: 990, end: 1200 }]], [3, [{ start: 990, end: 1200 }]],
    [5, [{ start: 660, end: 900 }]],
  ]);
  const parsed = new Map();
  for (const { indexes, slots } of groups) {
    for (const index of indexes) {
      if (parsed.has(index)) throw new Error("Duplicate Árborg Stokkseyri weekday");
      parsed.set(index, slots);
    }
  }
  if (parsed.size !== expected.size) throw new Error("Unexpected Árborg Stokkseyri open days: " + [...parsed.keys()].join(","));
  for (const [index, slots] of expected) {
    if (JSON.stringify(parsed.get(index)) !== JSON.stringify(slots)) {
      throw new Error("Unexpected Árborg Stokkseyri hours for day " + index);
    }
  }
  for (let day = 0; day < 7; day++) week.push(parsed.get(day) ?? []);
  // Summer guard: the summer block is ONE glued line on the live page
  // ("Sumaropnun 1. júní til miðjan ágústMánudaga – föstudaga: 13:00 –
  // 21:00Laugar- og sunnudaga: 10:00 – 17:00Opening hours") — assert
  // it verbatim, then parse its two pairs (expanding the truncated
  // "Laugar-" label first). Summer is outside the edition window, so
  // its times are not published.
  const summerLine = lines.find(line => line.startsWith("Sumaropnun 1. júní til miðjan ágúst"));
  if (!summerLine) throw new Error("Missing Árborg Stokkseyri summer heading");
  if (normalized(summerLine) !== normalized(STOKKSEYRI_SUMMER_LINE)) {
    throw new Error("Unexpected Árborg Stokkseyri summer line: " + summerLine);
  }
  const summerText = normalized(summerLine)
    .replace(/^Sumaropnun 1\. júní til miðjan ágúst/u, "")
    .replace(/Opening hours$/u, "")
    .replace(/Laugar- og sunnudaga/iu, "Laugardaga og sunnudaga");
  const summerPairs = parseDayValuePairs(summerText);
  if (summerPairs.size !== 7) throw new Error("Incomplete Árborg Stokkseyri summer hours");
  // Christmas: no "Frídagar 2026" list exists on the hub page (nor on
  // the overview page) — all six dates are unconfirmed. See header.
  const exceptions = unconfirmedExceptions(CHRISTMAS_DATES);
  const entryExceptions = exceptions.map(exception => ({ ...exception, kind: "entry" }));
  return { hours: swimAndEntry(week, "Vetraropnun", source), exceptions: [...exceptions, ...entryExceptions] };
}

export const arborgHolidayUrl = "https://www.arborg.is/vekjum-athygli-a/opnunartimi-sundlauganna-yfir-jol-og-aramot";
const holidayTitle = "Opnunartími sundlauganna um jól og áramót";
const reviewedPools = {
  "sundholl-selfoss": {
    heading: "Sundhöll Selfoss", website: arborgSelfossUrl,
    pin: ["Sundhöll Selfoss", "", "8200", "Sundhöll Selfoss", "Tryggvagötu 15, 800 Selfossi", "mixed", false],
  },
  "sundlaug-stokkseyrar": {
    heading: "Sundlaung Stokkseyri",
    website: "https://www.arborg.is/ibuar/fristund-og-sundlaugar/sundlaugar/sundlaug-stokkseyrar",
    pin: ["Sundlaugin Stokkseyri", "", "8200", "Sundlaugin Stokkseyri", "Stjörnusteinum 1a, 825 Stokkseyri", "outdoor", false],
  },
};
const articleDates = [
  ["2026-12-23", /^23\.\s*des\.\s+miðvikudagur, Þorláksmessa/iu],
  ["2026-12-24", /^24\.\s*des\.\s+fimmtudagur, aðfangadagur/iu],
  ["2026-12-25", /^25\.\s*des\.\s+föstudagur, jóladagur/iu],
  ["2026-12-26", /^26\.\s*des\.\s+laugardagur, annar í jólum/iu],
  ["2026-12-31", /^31\.\s*des\.\s+fimmtudagur, gamlársdagur/iu],
  ["2027-01-01", /^1\.\s*jan 2027, föstudagur, nýársdagur/iu],
];

function parseHolidayArticle(html, slug, source) {
  const $ = load(html);
  const title = $("h1").filter((_, e) => normalized($(e).text()) === holidayTitle);
  const heading = $("p").filter((_, e) => normalized($(e).text()) === reviewedPools[slug].heading);
  if ($('link[rel="canonical"]').attr("href") !== arborgHolidayUrl ||
      title.length !== 1 || heading.length !== 1 || title.parent()[0] !== heading.parent()[0] ||
      !isVisibleIcelandEvidence($, title[0]) || !isVisibleIcelandEvidence($, heading[0])) {
    throw new Error("Wrong Árborg holiday article or pool");
  }
  const specialHours = { url: arborgHolidayUrl, checkedAt: source.checkedAt };
  let row = heading;
  return articleDates.flatMap(([day, prefix]) => {
    row = row.next("p");
    const text = normalized(row.text());
    if (row.length !== 1 || !isVisibleIcelandEvidence($, row[0]) || !prefix.test(text)) {
      throw new Error("Missing Árborg holiday decision: " + slug + " " + day);
    }
    const value = text.replace(prefix, "").trim().replace(/^-\s*/u, "").replace(/^kl\.\s*/iu, "");
    const intervals = /^lokað\s*\/\s*closed$/iu.test(value) ? [] : [interval(value)];
    const entries = intervals.map(({ start, end }) => {
      if (end - ENTRY_OFFSET_MIN <= start) throw new Error("Invalid Árborg holiday entry window");
      return { start, end: end - ENTRY_OFFSET_MIN };
    });
    return [
      { from: day, to: day, kind: "swim", intervals, source: specialHours },
      { from: day, to: day, kind: "entry", intervals: entries, source: specialHours },
    ];
  });
}

async function holidaySource({ fetchImpl, source }) {
  const today = checkEdition(source);
  if (today < "2026-12-17" || today > "2027-01-01") return undefined;
  return fetchNordicSource(arborgHolidayUrl, { fetchImpl });
}

export function parseArborgPool(html, source, slug, holiday) {
  const today = checkEdition(source);
  if (!isArborgPool(slug)) throw new Error("Unknown Árborg pool: " + slug);
  const regular = slug === "sundholl-selfoss" ? parseSelfoss(html, source) : parseStokkseyri(html, source);
  if (today >= "2026-12-17" && today <= "2027-01-01" && !holiday) throw new Error("Missing Árborg holiday article");
  if (holiday) return { ...regular, exceptions: parseHolidayArticle(holiday, slug, source),
    specialHours: { url: arborgHolidayUrl, checkedAt: source.checkedAt } };
  return { ...regular, ...(today > "2027-01-01" && { preserveExistingExceptions: true }) };
}

// One shared bulletin download covers both venues.
export function arborgVenuesForRefresh() {
  return Object.entries(arborgPools).map(([slug, { url }]) => ({
    slug, url, extraUrl: arborgHolidayUrl, extra: holidaySource,
    destination: (facility, section) => facility.sections.length === 1 &&
      matchesNordicReviewPin(facility, section, reviewedPools[slug].pin) && section.website === reviewedPools[slug].website,
    parse: (html, source, id, extra) => parseArborgPool(html, source, id, extra),
  }));
}
