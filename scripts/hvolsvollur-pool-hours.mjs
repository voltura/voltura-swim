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
// Validation status: validated against the live page's raw HTML
// 2026-12-09. Winter and summer hours are single combined lines
// ("Mán - fös: ... Lau - sun: ..."); the winter line carries the
// "VETUR: (1. september - 31. apríl)" prefix (the operator's own
// "31. apríl" — April has 30 days — is reproduced, not corrected).
// Parsed with parseDayValuePairs after stripping the season prefix.
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, parseDayValuePairs, regularHours,
  unconfirmedExceptions, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const hvolsvollurHoursUrl = "https://sudurlif.is/is/hreyfing-og-utivist/sundlaugar/sundlaugin-a-hvolsvelli";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const hvolsvollurPools = {
  hvolsvollur: { url: hvolsvollurHoursUrl },
};

export const isHvolsvollurPool = slug => Object.hasOwn(hvolsvollurPools, slug);

// Live pageLines lines, verbatim from the raw HTML 2026-12-09.
const WINTER_LINE = "VETUR: (1. september - 31. apríl) Mán - fös: kl. 6:00 - 21:00 Lau - sun: kl. 10:00 - 17:00";
const WINTER_PREFIX = "VETUR: (1. september - 31. apríl) ";

// Summer guard only (see header).
const SUMMER_LINE = "Mán - fös: 06:00 – 21:00 Lau - sun: 10:00 – 19:00";

export function parseHvolsvollurPool(html, source, slug) {
  checkEdition(source);
  if (!isHvolsvollurPool(slug)) throw new Error("Unknown Hvolsvöllur pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(WINTER_LINE)) {
    throw new Error("Missing captured Hvolsvöllur winter line: " + WINTER_LINE);
  }
  if (!lines.includes(SUMMER_LINE)) {
    throw new Error("Missing captured Hvolsvöllur summer line: " + SUMMER_LINE);
  }
  const week = weekFromPairs(parseDayValuePairs(WINTER_LINE.slice(WINTER_PREFIX.length)));
  // Summer is outside the edition window: assert the block parses (a
  // garbled summer block means the page changed shape) but do not publish
  // its times.
  weekFromPairs(parseDayValuePairs(SUMMER_LINE));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function hvolsvollurVenuesForRefresh() {
  return Object.entries(hvolsvollurPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseHvolsvollurPool(html, source, id),
  }));
}
