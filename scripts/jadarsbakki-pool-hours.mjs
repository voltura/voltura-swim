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
// INFERENCE, flagged: the "opið til X" rows state only the closing
// time; the opening time is taken as that weekday's regular open
// (06:30) — the list's own format ("opið til 18:00") implies a
// normal opening with an early close. If the operator's own
// Christmas notice states a different opening time, this module
// must be revised, not silently kept.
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
// — validate against raw HTML on the Lenovo before wiring. Not wired
// into scripts/prepare-nordic-catalogue.mjs. No merge.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, checkEdition, CHRISTMAS_DATES,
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

// Expected Christmas slots, derived from the asserted lines above
// (close-only rows open at the regular weekday open 06:30 — see the
// INFERENCE note in the header). The parser computes the slots from
// the lines and throws unless they match this map exactly.
const EXPECTED_CHRISTMAS = {
  "2026-12-23": [{ start: 390, end: 1080 }],
  "2026-12-24": [{ start: 390, end: 720 }],
  "2026-12-25": [],
  "2026-12-26": [{ start: 540, end: 1140 }],
  "2026-12-31": [{ start: 390, end: 720 }],
  "2027-01-01": [],
};

const sameSlots = (a, b) =>
  a.length === b.length && a.every((slot, i) => slot.start === b[i].start && slot.end === b[i].end);

// Weekday index (0 = Monday) of an ISO date, in Atlantic/Reykjavik
// (dates here are calendar dates; UTC noon is unambiguous).
function weekdayIndexOf(date) {
  const day = new Date(`${date}T12:00:00Z`).getUTCDay();
  return (day + 6) % 7;
}

// Parse one asserted Christmas line into slots. "Opið til X" states
// only the close: the open is that weekday's regular open (see header
// inference note). "Opið HH:MM-HH:MM" is a full interval. "Lokað" is [].
function parseChristmasLine(line, week, date) {
  const text = normalized(line);
  if (/lokað$/iu.test(text)) return [];
  const closeOnly = /opið til (?:kl )?(\d{1,2}(?::\d{2})?)$/iu.exec(text);
  if (closeOnly) {
    const closeMinutes = (() => {
      const parts = closeOnly[1].split(":");
      return +parts[0] * 60 + (parts[1] ? +parts[1] : 0);
    })();
    const open = week[weekdayIndexOf(date)][0].start;
    if (open >= closeMinutes) throw new Error("Invalid Jaðarsbakki Christmas hours: " + line);
    return [{ start: open, end: closeMinutes }];
  }
  const full = /opið (\d{1,2}(?::\d{2})?\s*[-–—]\s*\d{1,2}(?::\d{2})?)$/iu.exec(text);
  if (full) return [interval(full[1])];
  throw new Error("Unrecognised Jaðarsbakki Christmas line: " + line);
}

export function parseJadarsbakkiPool(html, source, slug) {
  checkEdition(source);
  if (!isJadarsbakkiPool(slug)) throw new Error("Unknown Jaðarsbakki pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, [...REGULAR_LINES, ...Object.values(CHRISTMAS_LINES)]);
  // "Laugar- og sunnudaga" is not a label the shared weekday parser
  // accepts; normalise it (exact string) before building the week.
  const parsedLines = REGULAR_LINES.map(line =>
    line.replace("Laugar- og sunnudaga", "Laugardaga og sunnudaga"));
  const week = weekFromLines(parsedLines);
  const christmas = {};
  for (const day of CHRISTMAS_DATES) {
    christmas[day] = parseChristmasLine(CHRISTMAS_LINES[day], week, day);
    if (!sameSlots(christmas[day], EXPECTED_CHRISTMAS[day])) {
      throw new Error(`Unexpected Jaðarsbakki Christmas hours on ${day}`);
    }
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: CHRISTMAS_DATES.map(day => ({ from: day, to: day, kind: "swim", intervals: christmas[day] })),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function jadarsbakkiVenuesForRefresh() {
  return Object.entries(jadarsbakkiPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseJadarsbakkiPool(html, source, id),
  }));
}
