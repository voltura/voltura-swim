// Grindavík — Íþróttamiðstöð / sundlaug.
// Source: https://grindavik.is/ithrottamannvirki + news 18 Nov 2026
// ("Lengri opnunartími í íþróttamannvirkjum").
// Captured 2026-12-08 (search results; rendered text).
//
// Current hours (from 18 Nov 2026): Mon 14:00–21:00, Tue 08:00–18:00,
// Wed 08:00–21:00, Thu 08:00–18:00, Fri 08:00–18:00, Sat 12:00–17:00,
// Sun closed; pool + gym open 17:00–19:00 on basketball game days in
// winter. September 2026 version was shorter (Tue/Thu/Fri to 13:00
// only) — superseded.
// Facilities: 25×12.5 m outdoor (opened 1994), 2 hot tubs (one massage),
// children's pool with mushroom, big slide, sauna, tanning bed, gym;
// phone 426 8244, Austurvegur 1, ithrottahus@grindavik.is; prices 2026
// adult 1,500 kr, 10–18 400 kr, 0–9 free, seniors/disabled 270 kr.
// Volcanic hazard note: hours/access can change at short notice
// (Sundhnúkur activity since 2023). Local Iceland / exa.ai copy older
// variants (Fri to 19:00/21:00, Mon 14:00) — stale. sundlaugar.is lists
// summer-only Mon/Wed/Sat — stale/incomplete. Christmas 2026 unpublished.
//
// Validation status: validated against the live page's raw HTML
// 2026-12-09. The hours are <li> lines under "Opnunartími
// íþróttamannvirkja", nominative-plural day names with a colon
// ("Mánudagar: 14:00–21:00"). The basketball game-day 17:00–19:00
// note is a special exception, not regular hours, and is not parsed.
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, regularHours, unconfirmedExceptions,
  weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const grindavikHoursUrl = "https://grindavik.is/ithrottamannvirki";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const grindavikPools = {
  grindavik: { url: grindavikHoursUrl },
};

export const isGrindavikPool = slug => Object.hasOwn(grindavikPools, slug);

const WINTER_LINES = [
  "Mánudagar: 14:00–21:00",
  "Þriðjudagar: 08:00–18:00",
  "Miðvikudagar: 08:00–21:00",
  "Fimmtudagar: 08:00–18:00",
  "Föstudagar: 08:00–18:00",
  "Laugardagar: 12:00–17:00",
  "Sunnudagar: Lokað",
];

export function parseGrindavikPool(html, source, slug) {
  checkEdition(source);
  if (!isGrindavikPool(slug)) throw new Error("Unknown Grindavík pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function grindavikVenuesForRefresh() {
  return Object.entries(grindavikPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseGrindavikPool(html, source, id),
  }));
}
