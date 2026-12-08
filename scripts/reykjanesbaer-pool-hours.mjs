// Reykjanesbær — Vatnaveröld + Stapalaug.
// Sources:
//   https://reykjanesbaer.is/mannlif/sundlaugar/vatnaverold
//   https://reykjanesbaer.is/mannlif/sundlaugar/opnunartimar
//   https://eldri.reykjanesbaer.is/is/mannlif/utivist/sundlaugar (standing holiday rules)
// Captured 2026-12-08 (search results; rendered text).
//
// Vatnaveröld: weekdays 06:30–21:30, weekends 09:00–18:00; guests
// 10 min after close to leave. Address Sunnubraut 230 (official) vs
// Sunnubraut 31 (sundlaugar.is / Hours.is / Ferdalag) — unresolved.
// Christmas — standing holiday rules on the old municipal site (same
// text as the sundlaugar.is mirror): closed Nýársdagur, Good Fri,
// Easter Sun, 1 May, Whit Sun, 17 Jun, Jóladagur; 24 & 31 Dec close
// 11:30; open 09:00–17:00 on Skírdagur, Easter Sat, Easter Mon, First
// Day of Summer, Ascension, Whit Mon, Verslunarmannahelgi, Annar í
// jólum (26 Dec). So 2026: 23 Dec normal weekday (no exception),
// 24 Dec 06:30–11:30, 25 Dec closed, 26 Dec 09:00–17:00,
// 31 Dec 06:30–11:30, 1 Jan closed. Applied to Vatnaveröld only —
// Stapalaug / Njarðvíkur Christmas unknown.
// Stapalaug: weekdays 15:00–21:30, weekends 09:00–18:00. Christmas
// unpublished (unconfirmed).
// Sundlaug Njarðvíkur is NOT in this module: the official page lists
// mornings Mon–Fri 06:30–08:00 and evenings Tue 17:15–20:30,
// Wed 16:00–20:30, Fri 16:00–20:00, but weekend hours are NOT stated —
// a week built on a guessed weekend would not be fail-closed.
//
// Validation status: asserted-lines pattern (see shared module) — the
// exact captured schedule lines must all be present verbatim in the
// fetched page text, else the parse throws. Heading levels / exact table
// markup NOT verified — validate against raw HTML on the Lenovo before
// wiring. Not wired into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, regularHours, splitIntervals,
  unconfirmedExceptions, weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const reykjanesbaerHoursUrls = {
  vatnaverold: "https://reykjanesbaer.is/mannlif/sundlaugar/vatnaverold",
  stapalaug: "https://reykjanesbaer.is/mannlif/sundlaugar/opnunartimar",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const reykjanesbaerPools = {
  vatnaverold: { url: reykjanesbaerHoursUrls.vatnaverold },
  stapalaug: { url: reykjanesbaerHoursUrls.stapalaug },
};

export const isReykjanesbaerPool = slug => Object.hasOwn(reykjanesbaerPools, slug);

const WINTER_LINES = {
  vatnaverold: [
    "Mánudaga - föstudaga 06:30 - 21:30",
    "Laugardaga - sunnudaga 09:00 - 18:00",
  ],
  stapalaug: [
    "Mánudaga - föstudaga 15:00 - 21:30",
    "Laugardaga - sunnudaga 09:00 - 18:00",
  ],
};

// Vatnaveröld Christmas 2026, from the standing holiday rules
// (see header). 23 Dec is a normal weekday — no exception.
const VATNAVEROLD_CHRISTMAS = [
  ["2026-12-24", "06:30 - 11:30"],
  ["2026-12-25", "Lokað"],
  ["2026-12-26", "09:00 - 17:00"],
  ["2026-12-31", "06:30 - 11:30"],
  ["2027-01-01", "Lokað"],
];

function christmasExceptions(rows) {
  return rows.map(([day, value]) => ({
    from: day, to: day, kind: "swim",
    intervals: /^lokað$/iu.test(value) ? [] : splitIntervals(value),
  }));
}

export function parseReykjanesbaerPool(html, source, slug) {
  checkEdition(source);
  if (!isReykjanesbaerPool(slug)) throw new Error("Unknown Reykjanesbær pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES[slug]);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES[slug]), EDITION_START, EDITION_END, source)],
    exceptions: slug === "vatnaverold"
      ? christmasExceptions(VATNAVEROLD_CHRISTMAS)
      : unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function reykjanesbaerVenuesForRefresh() {
  return Object.entries(reykjanesbaerPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseReykjanesbaerPool(html, source, id),
  }));
}
