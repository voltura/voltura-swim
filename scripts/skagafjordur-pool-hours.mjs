// Skagafjörður — 4 pools on ONE official hours page.
// Source: https://skagafjordur.is/moya/page/opnunartimar
// Captured live 2026-12-08 (fresh crawl). The page is a shared municipal
// hours page: the pools sit in an accordion <section> whose label is a
// <p>Sundlaugar</p> (NOT a heading — there is no "Sundlaugar" heading
// element). Pool headings are h5 for Sauðárkrókur, Varmahlíð and
// Sólgarðar, but Hofsós is a <p><strong> — so the parser anchors on
// whole-page LINES (pageLines), not on heading elements. Season
// sub-headings are h6:
//   "Sumaropnun 1. júní - 23. ágúst"
//   "Vetraropnun 24. ágúst - 30. maí"
// and the hour lines are one per day ("Mánudaga-fimmtudaga kl.
// 06:50–20:30", "Laugardaga kl. 10:00 – 16:00" — weekend days are
// separate lines, not combined; dashes are mixed spaced/unspaced).
// The same page also lists waste stations, the library and museums — the
// parser scopes to the lines between a pool heading and the next pool
// heading / "Sorpmóttökustöðvar", and never reads those (their lines
// use integer hours like "Kl. 10 - 18", which interval() would reject
// anyway — fail-closed by construction).
//
// Published winter rows:
//   Sauðárkrókur (winter 24 Aug-30 May): Mon-Thu 06:50-20:30,
//     Fri 06:50-20:00, Sat-Sun 10:00-16:00.
//     Summer: Mon-Fri 06:50-21:00, Sat-Sun 10:00-18:00.
//   Hofsós (winter 28 Sep-30 May): Mon-Fri 07:00-13:00 og 17:00-20:00,
//     Sat-Sun 11:00-16:00. Summer: Mon-Fri 07:00-20:00, Sat-Sun 10:00-20:00.
//     (Winter start 28 Sep is the page's own date — it resolves the
//     21 Sep vs 28 Sep conflict in favour of 28 Sep. Its summer label
//     is "1. júní - 23. ágúst" like the others — the earlier
//     "27. september" was a rendered-text misread.)
//   Varmahlíð (winter 24 Aug-30 May): Mon-Fri 08:00-21:00, Sat-Sun 10:00-16:00.
//     Summer: Mon-Fri 12:00-21:00, Sat-Sun 10:00-18:00.
//   Sólgarðar (winter 24 Aug-31 May): Mon LOKAÐ, Tue 17:00-19:00,
//     Wed LOKAÐ, Thu LOKAÐ, Fri 19:30-22:00, Sat 13:00-17:00, Sun LOKAÐ.
//     Summer: Mon LOKAÐ, Tue-Fri 15:00-21:00, Sat-Sun 12:00-17:00.
//
// The three directly run municipal pools publish dated seasons on this
// page. Sólgarðar's separate operator contract is handled by its own adapter.
//
// Christmas/New Year: UNPUBLISHED on this page for all four pools — all
// six dates are emitted as { unconfirmed: true }.
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch; the
// accordion/<p><strong> shape and the per-day weekend lines were found
// then — the h5/h6 + <ul> assumption from rendered text was wrong).
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, dateIn, EDITION_END, EDITION_START, ICELAND_TZ,
  normalized, pageLines, parseWeekdayLine, regularHours,
  requireSeasonLabel, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const skagafjordurHoursUrl = "https://www.skagafjordur.is/moya/page/opnunartimar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const skagafjordurPools = {
  saudarkrokur: { url: skagafjordurHoursUrl, heading: "Sundlaug Sauðárkróks", winterLabel: "Vetraropnun 24. ágúst - 30. maí", facilityOnly: true },
  hofsos: { url: skagafjordurHoursUrl, heading: "Sundlaugin á Hofsósi", winterLabel: "Vetraropnun 28. september - 30.maí" },
  varmahlid: { url: skagafjordurHoursUrl, heading: "Sundlaugin í Varmahlíð", winterLabel: "Vetraropnun 24. ágúst - 30. maí" },
  solgardar: { url: skagafjordurHoursUrl, heading: "Sundlaugin Sólgörðum í Fljótum", winterLabel: "Vetraropnun 24. ágúst - 31.maí" },
};

