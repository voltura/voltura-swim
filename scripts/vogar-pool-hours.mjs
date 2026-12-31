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
// (06:30–21:00 / Fri to 20:00) — stale. Christmas 2026 sports centre notice published 23 December.
//
// Validation status: validated against the live page's raw HTML
// 2026-12-09. The pool hours are two <p> blocks: the weekday block
// lists the building, gym, pool and halls together (only the
// "Sundlaug kl. ..." time is the pool's), the weekend block lists
// pool+gym together. The parser asserts both blocks verbatim and
// extracts the pool's own times. The "*" footnote (leave the pool
// 15 min before close) does not change the hours. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { vogarHolidayUrl, datedPoolNotice, municipalHolidaySource, municipalPoolDestination, ownsMunicipalPoolProgramme, retainMunicipalExceptions } from "./is-year-end-pool-notices.mjs";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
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

// Live pageLines lines, verbatim from the raw HTML 2026-12-09.
const WEEKDAY_LINE = "Mánudaga – Föstudaga Húsið opið frá kl. 06:00 – 21:30 GYM Heilsa kl. 06:00 - 21:00 Sundlaug kl. 06:15 - 21:00* Salir íþróttamiðstöðvar kl. 06:00 - 21:30";
const WEEKEND_LINE = "Laugardaga – Sunnudaga Sundlaug og GYM Heilsa kl. 10:00 – 16:00*";

export function parseVogarPool(html, source, slug, holiday) {
  checkEdition(source);
  if (!isVogarPool(slug)) throw new Error("Unknown Vogar pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(WEEKDAY_LINE)) {
    throw new Error("Missing captured Vogar weekday line: " + WEEKDAY_LINE);
  }
  if (!lines.includes(WEEKEND_LINE)) {
    throw new Error("Missing captured Vogar weekend line: " + WEEKEND_LINE);
  }
  // The pool's own times inside the multi-facility blocks.
  const weekdayPool = /Sundlaug kl\. (\d{1,2}:\d{2} - \d{1,2}:\d{2})/u.exec(WEEKDAY_LINE);
  const weekendPool = /Sundlaug og GYM Heilsa kl\. (\d{1,2}:\d{2} – \d{1,2}:\d{2})/u.exec(WEEKEND_LINE);
  if (!weekdayPool || !weekendPool) throw new Error("Unexpected Vogar pool-hours shape");
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines([
      `Mánudaga – Föstudaga ${weekdayPool[1]}`,
      `Laugardaga – Sunnudaga ${weekendPool[1]}`,
    ]), EDITION_START, EDITION_END, source)],
    ...datedPoolNotice(slug,holiday,source,unconfirmedExceptions(CHRISTMAS_DATES)),
    ...(checkEdition(source)>"2027-01-01"?{preserveExistingExceptions:true}:{}),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function vogarVenuesForRefresh() {
  return Object.entries(vogarPools).map(([slug, { url }]) => ({
    slug, url, extraUrl:vogarHolidayUrl, extra:municipalHolidaySource(slug),
    destination:municipalPoolDestination(slug,url), owns:ownsMunicipalPoolProgramme(slug,url), retainPriorExceptions:retainMunicipalExceptions(slug),
    parse: (html, source, id,holiday) => parseVogarPool(html, source, id,holiday),
  }));
}
