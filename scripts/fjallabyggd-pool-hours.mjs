// Fjallabyggð — Siglufjörður + Ólafsfjörður.
// Sources:
//   https://leika.is/bod-sofn/sundlaugar/sundlaugin-siglufirdi/ and
//   https://leika.is/bod-sofn/sundlaugar/sundlaugin-olafsfirdi/
//     (mirrors of the official timetable, "Opnunartími frá og með
//     20. ágúst 2026", last confirmed 14 Nov — the CURRENT 2026–27
//     edition; parsed here)
//   https://sundlaugar.is/sundlaugasafn/siglufjordur-2/ and
//   https://sundlaugar.is/sundlaugasafn/olafsfjordur/
//     (summer guard only — see below)
//   https://www.fjallabyggd.is/is/thjonusta/ithrottir-og-tomstundastarf/ithrottamidstod-fjallabyggdar
//     (official facility page — carries NO hour times in its raw HTML,
//     so it cannot be the parse source; the Christmas-hours image on
//     it is still unread in text — needs a visual read on the Lenovo)
// Captured 2026-12-08 (search results; rendered text).
// Raw-HTML validated 2026-12-09 (curl fetch of leika.is +
// sundlaugar.is): the leika.is pages carry the winter hours as ONE
// 7-row table (day | times); the round-2 captured lines were the same
// values in per-day-line form, so the published weeks are unchanged.
// The only PDF found is still the 2025–26 one
// (imf-opnun-2025-2026-v4.pdf, from 20 Aug 2025); no 2026–27 PDF found.
// Winter 2026–27 from 20 Aug 2026 (municipal news 18 Aug 2026).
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
// note; the stale sundlaugar.is winter rows are NOT asserted here.
// Outdoor 8×25 m, 2 hot tubs (38 °C massage, 40 °C), sauna, cold
// tub, waterfall + children's pool, 2 slides (3.5 m snake, 52.5 m black
// hole). Address Tjarnarstíg 1 (sundlaugar.is says Ólafsvegi 4 — flag);
// phone 464 9250 / 866 9136, olosund@fjallabyggd.is. Prices 2026: adult
// 1,090 kr 16+, 520 kr 10–15/senior/disabled.
// Tue/Thu extended hours (20:00/20:30) do NOT override the 19:45 close.
// Christmas 2026 unpublished.
// Summer blocks are asserted parseable only (guard, from sundlaugar.is)
// — summer is outside the edition window.
//
// Validation status: raw-HTML validated 2026-12-09. Not wired (2026-12-09): see scripts/iceland-pool-hours-registry.mjs
// for the unwired list. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, checkEdition, CHRISTMAS_DATES,
  EDITION_END, EDITION_START, normalized, pageLines, pageTables,
  parseWeekdayLine, regularHours, splitIntervals,
  unconfirmedExceptions, weekdayIndexes,
} from "./iceland-pool-hours-shared.mjs";

