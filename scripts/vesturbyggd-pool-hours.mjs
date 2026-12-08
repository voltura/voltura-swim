// Vesturbyggð — Brattahlíð (Patreksfjörður) + Tálknafjörður.
// Sources:
//   https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/
//   https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/ithrottamidstodin-a-talkanfirdi/
// Captured 2026-12-08 (search results; rendered text). The pages list
// hours as single-day lines ("Mánudag 08:00 – 21:00") under a "Sundlaug"
// heading; the gym ("Þreksalur") has different hours and is NOT parsed.
//
// Brattahlíð winter pool (1 Sep–31 May): Mon–Thu 08:00–21:00,
// Fri 08:00–19:30, Sat–Sun 10:00–15:00. Summer (municipal news
// 12 Jun 2026): Mon–Thu 08:00–21:30, Fri 08:00–20:30, weekends
// 10:00–18:00. sundlaugar.is says Fri summer 09:00–20:30 — official
// news 08:00 wins. Facilities: 16.7 m outdoor (westfjords.is says
// 16.5×8 m), 2 hot tubs, wading pool, sauna, gym 140 m² Technogym,
// sports hall 900 m²; free under 18; phone 456 1301 (sundlaugar.is
// lists 450 2350 — the municipal switchboard),
// brattahlid@vesturbyggd.is, Aðalstræti 55. Price list (current):
// single 1,378 kr (pool page still shows 1,326 kr — stale). Sale-end
// conflict: sundlaugar.is 40 min before close, westfjords.is 30 min.
// Easter 2026 (sundlaugar PDF): Skírdagur 10–15, Good Fri closed,
// Sat 10–15, Easter Day closed, Easter Mon 10–15.
// Tálknafjörður winter (from 19 Aug): Mon–Thu 08:00–20:00,
// Fri 08:00–19:00, Sat 10:00–15:00, Sun 10:00–14:00. Summer (news
// 12 Jun 2026): Mon–Fri 08:00–20:00, weekends 10:00–18:00 — note the
// news lists summer weekends 10:00–18:00, but the winter weekend lines
// are 10:00–15:00 / 10:00–14:00; the 2024 news (summer weekdays
// 09:00–20:30) is superseded. Facilities: 25 m outdoor, 2 hot tubs,
// sauna, cold tub, wading pool, slide, gym; phone 450 2356 (also
// 450 2510 / old 456-2639), sundlaugtalknafjardar@vesturbyggd.is.
// westfjords.is / visiticeland carry OLD hours (Mon–Thu 09:00–20:00,
// Fri 09:00–13:00, Sat 11:00–14:00, Sun closed) — stale.
// Bylta, Bíldudalur has NO pool (sports hall, gym, hot tub, steam
// bath) — excluded. Laugarneslaug (Barðaströnd) summer-only.
// Christmas 2026 unpublished for both pools. Summer blocks are asserted
// parseable only (guard) — summer is outside the edition window.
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

export const vesturbyggdHoursUrls = {
  brattahlid: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/brattahlid/",
  talknafjordur: "https://www.vesturbyggd.is/thjonusta/heilsa-og-fristundir/ithrottamidstodvar-og-sundlaugar/ithrottamidstodin-a-talkanfirdi/",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const vesturbyggdPools = {
  brattahlid: { url: vesturbyggdHoursUrls.brattahlid },
  talknafjordur: { url: vesturbyggdHoursUrls.talknafjordur },
};

export const isVesturbyggdPool = slug => Object.hasOwn(vesturbyggdPools, slug);

// Single-day lines, exactly as listed on the official pages.
const WINTER_LINES = {
  brattahlid: [
    "Mánudag 08:00 – 21:00",
    "Þriðjudag 08:00 – 21:00",
    "Miðvikudag 08:00 – 21:00",
    "Fimmtudag 08:00 – 21:00",
    "Föstudag 08:00 – 19:30",
    "Laugardag 10:00 – 15:00",
    "Sunnudag 10:00 – 15:00",
  ],
  talknafjordur: [
    "Mánudag 08:00 – 20:00",
    "Þriðjudag 08:00 – 20:00",
    "Miðvikudag 08:00 – 20:00",
    "Fimmtudag 08:00 – 20:00",
    "Föstudag 08:00 – 19:00",
    "Laugardag 10:00 – 15:00",
    "Sunnudag 10:00 – 14:00",
  ],
};

// Summer guard only (see header). Tálknafjörður summer weekends are
// 10:00–18:00 per the 12 Jun 2026 municipal news.
const SUMMER_LINES = {
  brattahlid: [
    "Mánudagur 08:00 – 21:30",
    "Þriðjudagur 08:00 – 21:30",
    "Miðvikudagur 08:00 – 21:30",
    "Fimmtudagur 08:00 – 21:30",
    "Föstudagur 08:00 – 20:30",
    "Laugardagur 10:00 – 18:00",
    "Sunnudagur 10:00 – 18:00",
  ],
  talknafjordur: [
    "Mánudagur 08:00 – 20:00",
    "Þriðjudagur 08:00 – 20:00",
    "Miðvikudagur 08:00 – 20:00",
    "Fimmtudagur 08:00 – 20:00",
    "Föstudagur 08:00 – 20:00",
    "Laugardagur 10:00 – 18:00",
    "Sunnudagur 10:00 – 18:00",
  ],
};

export function parseVesturbyggdPool(html, source, slug) {
  checkEdition(source);
  if (!isVesturbyggdPool(slug)) throw new Error("Unknown Vesturbyggð pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES[slug]);
  assertCapturedLines(lines, SUMMER_LINES[slug]);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromLines(WINTER_LINES[slug]), EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function vesturbyggdVenuesForRefresh() {
  return Object.entries(vesturbyggdPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseVesturbyggdPool(html, source, id),
  }));
}
