// Múlaþing — 3 pools on ONE official page.
// Source: https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod
// Captured live 2026-12-08 (fresh crawl; page last updated 08 Sep 2026).
// Sections are headed "Opnunartími" (or "Opnunartími Sundlaug" /
// "Opnunartími Héraðsþrek") under a pool heading, with bullet lines:
//   "Vetraropnun, 1. september til 31. maí"
//   "- Virka daga: kl. 6:30 - 20:30"
//   "- Helgar: kl. 9:00 - 17:00"
//   "- Lokað á sunnudögum"
// Winter rows (edition window 2026-12-08 -> 2027-01-31):
//   Djúpivogur (winter 1 Sep-15 Jun): Virka daga 7:00-20:15,
//     Laugardaga 11:00-15:00, Sunnudaga Lokað.
//     Summer: Virka daga 7:00-20:15, Laugardaga/Sunnudaga 10:00-18:00.
//   Egilsstaðir pool (winter 1 Sep-31 May): Virka daga 6:30-20:30,
//     Helgar 9:00-17:00. Summer: Virka daga 6:30-21:30, Helgar 9:00-17:00.
//   Sundhöll Seyðisfjarðar (winter 1 Sep-31 May):
//     Mánudaga, miðvikudaga og föstudaga 7:00-11:00 og 16:00-20:00,
//     Þriðjudaga og fimmtudaga 7:00-11:00, Laugardaga 11:00-14:00,
//     Sunnudaga Lokað. Summer: Virka daga 7:00-11:00 og 16:00-20:00,
//     Laugardaga 11:00-14:00, Sunnudaga Lokað.
//
// Egilsstaðir gym (Héraðsþrek) hours are on the same page under
// "Opnunartími Héraðsþrek" (winter Mon-Thu 6:30-22:00, Fri 6:30-20:30,
// Sat-Sun 9:00-17:00). They are ASSERTED exactly (a changed gym block
// throws) but NOT emitted: gym hours are not swim hours and there is no
// "gym" kind in the swim timetable schema. If the schema gains one, emit
// them from this module.
//
// The Seyðisfjörður SPORTS CENTRE section ("Íþróttamiðstöðin
// Seyðisfirði", Austurvegur 4) is a SEPARATE facility, not a catalogue
// pool venue — the parser never reads it; it appears in the tests only as
// a distractor. Same for the Fjarðarborg gym section.
//
// The 22 December 2026 municipal bulletin supplies the Christmas/New Year
// exceptions, scoped to each pool rather than the separate gym or library.
//
// Validation status: selectors from rendered text captured 2026-12-08.
// Heading levels are NOT verified — the parser anchors on heading TEXT at
// any level. Live validation on Lenovo is still outstanding.
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  elementLines, findHeadings, normalized, parseWeekdayLine, regularHours, splitIntervals,
  requireSeasonLabel, sectionElements, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const mulathingHoursUrl = "https://www.mulathing.is/is/thjonusta/ithrottir-og-fristundir/ithrottamidstod";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const mulathingPools = {
  djupivogur: { url: mulathingHoursUrl, heading: "Íþróttamiðstöðin og sundlaugin á Djúpavogi" },
  egilsstadir: { url: mulathingHoursUrl, heading: "Íþróttamiðstöðin, sundlaugin og Héraðsþrek á Egilsstöðum" },
  "seydisfjordur-sundholl": { url: mulathingHoursUrl, heading: "Sundhöll Seyðisfjarðar" },
};

export const isMulathingPool = slug => Object.hasOwn(mulathingPools, slug);

const WINTER_LABELS = [
  "Vetraropnun, 1. september til 15. júní",
  "Vetraropnun, 1. september til 31. maí",
];
// Read one "Opnunartími*" section: a season heading line followed by
// weekday lines. Returns { season, groups }. `seasonHeading` is a RegExp
// matching the season line (e.g. /^Vetraropnun,/). Lines after the next
// season heading are not read. Every weekday line must parse; the resulting
// week must be complete (7 days, no duplicates, no gaps).
function readSeason(lines, seasonHeading) {
  const start = lines.findIndex(line => seasonHeading.test(line));
  if (start < 0) throw new Error("Missing Múlaþing season: " + seasonHeading);
  const label = lines[start];
  const groups = [];
  for (const line of lines.slice(start + 1)) {
    if (/^(Vetraropnun|Sumaropnun)/iu.test(line)) break;
    if (!line.trim()) continue;
    groups.push(parseWeekdayLine(line));
  }
  if (!groups.length) throw new Error("Empty Múlaþing season: " + label);
  return { label, week: buildWeek(groups) };
}