export const fjallabyggdHoursUrls = {
  siglufjordur: "https://leika.is/bod-sofn/sundlaugar/sundlaugin-siglufirdi/",
  olafsfjordur: "https://leika.is/bod-sofn/sundlaugar/sundlaugin-olafsfirdi/",
};
export const fjallabyggdSummerUrls = {
  siglufjordur: "https://sundlaugar.is/sundlaugasafn/siglufjordur-2/",
  olafsfjordur: "https://sundlaugar.is/sundlaugasafn/olafsfjordur/",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const fjallabyggdPools = {
  siglufjordur: { url: fjallabyggdHoursUrls.siglufjordur },
  olafsfjordur: { url: fjallabyggdHoursUrls.olafsfjordur },
};

export const isFjallabyggdPool = slug => Object.hasOwn(fjallabyggdPools, slug);

// Season + confirmation guards on the leika.is pages (both pools).
const SEASON_LINE = "Opnunartími frá og með 20. ágúst 2026";
const CONFIRMED_LINE = "Athugið vef laugarinnar → Opnunartími getur breyst, til dæmis á hátíðisdögum og vegna viðhalds. Síðast staðfest 14. nóv.";

// Expected winter tables (day | times), exactly as on leika.is.
// The table is asserted cell by cell before its rows are published,
// so a changed hour throws instead of publishing new hours.
const WINTER_TABLES = {
  siglufjordur: [
    ["Mánudagur", "06:30–19:45"],
    ["Þriðjudagur", "06:30–08:30, 12:00–19:45"],
    ["Miðvikudagur", "06:30–12:30, 13:30–19:45"],
    ["Fimmtudagur", "06:30–08:30, 13:30–19:45"],
    ["Föstudagur", "06:30–19:45"],
    ["Laugardagur", "14:00–18:00"],
    ["Sunnudagur", "10:00–14:00"],
  ],
  olafsfjordur: [
    ["Mánudagur", "06:30–08:10, 09:10–12:00, 13:00–19:45"],
    ["Þriðjudagur", "06:30–19:45"],
    ["Miðvikudagur", "06:30–09:30, 12:00–19:45"],
    ["Fimmtudagur", "06:30–19:45"],
    ["Föstudagur", "06:30–08:10, 13:10–19:45"],
    ["Laugardagur", "10:00–14:00"],
    ["Sunnudagur", "14:00–18:00"],
  ],
};

// Summer guard lines on sundlaugar.is (both pools, same values).
// The weekend line truncates "Laugardaga" to "Laugar-" (expanded
// before parsing, as in the Ölfus adapter).
const SUMMER_LINES = [
  "Mánudaga – föstudaga: 06:30 – 19:00",
  "Laugar- og sunnudaga: 10:00 – 18:00",
];

function isSingleWeekday(label) {
  try {
    return weekdayIndexes(label).length === 1;
  } catch {
    return false;
  }
}

function parseWinterTable($, slug) {
  const tables = pageTables($);
  const table = tables.find(candidate =>
    candidate.length === 7 &&
    candidate.every(row => row.length === 2 && isSingleWeekday(row[0])));
  if (!table) throw new Error("Missing Fjallabyggð winter hours table");
  const expected = WINTER_TABLES[slug];
  for (let i = 0; i < 7; i++) {
    if (normalized(table[i][0]) !== normalized(expected[i][0]) ||
        normalized(table[i][1]) !== normalized(expected[i][1])) {
      throw new Error(`Changed Fjallabyggð winter table row: ${table[i].join(" | ")}`);
    }
  }
  return buildWeek(table.map(([day, times]) => ({
    indexes: weekdayIndexes(day),
    slots: splitIntervals(times),
  })));
}

function parseSummerGuard(extraHtml) {
  if (typeof extraHtml !== "string" || !extraHtml.trim()) {
    throw new Error("Missing Fjallabyggð summer guard (second fetch required)");
  }
  const $ = load(extraHtml);
  const lines = pageLines($);
  assertCapturedLines(lines, SUMMER_LINES);
  const pairs = SUMMER_LINES.map(line =>
    parseWeekdayLine(normalized(line).replace(/Laugar- og sunnudaga/iu, "Laugardaga og sunnudaga")));
  const days = new Set(pairs.flatMap(({ indexes }) => indexes));
  if (days.size !== 7) throw new Error("Incomplete Fjallabyggð summer hours");
}

export function parseFjallabyggdPool(html, source, slug, extraHtml) {
  checkEdition(source);
  if (!isFjallabyggdPool(slug)) throw new Error("Unknown Fjallabyggð pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, [SEASON_LINE, CONFIRMED_LINE]);
  const week = parseWinterTable($, slug);
  parseSummerGuard(extraHtml);
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// Each pool needs its leika.is page PLUS the sundlaugar.is summer guard
// (extraUrl); the runner downloads both inside one per-venue try/catch.
export function fjallabyggdVenuesForRefresh() {
  return Object.entries(fjallabyggdPools).map(([slug, { url }]) => ({
    slug, url, extraUrl: fjallabyggdSummerUrls[slug],
    parse: (html, source, id, extraHtml) => parseFjallabyggdPool(html, source, id, extraHtml),
  }));
}
