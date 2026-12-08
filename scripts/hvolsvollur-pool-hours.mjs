// Hvolsvöllur — via the Suðurlíf mirror (official site blocked).
// Source: https://sudurlif.is/is/hreyfing-og-utivist/sundlaugar/sundlaugin-a-hvolsvelli
// Captured 2026-12-08 (fresh crawl 22:22 UTC).
//
// PROVENANCE CAVEAT: the official site hvolsvollur.is is still blocked.
// This adapter parses Suðurlíf (regional tourism, mirrors the official
// site). The table is corroborated by two independent checks of the
// official site: mapoficeland ("Hours from hvolsvollur.is, checked
// 16 Nov 2026") and Thermelust ("Checked against the official website
// on 22 November 2026") — both agree. sundlaugar.is, localiceland,
// FAR Travel and hotspringsiceland (Google, updated 12/6/2026) agree on
// winter weekends 10:00–17:00. Re-validate against hvolsvollur.is on
// the Lenovo if it unblocks.
//
// Winter 1 Sep–30 Apr (page writes "31. apríl"): Mon–Fri 06:00–21:00,
// Sat–Sun 10:00–17:00. Summer 1 May–31 Aug: Mon–Fri 06:00–21:00,
// Sat–Sun 10:00–19:00. Weekend winter close 17:00 RESOLVES the old
// 15:00 close (weebly site, around.is) and Hours.is "Sunday closed" —
// both stale/wrong. Summer start differs: sundlaugar.is 2 May vs
// Suðurlíf/mapoficeland 1 May — minor, flag.
// Facilities: 25 m outdoor, 2 hot tubs, wading pool, slide,
// indoor+outdoor changing rooms, steam bath, cold tub. Phone 488 4295
// (488 4297 appears only on laug.is). Christmas 2026 unpublished.
// Summer block is asserted parseable only (guard) — summer is outside
// the edition window.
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

export const hvolsvollurHoursUrl = "https://sudurlif.is/is/hreyfing-og-utivist/sundlaugar/sundlaugin-a-hvolsvelli";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const hvolsvollurPools = {
  hvolsvollur: { url: hvolsvollurHoursUrl },
};

export const isHvolsvollurPool = slug => Object.hasOwn(hvolsvollurPools, slug);

const WINTER_LINES = [
  "Mánudaga - föstudaga 06:00 - 21:00",
  "Laugardaga - sunnudaga 10:00 - 17:00",
];

// Summer guard only (see header).
const SUMMER_LINES = [
  "Mánudaga - föstudaga 06:00 - 21:00",
  "Laugardaga - sunnudaga 10:00 - 19:00",
];

export function parseHvolsvollurPool(html, source, slug) {
  checkEdition(source);
  if (!isHvolsvollurPool(slug)) throw new Error("Unknown Hvolsvöllur pool: " + slug);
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
export function hvolsvollurVenuesForRefresh() {
  return Object.entries(hvolsvollurPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseHvolsvollurPool(html, source, id),
  }));
}
