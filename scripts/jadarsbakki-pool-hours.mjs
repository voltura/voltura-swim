import { readSundlaugarWidget } from "./sundlaugar-widget-hours.mjs";
// Jaðarsbakki (Akranes) — NEW in round 5. First Akranes adapter.
// Sources:
//   sundlaugar.is pool page (operator-supplied data, fetched via
//   search 2026-12-08):
//     https://sundlaugar.is/sundlaugasafn/jadarsbakkalaug-2/
//     Regular: "Mánudaga – föstudaga: 06:30 – 22:00",
//     "Laugar- og sunnudaga: 09:00 – 19:00".
//     "Opnunartímar frídaga 2026" holiday list (Christmas rows
//     asserted below).
//   Corroboration (regular hours): akranes.is Icelandic "Sundlaugar"
//     page (operator): "Sundlaugin er opin alla virka daga frá kl.
//     6:30-22 og um helgar frá kl. 9-19"; west.is, Ferdalag,
//     leika.is (last confirmed 14 Nov), localiceland, acty.is — all
//     06:30–22:00 / 09:00–19:00.
//
// RESOLVED in round 5 (three-version conflict, round 4): the
// 06:30–22:00 / 09:00–19:00 version wins — it is on the operator's
// own current Icelandic page plus 7 independent listings. The other
// two versions are dated/stale, not competing:
//   - akranes.is English swimming-pools page: weekdays 06:15–21:00,
//     weekends 09:00–18:00 — pre-2020 text (the 20 Dec 2019 news
//     moved the open from 06:15 to 06:00 from 1 Jan 2020).
//   - akranes.is "Stofnanir og opnunartímar" + ÍA (ia.is): weekdays
//     06:00–21:00, weekends 09:00–18:00 — the 2020 version; the
//     06:30/22:00/19:00 change came later.
//   - 1819.is (weekdays 06:00–22:00, weekends 09:00–18:00) mixes
//     the two — ignore.
// No phone call needed to resolve the hours now, but the Christmas
// close-only rows (below) still rest on sundlaugar.is's list, not on
// an operator page — phone 433 1100 remains the check if in doubt.
//
// Christmas 2026 — PUBLISHED, from sundlaugar.is "Opnunartímar
// frídaga 2026" (same list also gives 1 Jan closed, Easter 2026 and
// the other 2026 holidays):
//   23 Dec (Wed): open to 18:00 — "Þorláksmessa 23. desember: opið
//     til 18:00"
//   24 Dec (Thu): open to 12:00 — "Aðfangadagur, 24. desember: Opið
//     til kl 12:00"
//   25 Dec (Fri): closed — "Jóladagur, 25. desember: Lokað"
//   26 Dec (Sat): 09:00–19:00 — "2. í jólum, 26. desember: Opið
//     09:00-19:00"
//   31 Dec (Thu): open to 12:00 — "Gamlársdagur, 31. desember: Opið
//     til kl 12:00"
//   1 Jan (Fri): closed — "Nýársdagur 1. janúar: Lokað"
// Close-only rows: the "opið til X" rows state only the closing
// time; the opening time is NOT published, so those dates are
// emitted as { unconfirmed: true } (same contract as Árborg —
// never infer the regular open as a published fact). If the
// operator's own Christmas notice states an opening time, this
// module must be revised, not silently kept.
// Facilities: 25 m outdoor pool (5 lanes), 2 hot tubs (west.is says
// 5 — the operator's English page says 2; operator wins), steam
// room, water slide, children's pool. Phone 433 1100,
// jadarsbakkar@akraneskaupstadur.is. School swimming on weekdays
// may close lanes temporarily. Bjarnalaug winter Saturdays
// 10:00–13:00, water 33–34 °C.
//
// Validation status: asserted-lines pattern (see shared module) —
// the exact captured schedule + holiday lines must all be present
// verbatim in the fetched page text, else the parse throws. The
// "Laugar- og sunnudaga" label is normalised to "Laugardaga og
// sunnudaga" before parsing (exact-string replacement, documented
// here — the shared weekday parser does not accept the abbreviated
// "Laugar-" form). Heading levels / exact table markup NOT verified
// — validated against raw HTML on the build VM 2026-12-09; live validation
// on Lenovo is still outstanding. Wired
// into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES,
  EDITION_END, EDITION_START, interval, normalized, pageLines,
  regularHours, weekFromLines,
} from "./iceland-pool-hours-shared.mjs";

