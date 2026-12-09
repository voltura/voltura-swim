// Norðurþing — Húsavík + Raufarhöfn.
// Sources:
//   https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur
//   https://www.nordurthing.is/is/moya/page/opnunartimar-stofnana
// Captured 2026-12-08 (search results; rendered text).
//
// Húsavík ("Opnunartími 2026", change from 1 Mar 2026, news 18 Feb 2026):
// Mon–Thu 07:15–20:15, Fri 07:15–17:45, weekends 10:00–16:15 —
// year-round 2026 pattern, no summer split on the official page.
// sundlaugar.is summer (10 Jun–10 Aug) weekends 10:00–17:00 is the
// stale 2025 pattern; leika.is / mapoficeland "17:15" is unsupported
// anywhere official — do not use. Facilities: 16.67 m pool, small
// warmer children's pool, 2 hot tubs (one massage), 1 big slide + 2
// smaller in summer, school swim, ~76,000 visits/year; prices adult
// 1,300 kr, child 6–17 520 kr, senior 780 kr; Laugarbrekka 2, desk
// 464 6190, sundlaug@nordurthing.is, manager Harpa Steingrímsdóttir
// 464 6196. Entry stops 30 min before close. Key-card access 06:00–
// 22:00 daily for members (not public hours). Closed only 3 days/year
// (1 May, Christmas Day, New Year's Day) per council minutes Feb 2026
// — so 26 Dec, 24 Dec, 31 Dec are open with unpublished special hours.
// Easter 2026 (sundlaugar PDF): Skírdagur–Easter Day 10–14, Easter Mon
// 10–16:15. Closed 4–12 Jun 2026 for maintenance. Ferdalag /
// northiceland carry ancient hours (06:45–21:00 summer / split winter)
// — stale since the Feb 2026 change. Christmas 2026 unpublished
// (latest dated notice 19 Dec 2025 — reference only).
// Raufarhöfn (institutions page): Mon/Wed/Fri 17:00–19:00,
// Sat 14:00–16:30, other days closed. Christmas 2026 unpublished.
//
// Validation status: validated against the live pages' raw HTML
// 2026-12-09. Húsavík's hours are one combined line under "Opnunartími
// 2026:" on its own page. Raufarhöfn's hours are one combined line on
// the institutions page ("Sundlaug Raufarhafnar ..."), which lists
// open days only — Tue/Thu/Sun are closed by omission (see below).
// Both are parsed with parseDayValuePairs. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, parseDayValuePairs, regularHours,
  unconfirmedExceptions, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const nordurthingHoursUrls = {
  husavik: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur",
  raufarhofn: "https://www.nordurthing.is/is/moya/page/opnunartimar-stofnana",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const nordurthingPools = {
  husavik: { url: nordurthingHoursUrls.husavik },
  raufarhofn: { url: nordurthingHoursUrls.raufarhofn },
};

export const isNordurthingPool = slug => Object.hasOwn(nordurthingPools, slug);

// Live pageLines lines, verbatim from the raw HTML 2026-12-09.
const WINTER_LINES = {
  husavik: "Opnunartími 2026: Mán – Fim: 07:15-20:15 Föstudagur: 07:15 – 17:45 Lau-Sun: 10:00 – 16:15",
  raufarhofn: "Sundlaug Raufarhafnar Mánudaga, miðvikudaga og föstudaga: 17:00-19:00 Laugardaga: 14:00-16:30",
};
const WINTER_PREFIXES = {
  husavik: "Opnunartími 2026: ",
  raufarhofn: "Sundlaug Raufarhafnar ",
};
// Days the Raufarhöfn line leaves unlisted: the institutions page
// lists open days only, so an unlisted day is closed. Only filled in
// when absent — if the operator ever opens one, its hours parse.
const RAUFARHOFN_CLOSED = [1, 3, 6];

export function parseNordurthingPool(html, source, slug) {
  checkEdition(source);
  if (!isNordurthingPool(slug)) throw new Error("Unknown Norðurþing pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(WINTER_LINES[slug])) {
    throw new Error("Missing captured Norðurþing winter line: " + WINTER_LINES[slug]);
  }
  const pairs = parseDayValuePairs(WINTER_LINES[slug].slice(WINTER_PREFIXES[slug].length));
  if (slug === "raufarhofn") {
    for (const index of RAUFARHOFN_CLOSED) if (!pairs.has(index)) pairs.set(index, []);
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromPairs(pairs), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function nordurthingVenuesForRefresh() {
  return Object.entries(nordurthingPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseNordurthingPool(html, source, id),
  }));
}
