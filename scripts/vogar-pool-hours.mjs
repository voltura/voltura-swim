// Vogar — Íþróttamiðstöð og sundlaug.
// Source: https://vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug
// Captured 2026-12-08 (search results; rendered text).
//
// Pool Mon–Fri 06:15–21:00, Sat–Sun 10:00–16:00; GYM Heilsa 06:00–21:00
// (not parsed — gym hours differ from pool hours); halls 06:00–21:30;
// building 06:00–21:30; exit pool 15 min before close, 15 min after
// close to leave building. Extended from 23 Sep 2025 (news 22 Sep 2025).
// Facilities: 16.66×8 m pool, hot tub with massage 41 °C, cold tub,
// wading pool, sauna, gym, large sports hall 30.3×15.9 m + small hall,
// party hall with kitchen, group accommodation up to 50; phone
// 440 6220, Hafnargata 17. Local Iceland copies old hours
// (06:30–21:00 / Fri to 20:00) — stale. Christmas 2026 unpublished.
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

export const vogarHoursUrl = "https://vogar.is/is/thjonusta/irottir-og-tomstundir/ithrottamidstod-og-sundlaug";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const vogarPools = {
  vogar: { url: vogarHoursUrl },
};

export const isVogarPool = slug => Object.hasOwn(vogarPools, slug);

const WINTER_LINES = [
  "Mánudaga - föstudaga 06:15 - 21:00",
  "Laugardaga - sunnudaga 10:00 - 16:00",
];

export function parseVogarPool(html, source, slug) {
  checkEdition(source);
  if (!isVogarPool(slug)) throw new Error("Unknown Vogar pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function vogarVenuesForRefresh() {
  return Object.entries(vogarPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseVogarPool(html, source, id),
  }));
}
