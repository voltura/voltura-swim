// Blönduós (Húnabyggð) — Íþróttamiðstöð Blönduóss.
// Source: https://www.hunabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod
// (operator site http://imb.is/1247-2/)
// Captured 2026-12-08 (round-1 research; rendered text).
//
// Winter 2026–27: Mon–Thu 06:30–22:00, Fri 06:30–20:00, Sat–Sun
// 10:00–17:00. Summer: Mon–Fri 08:00–21:00, Sat–Sun 10:00–20:00.
// Phone 455 4780 (pool's own site; 452 4178 appears only on
// hunabyggd.is pages — likely switchboard/outdated), imb@hunabyggd.is.
// New infrared sauna (imb.is). Entry stops 30 min before close;
// guests must leave max 15 min after close. Manager snorri@imb.is.
// Holiday hours Apr–May 2026 (imb.is): Maundy Thu 10–17, Good Fri
// closed, Sat 10–18, Easter Sun closed, Easter Mon 10–17; 1 May 10–17;
// Ascension 10–17; Whit Sun closed, Whit Mon 10–17. Christmas 2026
// not published — unknown. Summer block is asserted parseable only
// (guard) — summer is outside the edition window.
//
// Validation status: asserted-lines pattern (see shared module) — the
// exact captured schedule lines must all be present verbatim in the
// fetched page text, else the parse throws. Heading levels / exact table
// markup NOT verified — validate against raw HTML on the Lenovo before
// wiring. Not wired into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, regularHours, unconfirmedExceptions,
  weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const blonduosHoursUrl = "https://www.hunabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const blonduosPools = {
  blonduos: { url: blonduosHoursUrl },
};

export const isBlonduosPool = slug => Object.hasOwn(blonduosPools, slug);

const WINTER_LINES = [
  "Mánudaga - fimmtudaga 06:30 - 22:00",
  "Föstudaga 06:30 - 20:00",
  "Laugardaga - sunnudaga 10:00 - 17:00",
];

// Summer guard only (see header).
const SUMMER_LINES = [
  "Mánudaga - föstudaga 08:00 - 21:00",
  "Laugardaga - sunnudaga 10:00 - 20:00",
];

export function parseBlonduosPool(html, source, slug) {
  checkEdition(source);
  if (!isBlonduosPool(slug)) throw new Error("Unknown Blönduós pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
  assertCapturedLines(lines, SUMMER_LINES);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function blonduosVenuesForRefresh() {
  return Object.entries(blonduosPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseBlonduosPool(html, source, id),
  }));
}
