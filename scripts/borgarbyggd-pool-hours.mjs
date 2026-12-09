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
// Validation status: validated against the live page's raw HTML
// 2026-12-09. The hours are <li> lines under per-pool <h3> headings.
// Borgarnes: one combined line per pool ("Útisundlaug : ..." /
// "Innisundlaug: ...") with the weekend written in the operator's
// abbreviated form "Laugar – og sunnudaga" (= Laugardaga og sunnudaga),
// normalised before parsing. The summer-only pools publish only their
// summer line (plus Varmaland's winter-closure line). Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, parseDayValuePairs, regularHours,
  unconfirmedExceptions, weekFromPairs,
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

// Live lines, verbatim from the raw HTML 2026-12-09.
const BORGARNES_LINES = {
  "borgarnes-outdoor": "Útisundlaug : Mánudaga – föstudaga: 06:30 – 22:00, Laugar – og sunnudaga: 09:00 – 18:00.",
  "borgarnes-indoor": "Innisundlaug: Mánudaga – föstudaga: 06:30 – 22:00, Laugar – og sunnudaga: 09:00 – 18:00.",
};

const SUMMER_LINES = {
  kleppjarnsreykir: "Sumaropnun 7. júní – 14. ágúst. Alla daga frá 09:00 – 18:00.",
  varmaland: "Sumaropnun 10. júní – 17. ágúst- Alla daga frá 12:00 – 20:00.",
};

const CLOSED_WEEK = [[], [], [], [], [], [], []];

export function parseBorgarbyggdPool(html, source, slug) {
  checkEdition(source);
  const pool = borgarbyggdPools[slug];
  if (!pool) throw new Error("Unknown Borgarbyggð pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (pool.summerOnly) {
    // Summer-only pool: assert the summer line is still on the page
    // (a changed summer line means a human must review), but publish
    // a closed week for the winter edition.
    if (!lines.includes(SUMMER_LINES[slug])) {
      throw new Error("Missing captured Borgarbyggð summer line: " + SUMMER_LINES[slug]);
    }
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
  if (!lines.includes(BORGARNES_LINES[slug])) {
    throw new Error("Missing captured Borgarbyggð Borgarnes line: " + BORGARNES_LINES[slug]);
  }
  // Hours part after the pool label; the operator writes the weekend as
  // "Laugar – og sunnudaga" (abbreviated Laugardaga og sunnudaga).
  const hoursText = BORGARNES_LINES[slug].slice(BORGARNES_LINES[slug].indexOf(":") + 1).trim()
    .replace(/\.$/u, "").replace("Laugar – og sunnudaga", "Laugardaga og sunnudaga");
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromPairs(parseDayValuePairs(hoursText)), EDITION_START, EDITION_END, source)],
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
