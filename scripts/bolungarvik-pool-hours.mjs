// Bolungarvík — Sundlaug Bolungarvíkur.
// Source: https://www.bolungarvik.is/opnunartimar (opening-hours page;
// the pool page and sports-centre page agree — all three official pages)
// Captured 2026-12-08 (round-1 research; rendered text).
//
// Weekdays 06:00–21:00, weekends 10:00–18:00. Use 21:00 — the 22:00
// figure appears only on tourism mirrors (westfjords.is, Ferdalag,
// Vestfjarðaleiðin). sundlaugar.is, leika.is (checked 14 Nov 2026) and
// paskar.is also say 21:00.
// Facilities (official): indoor pool 8 × 16.66 m; outdoor area: two hot
// tubs (41 °C and 39 °C, one with water massage), wading pool, water
// slide for children, cold tub; sauna with rest area. (laug.is also lists
// a steam bath — official page mentions sauna only; do not add steam bath
// as fact.) Christmas 2026 unpublished — unknown.
//
// Validation status: validated against the live page's raw HTML
// 2026-12-09. The pool hours live in the "Musteri vatns og
// vellíðunar" table cell as one colon-less line, "Virkir dagar
// 06:00-21:00 Helgar 10:00-18:00", parsed with parseDayValuePairs
// (colon-less pairs, see the shared module). The same line also
// appears under "Íþróttamiðstöðin Árbær" on the same page. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  buildWeek, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, parseDayValuePairs, regularHours,
  unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const bolungarvikHoursUrl = "https://www.bolungarvik.is/opnunartimar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const bolungarvikPools = {
  bolungarvik: { url: bolungarvikHoursUrl },
};

export const isBolungarvikPool = slug => Object.hasOwn(bolungarvikPools, slug);

// The live line, verbatim from the raw HTML (table cell text).
const SCHEDULE_LINE = "Virkir dagar 06:00-21:00 Helgar 10:00-18:00";

export function parseBolungarvikPool(html, source, slug) {
  checkEdition(source);
  if (!isBolungarvikPool(slug)) throw new Error("Unknown Bolungarvík pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(SCHEDULE_LINE)) {
    throw new Error("Missing captured Bolungarvík schedule line: " + SCHEDULE_LINE);
  }
  const pairs = parseDayValuePairs(SCHEDULE_LINE);
  const week = buildWeek([...pairs].map(([index, slots]) => ({ indexes: [index], slots })));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function bolungarvikVenuesForRefresh() {
  return Object.entries(bolungarvikPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseBolungarvikPool(html, source, id),
  }));
}
