// Fjallabyggð — Siglufjörður + Ólafsfjörður.
// Sources:
//   https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar
//   https://sundlaugar.is/sundlaugasafn/siglufjordur-2/ and
//   https://sundlaugar.is/sundlaugasafn/olafsfjordur/ (mirrors)
//   https://leika.is/bod-sofn/sundlaugar/sundlaugin-siglufirdi/ and
//   https://leika.is/bod-sofn/sundlaugar/sundlaugin-olafsfirdi/
//   (mirrors of the official timetable, last confirmed 14 Nov)
// Captured 2026-12-08 (search results; rendered text). The only PDF
// found is still the 2025–26 one (imf-opnun-2025-2026-v4.pdf, from
// 20 Aug 2025); no 2026–27 PDF found. Winter 2026–27 from 20 Aug 2026
// (municipal news 18 Aug 2026).
//
// Siglufjörður winter (sundlaugar.is + leika.is agree exactly): Mon
// 06:30–19:45; Tue 06:30–08:30 & 12:00–19:45; Wed 06:30–12:30 &
// 13:30–19:45; Thu 06:30–08:30 & 13:30–19:45; Fri 06:30–19:45;
// Sat 14:00–18:00; Sun 10:00–14:00. Summer: Mon–Fri 06:30–19:00,
// weekends 10:00–18:00 (news 5 Jun 2026: summer from 8 Jun; 17 Jun
// closed). Pool reopened 24 Aug 2026 after summer repairs (news
// 14 Aug 2026). Indoor 10×25 m, outdoor large massage tub, cold tub,
// sauna; sale stops 15 min before close. Address Hvanneyrarbraut 52
// (braggi.is says Gránugötu 24 — sports-centre address); phone
// 464 9170 / 866 9136.
// Ólafsfjörður winter (leika.is 2026–27 table, "from 20 Aug 2026",
// last confirmed 14 Nov): Mon 06:30–08:10, 09:10–12:00, 13:00–19:45;
// Tue 06:30–19:45; Wed 06:30–09:30, 12:00–19:45; Thu 06:30–19:45;
// Fri 06:30–08:10, 13:10–19:45; Sat 10:00–14:00; Sun 14:00–18:00.
// Summer: Mon–Fri 06:30–19:00, weekends 10:00–18:00. THIS DIFFERS from
// the 2025–26 PDF / sundlaugar.is (Mon 06:30–08:10 & 13:10–19:45; Wed
// 06:30–08:10 & 09:10–19:45; Fri 06:30–11:00 & 13:10–19:45). The
// leika.is table is dated to the same 20 Aug 2026 start as the municipal
// winter news, and its Siglufjörður table matches sundlaugar.is exactly
// — so leika.is is the current 2026–27 edition and sundlaugar.is
// Ólafsfjörður is stale (still 2025–26). Adopted with this provenance
// note. Outdoor 8×25 m, 2 hot tubs (38 °C massage, 40 °C), sauna, cold
// tub, waterfall + children's pool, 2 slides (3.5 m snake, 52.5 m black
// hole). Address Tjarnarstíg 1 (sundlaugar.is says Ólafsvegi 4 — flag);
// phone 464 9250 / 866 9136, olosund@fjallabyggd.is. Prices 2026: adult
// 1,090 kr 16+, 520 kr 10–15/senior/disabled.
// Tue/Thu extended hours (20:00/20:30) do NOT override the 19:45 close.
// Christmas-hours image on the official facility page still unread in
// text — needs a visual read (Lenovo). Christmas 2026 unpublished.
// Summer blocks are asserted parseable only (guard) — summer is outside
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

export const fjallabyggdHoursUrl = "https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const fjallabyggdPools = {
  siglufjordur: { url: fjallabyggdHoursUrl },
  olafsfjordur: { url: fjallabyggdHoursUrl },
};

export const isFjallabyggdPool = slug => Object.hasOwn(fjallabyggdPools, slug);

const WINTER_LINES = {
  siglufjordur: [
    "Mánudaga 06:30 - 19:45",
    "Þriðjudaga 06:30 - 08:30 og 12:00 - 19:45",
    "Miðvikudaga 06:30 - 12:30 og 13:30 - 19:45",
    "Fimmtudaga 06:30 - 08:30 og 13:30 - 19:45",
    "Föstudaga 06:30 - 19:45",
    "Laugardaga 14:00 - 18:00",
    "Sunnudaga 10:00 - 14:00",
  ],
  olafsfjordur: [
    "Mánudaga 06:30 - 08:10, 09:10 - 12:00, 13:00 - 19:45",
    "Þriðjudaga 06:30 - 19:45",
    "Miðvikudaga 06:30 - 09:30, 12:00 - 19:45",
    "Fimmtudaga 06:30 - 19:45",
    "Föstudaga 06:30 - 08:10, 13:10 - 19:45",
    "Laugardaga 10:00 - 14:00",
    "Sunnudaga 14:00 - 18:00",
  ],
};

// Summer guard only (see header).
const SUMMER_LINES = {
  siglufjordur: [
    "Mánudaga - föstudaga 06:30 - 19:00",
    "Laugardaga - sunnudaga 10:00 - 18:00",
  ],
  olafsfjordur: [
    "Mánudaga - föstudaga 06:30 - 19:00",
    "Laugardaga - sunnudaga 10:00 - 18:00",
  ],
};

export function parseFjallabyggdPool(html, source, slug) {
  checkEdition(source);
  if (!isFjallabyggdPool(slug)) throw new Error("Unknown Fjallabyggð pool: " + slug);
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
export function fjallabyggdVenuesForRefresh() {
  return Object.entries(fjallabyggdPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseFjallabyggdPool(html, source, id),
  }));
}