export const isSkagafjordurPool = slug => Object.hasOwn(skagafjordurPools, slug);

const POOL_HEADINGS = Object.values(skagafjordurPools).map(pool => pool.heading);
const SECTION_END = "Sorpmóttökustöðvar";

const winterEnd = "2027-05-30";
const summerStart = "2027-06-01";
const summerEnd = "2027-08-23";

function readSeason(lines, seasonHeading) {
  const start = lines.findIndex(line => seasonHeading.test(line));
  if (start < 0) throw new Error("Missing Skagafjörður season: " + seasonHeading);
  const label = lines[start];
  const groups = [];
  for (const line of lines.slice(start + 1)) {
    if (/^(Vetraropnun|Sumaropnun)/iu.test(line)) break;
    if (!line.trim()) continue;
    groups.push(parseWeekdayLine(line));
  }
  return { label, week: buildWeek(groups) };
}

// Lines of one pool's block: from its heading line (exact match — the
// nav also links "Sundlaugar", so a substring match would anchor wrong)
// until the next pool heading or the waste-station section.
function poolLines(lines, heading) {
  const start = lines.findIndex(line => normalized(line) === normalized(heading));
  if (start < 0) throw new Error("Missing Skagafjörður pool heading: " + heading);
  const later = POOL_HEADINGS.slice(POOL_HEADINGS.indexOf(heading) + 1);
  const end = lines.findIndex((line, index) => index > start &&
    (normalized(line) === normalized(SECTION_END) ||
     later.some(next => normalized(line) === normalized(next))));
  if (end < 0) throw new Error("Missing Skagafjörður section end after: " + heading);
  return lines.slice(start + 1, end);
}

export function parseSkagafjordurPool(html, source, slug) {
  const pool = skagafjordurPools[slug];
  if (!pool) throw new Error("Unknown Skagafjörður pool: " + slug);
  const today = slug === "solgardar" ? checkEdition(source) : dateIn(source, ICELAND_TZ);
  if (today < EDITION_START || today > summerEnd) {
    throw new Error("Skagafjörður timetable needs review for the next season");
  }
  const $ = load(html);
  const lines = poolLines(pageLines($), pool.heading);
  const winter = readSeason(lines, /^Vetraropnun/iu);
  requireSeasonLabel(winter.label, [pool.winterLabel]);
  const summer = readSeason(lines, /^Sumaropnun/iu);
  requireSeasonLabel(summer.label, ["Sumaropnun 1. júní - 23. ágúst"]);
  const hours = [regularHours("Vetraropnun", "swim", winter.week, EDITION_START, slug === "solgardar" ? EDITION_END : winterEnd, source)];
  if (slug !== "solgardar") hours.push(regularHours("Sumaropnun", "swim", summer.week, summerStart, summerEnd, source));
  // The municipality publishes facility hours while the new pool can be closed separately during works.
  if (pool.facilityOnly) for (const group of hours) group.facilityOnly = true;
  // The municipal timetable is for the hall, not independently timed last
  // entry or a guaranteed basin. Keep the public schedule without making a
  // timed Planner arrival promise. Sólgarðar has its own contract adapter.
  if (slug !== "solgardar") for (const timetable of [...hours]) {
    hours.push(regularHours("Aðgangur óstaðfestur", "entry", Array(7).fill(null), timetable.validFrom,timetable.validTo,source));
  }
  return {
    hours,
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves all four pools.
export function skagafjordurVenuesForRefresh() {
  return Object.entries(skagafjordurPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseSkagafjordurPool(html, source, id),
  }));
}
