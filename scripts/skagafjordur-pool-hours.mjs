// Skagafjörður — 4 pools on ONE official hours page.
// Source: https://skagafjordur.is/moya/page/opnunartimar
// Captured live 2026-12-08 (fresh crawl). The page is a shared municipal
// hours page: pool sections are headed (##### in the crawl) with season
// sub-headings (######):
//   "Sumaropnun 1. júní - 23. ágúst"
//   "Vetraropnun 24. ágúst - 30. maí"
// and bullet lines "- Mánudaga-fimmtudaga kl. 06:50–20:30".
// The same page also lists waste stations, the library and museums — the
// parser scopes to the "Sundlaugar" section and to one pool at a time, and
// never reads those (their lines use integer hours like "Kl. 10 - 18",
// which interval() would reject anyway — fail-closed by construction).
//
// Winter rows (edition window 2026-12-08 -> 2027-01-31):
//   Sauðárkrókur (winter 24 Aug-30 May): Mon-Thu 06:50-20:30,
//     Fri 06:50-20:00, Sat-Sun 10:00-16:00.
//     Summer: Mon-Fri 06:50-21:00, Sat-Sun 10:00-18:00.
//   Hofsós (winter 28 Sep-30 May): Mon-Fri 07:00-13:00 og 17:00-20:00,
//     Sat-Sun 11:00-16:00. Summer: Mon-Fri 07:00-20:00, Sat-Sun 10:00-20:00.
//     (Winter start 28 Sep is the page's own date — it resolves the
//     21 Sep vs 28 Sep conflict in favour of 28 Sep.)
//   Varmahlíð (winter 24 Aug-30 May): Mon-Fri 08:00-21:00, Sat-Sun 10:00-16:00.
//     Summer: Mon-Fri 12:00-21:00, Sat-Sun 10:00-18:00.
//   Sólgarðar (winter 24 Aug-31 May): Mon LOKAÐ, Tue 17:00-19:00,
//     Wed LOKAÐ, Thu LOKAÐ, Fri 19:30-22:00, Sat 13:00-17:00, Sun LOKAÐ.
//     Summer: Mon LOKAÐ, Tue-Fri 15:00-21:00, Sat-Sun 12:00-17:00.
//
// Summer blocks are asserted present with parseable lines only (guard) —
// summer is outside the edition window and may legitimately change
// mid-winter; only winter times are published.
//
// Christmas/New Year: UNPUBLISHED on this page for all four pools — all
// six dates are emitted as { unconfirmed: true }.
//
// Validation status: selectors from rendered text captured 2026-12-08.
// Heading levels are NOT verified — the parser anchors on heading TEXT at
// any level. Validate against raw HTML on the Lenovo before wiring.
// Not wired into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  elementLines, findHeadings, parseWeekdayLine, regularHours,
  requireSeasonLabel, sectionElements, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const skagafjordurHoursUrl = "https://skagafjordur.is/moya/page/opnunartimar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const skagafjordurPools = {
  saudarkrokur: { url: skagafjordurHoursUrl, heading: "Sundlaug Sauðárkróks" },
  hofsos: { url: skagafjordurHoursUrl, heading: "Sundlaugin á Hofsósi" },
  varmahlid: { url: skagafjordurHoursUrl, heading: "Sundlaugin í Varmahlíð" },
  solgardar: { url: skagafjordurHoursUrl, heading: "Sundlaugin Sólgörðum í Fljótum" },
};

export const isSkagafjordurPool = slug => Object.hasOwn(skagafjordurPools, slug);

const WINTER_LABELS = [
  "Vetraropnun 24. ágúst - 30. maí",
  "Vetraropnun 28. september - 30.maí",
  "Vetraropnun 24. ágúst - 31.maí",
];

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
  if (!groups.length) throw new Error("Empty Skagafjörður season: " + label);
  return { label, week: buildWeek(groups) };
}

export function parseSkagafjordurPool(html, source, slug) {
  checkEdition(source);
  const pool = skagafjordurPools[slug];
  if (!pool) throw new Error("Unknown Skagafjörður pool: " + slug);
  const $ = load(html);
  // The pools live under the "Sundlaugar" section; the page continues with
  // waste stations, library and museums after the last pool. Anchor on the
  // pool heading inside that section only.
  const sundlaugar = findHeadings($, "Sundlaugar");
  if (sundlaugar.length !== 1) throw new Error("Missing Skagafjörður Sundlaugar section");
  const poolHeadings = findHeadings($, pool.heading);
  if (poolHeadings.length !== 1) throw new Error("Missing Skagafjörður pool heading: " + pool.heading);
  const lines = elementLines($, sectionElements($, poolHeadings[0]));
  const winter = readSeason(lines, /^Vetraropnun/iu);
  requireSeasonLabel(winter.label, WINTER_LABELS);
  // Summer guard only (see header).
  readSeason(lines, /^Sumaropnun/iu);
  return {
    hours: [regularHours("Vetraropnun", "swim", winter.week, EDITION_START, EDITION_END, source)],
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