export const jadarsbakkiHoursUrl = "https://sundlaugar.is/sundlaugasafn/jadarsbakkalaug-2/";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const jadarsbakkiPools = {
  jadarsbakki: { url: jadarsbakkiHoursUrl },
};

export const isJadarsbakkiPool = slug => Object.hasOwn(jadarsbakkiPools, slug);

// Captured lines, sundlaugar.is Jaðarsbakkalaug page (2026-12-08).
const REGULAR_LINES = [
  "Mánudaga – föstudaga: 06:30 – 22:00",
  "Laugar- og sunnudaga: 09:00 – 19:00",
];

// Christmas rows from the page's "Opnunartímar frídaga 2026" list.
const CHRISTMAS_LINES = {
  "2026-12-23": "Þorláksmessa 23. desember: opið til 18:00",
  "2026-12-24": "Aðfangadagur, 24. desember: Opið til kl 12:00",
  "2026-12-25": "Jóladagur, 25. desember: Lokað",
  "2026-12-26": "2. í jólum, 26. desember: Opið 09:00-19:00",
  "2026-12-31": "Gamlársdagur, 31. desember: Opið til kl 12:00",
  "2027-01-01": "Nýársdagur 1. janúar: Lokað",
};

// Expected Christmas slots for the rows that publish a full
// interval or a closure. Close-only rows (23, 24, 31 Dec) publish
// no opening time and are emitted as unconfirmed — they are NOT
// in this map. The parser throws unless a concrete row matches
// this map exactly.
const EXPECTED_CHRISTMAS = {
  "2026-12-25": [],
  "2026-12-26": [{ start: 540, end: 1140 }],
  "2027-01-01": [],
};

const sameSlots = (a, b) =>
  a.length === b.length && a.every((slot, i) => slot.start === b[i].start && slot.end === b[i].end);

// Parse one asserted Christmas line into slots, or null when the
// line publishes only a closing time ("Opið til X") — the opening
// time is unpublished, so the caller emits that date as
// unconfirmed instead of inferring an open. "Opið HH:MM-HH:MM"
// is a full interval. "Lokað" is [].
function parseChristmasLine(line) {
  const text = normalized(line);
  if (/lokað$/iu.test(text)) return [];
  if (/opið til (?:kl )?\d{1,2}(?::\d{2})?$/iu.test(text)) return null;
  const full = /opið (\d{1,2}(?::\d{2})?\s*[-–—]\s*\d{1,2}(?::\d{2})?)$/iu.exec(text);
  if (full) return [interval(full[1])];
  throw new Error("Unrecognised Jaðarsbakki Christmas line: " + line);
}

export function parseJadarsbakkiPool(html, source, slug) {
  checkEdition(source);
  if (!isJadarsbakkiPool(slug)) throw new Error("Unknown Jaðarsbakki pool: " + slug);
  const widget = readSundlaugarWidget(html, source, slug);
  if (widget) {
    // All six exact current dates also agree with the 17 December 2026
    // RÚV public holiday compilation for this named pool (433 1100).
    const exceptions = CHRISTMAS_DATES.map(day => ({
      from: day, to: day, kind: "swim", intervals: widget.special(day),
    }));
    return {
      hours: [{ ...regularHours("Vetraropnun", "swim", widget.week, EDITION_START, EDITION_END, source),
        facilityOnly: true, notes: ["Á virkum dögum fer skólasund fram; brautir eða laug geta verið lokaðar tímabundið."] }],
      exceptions,
    };
  }
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, [...REGULAR_LINES, ...Object.values(CHRISTMAS_LINES)]);
  // "Laugar- og sunnudaga" is not a label the shared weekday parser
  // accepts; normalise it (exact string) before building the week.
  const parsedLines = REGULAR_LINES.map(line =>
    line.replace("Laugar- og sunnudaga", "Laugardaga og sunnudaga"));
  const week = weekFromLines(parsedLines);
  const exceptions = [];
  for (const day of CHRISTMAS_DATES) {
    const slots = parseChristmasLine(CHRISTMAS_LINES[day]);
    if (slots === null) {
      // Close-only row: closing time published, opening time not.
      exceptions.push({ from: day, to: day, kind: "swim", unconfirmed: true });
      continue;
    }
    if (!sameSlots(slots, EXPECTED_CHRISTMAS[day])) {
      throw new Error(`Unexpected Jaðarsbakki Christmas hours on ${day}`);
    }
    exceptions.push({ from: day, to: day, kind: "swim", intervals: slots });
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions,
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function jadarsbakkiVenuesForRefresh() {
  return Object.entries(jadarsbakkiPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseJadarsbakkiPool(html, source, id),
  }));
}
