// Borgarbyggð — Borgarnes (indoor + outdoor, same week) and the two
// summer-only pools Kleppjárnsreykir and Varmaland.
// Source: https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar
// Captured 2026-12-08 (search results; rendered text).
//
// Borgarnes: indoor + outdoor pools both Mon–Fri 06:30–22:00,
// Sat–Sun 09:00–18:00 (also public holidays). Phone 433-7140,
// sundlaug@borgarbyggd.is, Þorsteinsgata 1. Facilities: 25×12.5 m
// outdoor, 3 slides, children's wading pool, 2 hot tubs (one massage),
// whirlpool, 12.5×8 m indoor, steam bath fed from Deildartunguhver,
// sauna, sunbathing, gym, disabled changing rooms. Prices 2026: adult
// 1,600 kr, 11–17 400 kr, under 10 free, seniors/disabled 1,600 kr.
// sundlaugar.is English mirror says weekdays 06:00–22:00 — wrong opening
// (06:00 vs 06:30), do not use.
// Kleppjárnsreykir: summer only 7 Jun–14 Aug, daily 09:00–18:00.
// Municipal news says to 18 Aug — conflict, page wins provisionally.
// Varmaland: summer 10 Jun–17 Aug daily 12:00–20:00; winter closed
// 18 Aug–Jun 2027. The two summer-only pools are CLOSED in the winter
// edition: the parser asserts their summer lines are present on the page
// and returns an all-closed week (with a note) instead of publishing
// summer hours in winter.
// Christmas 2026 unpublished for all three pools.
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

export const borgarbyggdHoursUrl = "https://borgarbyggd.is/sidur/is/thjonusta/ithrottir-og-tomstundarstarf/sundlaugar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const borgarbyggdPools = {
  "borgarnes-indoor": { url: borgarbyggdHoursUrl },
  "borgarnes-outdoor": { url: borgarbyggdHoursUrl },
  kleppjarnsreykir: { url: borgarbyggdHoursUrl, summerOnly: true },
  varmaland: { url: borgarbyggdHoursUrl, summerOnly: true },
};

export const isBorgarbyggdPool = slug => Object.hasOwn(borgarbyggdPools, slug);

const WINTER_LINES = {
  "borgarnes-indoor": [
    "Mánudaga - föstudaga 06:30 - 22:00",
    "Laugardaga - sunnudaga 09:00 - 18:00",
  ],
  "borgarnes-outdoor": [
    "Mánudaga - föstudaga 06:30 - 22:00",
    "Laugardaga - sunnudaga 09:00 - 18:00",
  ],
};

const SUMMER_LINES = {
  kleppjarnsreykir: ["Alla daga 09:00 - 18:00"],
  varmaland: ["Alla daga 12:00 - 20:00"],
};

const CLOSED_WEEK = [[], [], [], [], [], [], []];

export function parseBorgarbyggdPool(html, source, slug) {
  checkEdition(source);
  const pool = borgarbyggdPools[slug];
  if (!pool) throw new Error("Unknown Borgarbyggð pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (pool.summerOnly) {
    // Summer-only pool: assert the summer table is still on the page
    // (a changed summer table means a human must review), but publish
    // a closed week for the winter edition.
    assertCapturedLines(lines, SUMMER_LINES[slug]);
    const result = {
      hours: [regularHours("Lokað yfir veturinn", "swim", CLOSED_WEEK, EDITION_START, EDITION_END, source)],
      exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
    };
    result.hours[0].notes.push(
      slug === "kleppjarnsreykir"
        ? "Summer-only pool, daily 09:00-18:00, 7 Jun-14 Aug (municipal news says to 18 Aug)."
        : "Summer-only pool, daily 12:00-20:00, 10 Jun-17 Aug; closed in winter.",
    );
    return result;
  }
  assertCapturedLines(lines, WINTER_LINES[slug]);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES[slug]), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves all four pools.
export function borgarbyggdVenuesForRefresh() {
  return Object.entries(borgarbyggdPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseBorgarbyggdPool(html, source, id),
  }));
}
