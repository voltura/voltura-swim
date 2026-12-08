// Mosfellsbær — Lágafellslaug + Varmárlaug.
// Source: https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/
// Captured 2026-12-08 (search results; rendered text).
//
// Lágafellslaug winter: Mon–Fri 06:30–22:00 (desk open to 22:30),
// Sat–Sun 08:00–21:00. The weekend 21:00 close is NEW and permanent
// per municipal news 16 Oct 2026 ("Lengri helgaropnun í Lágafellslaug
// komin til að vera"); the sports-centre page on mos.is still says
// weekends 08:00–19:00 and sundlaugar.is / Visit Reykjavík say 19:00 —
// stale. Facilities: 25 m competition pool, indoor pool (adjustable
// floor, school swim Mon/Thu/Fri to 18:00, Tue/Wed to 20:00),
// children's + wading pools, 3 slides, 2 hot tubs, massage tub, cold
// tub, steam, infrared steam, traditional steam; phone 517-6080,
// Lækjarhlíð 1a.
// Varmárlaug winter: Mon–Fri 06:30–08:00 & 15:00–21:30, Sat 08:00–17:00,
// Sun 08:00–16:00; pool, children's pool, sauna, steam, infrared cabin,
// 2 hot tubs (one massage), play equipment; phone 566-6754.
// Prices: adult single 1,300 kr, 10-visit 5,850 kr, annual 44,500 kr.
// Summer hours unknown for both pools; Christmas 2026 unpublished.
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

export const mosfellsbaerHoursUrl = "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const mosfellsbaerPools = {
  lagafellslaug: { url: mosfellsbaerHoursUrl },
  varmarlaug: { url: mosfellsbaerHoursUrl },
};

export const isMosfellsbaerPool = slug => Object.hasOwn(mosfellsbaerPools, slug);

const WINTER_LINES = {
  lagafellslaug: [
    "Mánudaga - föstudaga 06:30 - 22:00",
    "Laugardaga - sunnudaga 08:00 - 21:00",
  ],
  varmarlaug: [
    "Mánudaga - föstudaga 06:30 - 08:00 og 15:00 - 21:30",
    "Laugardaga 08:00 - 17:00",
    "Sunnudaga 08:00 - 16:00",
  ],
};

export function parseMosfellsbaerPool(html, source, slug) {
  checkEdition(source);
  if (!isMosfellsbaerPool(slug)) throw new Error("Unknown Mosfellsbær pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES[slug]);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES[slug]), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves both pools.
export function mosfellsbaerVenuesForRefresh() {
  return Object.entries(mosfellsbaerPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseMosfellsbaerPool(html, source, id),
  }));
}