// Same as readSeason, but the season is a guard only: assert it exists and
// its lines parse, without publishing its times (summer is outside the
// edition window and may legitimately change mid-winter).
function assertSeason(lines, seasonHeading) {
  readSeason(lines, seasonHeading);
}

function sectionLines($, headingPattern) {
  const headings = findHeadings($, headingPattern);
  if (headings.length !== 1) throw new Error("Missing Múlaþing heading: " + headingPattern);
  return elementLines($, sectionElements($, headings[0]));
}

export const mulathingHolidayUrl = "https://www.mulathing.is/is/frettir/opnunartimi-og-thjonusta-yfir-hatidirnar";
const holidayTitle = "Opnunartími og þjónusta yfir hátíðirnar";
const holidayRules = {
  egilsstadir: {
    heading: "Sundlaugin á Egilsstöðum",
    pin: ["Sundlaug Egilsstaða","","7400","Sundlaug Egilsstaða","Tjarnarbraut 26, 700 Egilsstöðum","outdoor",false],
    rows: [
      ["23. desember", "2026-12-23", "2026-12-23"],
      ["Frá 24. desember til og með 26. desember", "2026-12-24", "2026-12-26"],
      ["Frá 27. desember til og með 30. desember", "2026-12-27", "2026-12-30"],
      ["31. desember", "2026-12-31", "2026-12-31"],
      ["1. janúar 2027", "2027-01-01", "2027-01-01"],
    ],
  },
  "seydisfjordur-sundholl": {
    heading: "Sundlaugin á Seyðisfirði",
    pin: ["Sundhöll Seyðisfjarðar","","7400","Sundhöll Seyðisfjarðar","Suðurgötu 5, 710 Seyðisfjörður","mixed",false],
    rows: [
      ["23. desember", "2026-12-23", "2026-12-23"],
      ["Frá 24. desember til og með 27. desember", "2026-12-24", "2026-12-27"],
      ["Frá 28. desember til og með 30. desember", "2026-12-28", "2026-12-30"],
      ["Frá 31. desember til og með 1. janúar 2027", "2026-12-31", "2027-01-01"],
    ],
  },
  djupivogur: {
    heading: "Íþróttamiðstöðin á Djúpavogi",
    pin: ["Sundlaugin Djúpavogi","","7400","Sundlaugin Djúpavogi","Vörðu 4, 765 Djúpivogur","indoor",false],
    rows: [
      ["Frá 28. desember til og með 30 desember", "2026-12-28", "2026-12-30"],
      ["Frá 31. desember til og með 1. janúar 2027", "2026-12-31", "2027-01-01"],
    ],
  },
};

function parseHoliday(html, source, slug) {
  const $ = load(html);
  const title = $("title"), canonical = $("link[rel=canonical]"), entry = $("main .entryContent");
  const headings = entry.children("h3").filter((_, node) => normalized($(node).text()) === "Íþróttamannvirki");
  const h1 = $("main h1"), date = $("main .news-info > span.date");
  if (title.length !== 1 || normalized(title.text()) !== holidayTitle + " | Múlaþing" ||
    canonical.length !== 1 || ![mulathingHolidayUrl,new URL(mulathingHolidayUrl).pathname].includes(canonical.attr("href")) ||
    entry.length !== 1 || h1.length !== 1 || normalized(h1.text()) !== holidayTitle || !isVisibleIcelandEvidence($,h1[0]) ||
    headings.length !== 1 || !isVisibleIcelandEvidence($, headings[0]) ||
    date.length !== 1 || normalized(date.text()) !== "22.12.2026" || !isVisibleIcelandEvidence($,date[0])) throw Error("Wrong Múlaþing holiday article");

  const sport = headings.nextUntil("h3");
  const rule = holidayRules[slug];
  const owner = sport.filter("p").filter((_, node) => normalized($(node).text()) === rule.heading);
  if (owner.length !== 1 || !isVisibleIcelandEvidence($, owner[0])) throw Error("Missing Múlaþing holiday pool heading");
  const lists = owner.nextUntil("p,h3");
  if (!lists.length || lists.toArray().some(node => node.name !== "ul" || !isVisibleIcelandEvidence($, node))) {
    throw Error("Changed Múlaþing holiday list");
  }
  const lines = lists.children("li").toArray();
  if (lines.length !== rule.rows.length || lines.some(node => !isVisibleIcelandEvidence($, node) ||
      $(node).find("*").toArray().some(child => !isVisibleIcelandEvidence($, child)))) {
    throw Error("Changed Múlaþing holiday rows");
  }
  const specialHours = { url: mulathingHolidayUrl, checkedAt: source.checkedAt };
  const exceptions = [];
  const covered = new Set();
  for (const [i,[dateLabel, from, to]] of rule.rows.entries()) {
    const row = normalized($(lines[i]).text()), prefix = dateLabel + " - ";
    if (!row.startsWith(prefix)) throw Error("Changed Múlaþing holiday date");
    const value = row.slice(prefix.length);
    const intervals = value === "Hefðbundinn opnunartími" ? undefined :
      value === "Lokað" ? [] : value.startsWith("Opið ") ? splitIntervals(value.slice(5)) : null;
    if (intervals === null) throw Error("Unrecognised Múlaþing holiday hours");
    for (let date = Date.parse(from); date <= Date.parse(to); date += 86400000) {
      const day = new Date(date).toISOString().slice(0,10);
      covered.add(day);
      if (intervals) exceptions.push({ from:day,to:day,kind:"swim",intervals,source:specialHours });
    }
  }
  // The latest Djúpivogur block does not specify the earlier Christmas
  // dates. Do not copy any of the adjacent gym/library lists onto its pool.
  exceptions.push(...unconfirmedExceptions(CHRISTMAS_DATES.filter(day => !covered.has(day))));
  return { exceptions: exceptions.sort((a,b)=>a.from.localeCompare(b.from)), specialHours };
}

