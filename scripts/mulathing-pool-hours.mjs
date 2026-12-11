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
// Christmas/New Year: UNPUBLISHED on this page for all three pools — all
// six dates are emitted as { unconfirmed: true }.
//
// Validation status: selectors from rendered text captured 2026-12-08.
// Heading levels are NOT verified — the parser anchors on heading TEXT at
// any level. Live validation on Lenovo is still outstanding.
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  elementLines, findHeadings, parseWeekdayLine, regularHours,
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

export function parseMulathingPool(html, source, slug) {
  checkEdition(source);
  const pool = mulathingPools[slug];
  if (!pool) throw new Error("Unknown Múlaþing pool: " + slug);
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
      exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
    };
  }

  const winter = readSeason(lines, /^Vetraropnun,/iu);
  requireSeasonLabel(winter.label, WINTER_LABELS);
  assertSeason(lines, /^Sumaropnun,/iu);
  return {
    hours: [regularHours("Opnunartími", "swim", winter.week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves all three pools.
export function mulathingVenuesForRefresh() {
  return Object.entries(mulathingPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseMulathingPool(html, source, id),
  }));
}
