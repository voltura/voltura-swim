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
// Summer hours are NOT published on this page (the summer timetable
// is an image, Stundatafla sundlaugar) — there is no summer block to
// assert. The winter lines below are the only published hours.
//
// Validation status: validated against the live page's raw HTML
// 2026-12-09 (see docs/gapfill-round5-iceland-2026-12-09.md for the
// earlier rendered-text capture). The winter lines below are verbatim
// from the raw HTML <p> elements. Operator site imb.is returned
// HTTP 502 on 2026-12-09; the municipal page is the parse source.
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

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
  "Mánudaga-fimmtudaga: kl. 6:30-22:00",
  "Föstudaga: kl. 6:30-20:00",
  "Laugardaga-sunnudaga: kl. 10:00-17:00",
];

export function parseBlonduosPool(html, source, slug) {
  checkEdition(source);
  if (!isBlonduosPool(slug)) throw new Error("Unknown Blönduós pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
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