async function holidaySource({ fetchImpl, source }) {
  const today = checkEdition(source);
  if (today < "2026-12-22" || today > "2027-01-01") return undefined;
  return fetchNordicSource(mulathingHolidayUrl, { fetchImpl });
}

export function parseMulathingPool(html, source, slug, holiday) {
  const today = checkEdition(source);
  const pool = mulathingPools[slug];
  if (!pool) throw new Error("Unknown Múlaþing pool: " + slug);
  if (today >= "2026-12-22" && today <= "2027-01-01" && !holiday) throw Error("Missing published Múlaþing holiday article");
  const holidayOutput = holiday ? parseHoliday(holiday, source, slug) : {
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
    ...(today > "2027-01-01" ? { preserveExistingExceptions:true } : {}),
  };
  const $ = load(html);
  const lines = sectionLines($, pool.heading);

  if (slug === "egilsstadir") {
    // Pool hours live under "Opnunartími Sundlaug"; the gym block follows
    // under "Opnunartími Héraðsþrek" and is asserted, not emitted.
    const poolLines = sectionLines($, "Opnunartími Sundlaug");
    const winter = readSeason(poolLines, /^Vetraropnun,/iu);
    requireSeasonLabel(winter.label, WINTER_LABELS);
    assertSeason(poolLines, /^Sumaropnun,/iu);
    const gymLines = sectionLines($, "Opnunartími Héraðsþrek");
    const gymWinter = readSeason(gymLines, /^Vetraropnun,/iu);
    requireSeasonLabel(gymWinter.label, WINTER_LABELS);
    assertSeason(gymLines, /^Sumaropnun,/iu);
    // Gym hours are asserted exactly but NOT emitted (see header). Winter:
    // Mon-Thu 6:30-22:00, Fri 6:30-20:30, Sat-Sun 9:00-17:00.
    const wantedGym = JSON.stringify([
      [{ start: 390, end: 1320 }], [{ start: 390, end: 1320 }], [{ start: 390, end: 1320 }],
      [{ start: 390, end: 1320 }], [{ start: 390, end: 1230 }],
      [{ start: 540, end: 1020 }], [{ start: 540, end: 1020 }],
    ]);
    if (JSON.stringify(gymWinter.week) !== wantedGym) {
      throw new Error("Múlaþing gym hours changed: " + JSON.stringify(gymWinter.week));
    }
    return {
      hours: [regularHours("Opnunartími Sundlaug", "swim", winter.week, EDITION_START, EDITION_END, source)],
      ...holidayOutput,
    };
  }

  const winter = readSeason(lines, /^Vetraropnun,/iu);
  requireSeasonLabel(winter.label, WINTER_LABELS);
  assertSeason(lines, /^Sumaropnun,/iu);
  return {
    hours: [regularHours("Opnunartími", "swim", winter.week, EDITION_START, EDITION_END, source)],
    ...holidayOutput,
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves all three pools.
export function mulathingVenuesForRefresh() {
  return Object.entries(mulathingPools).map(([slug, { url }]) => ({
    slug, url, extraUrl:mulathingHolidayUrl, extra:holidaySource,
    destination:(facility,section)=>facility.sections.length===1 &&
      matchesNordicReviewPin(facility,section,holidayRules[slug].pin) &&
      (section.website===mulathingHoursUrl || slug==="seydisfjordur-sundholl" && section.website===mulathingHoursUrl+"/crc32"),
    parse: (html, source, id, extra) => parseMulathingPool(html, source, id, extra),
  }));
}
