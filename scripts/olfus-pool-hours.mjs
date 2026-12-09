// Þorlákshöfn (Ölfus) — Sundlaug Þorlákshafnar.
// Source: https://sundlaugar.is/sundlaugasafn/thorlakshofn/
// (the official municipal page
// https://www.olfus.is/is/thjonusta/tomstundastarf/sundlaug-thorlakshafnar
// soft-404s since the fetch of 2026-12-09 — re-check it when it
// returns and switch the parse source back. The sundlaugar.is winter /
// summer / Christmas tables match the official page's tables exactly
// as captured in round 1 when it was live, so the values below are the
// official values, carried by the aggregator while the official page
// is down. Aggregator caveat stands: if the two disagree again, the
// official page wins.)
// Captured 2026-12-08 (search results; rendered text).
// Raw-HTML validated 2026-12-09 (curl fetch of sundlaugar.is).
//
// Winter (1 Sep–31 May): weekdays 07:00–21:00, weekends 10:00–17:00.
// Summer (1 Jun–31 Aug): weekdays 07:00–21:00, weekends 10:00–18:00.
// Gym winter weekdays from 06:00, weekends 10:00–17:00 (not parsed).
// Confirmed by leika.is (last confirmed 14 Nov) and the municipal
// institutions table. Facilities: 25 m pool, 2 hot tubs, wading pool,
// 3 slides (Fossinn, Slangan, Drekinn), indoor pool with water play
// equipment (only 45 cm deep, very popular with the youngest), steam
// bath, 2 large changing rooms + 2 outdoor changing rooms, dedicated
// changing room. Address Hafnarbergi 41 (sundlaugar.is / Ferdalag write
// "Hafnarberg 41" — spelling differs), 815 Þorlákshöfn, phone 480 3890,
// sundlaug@olfus.is. Pool closed 9 Feb 2026 for pipe works, reopened
// 23 Feb 2026; indoor pool reopened 1 Dec 2026 (news 1 Dec 2026).
// Christmas — "Jól og áramót" table on sundlaugar.is:
// 23 Dec 07:00–15:00, 24 Dec 09:00–12:00, 25 Dec closed, 26 Dec closed,
// 31 Dec 09:00–12:00, 1 Jan closed. CONFLICT: the dated municipal
// notice of 22 Dec 2025 said 23 Dec 07:00–16:00 (and 27 Dec 09:00–12:00).
// The 2025 notice was that year's specific hours; the standing table is
// the best 2026 basis — but re-check mid-Dec, the 23 Dec close is the
// one figure in dispute. Easter 2026 (sundlaugar PDF): Skírdagur–Sat
// 10–17, Easter Day closed, Easter Mon 10–17; other red days 10:00–17:00,
// 17 Jun closed.
// Summer block is asserted parseable only (guard) — summer is outside
// the edition window.
//
// Validation status: raw-HTML validated 2026-12-09. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, checkEdition, EDITION_END,
  EDITION_START, interval, normalized, pageLines, parseWeekdayLine,
  regularHours,
} from "./iceland-pool-hours-shared.mjs";

export const olfusHoursUrl = "https://sundlaugar.is/sundlaugasafn/thorlakshofn/";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const olfusPools = {
  thorlakshofn: { url: olfusHoursUrl },
};

export const isOlfusPool = slug => Object.hasOwn(olfusPools, slug);

// Season headers (guards) + winter lines, raw HTML (sundlaugar.is).
const WINTER_LINES = [
  "Vetraropnun, 1. september til 31. maí",
  "Virka daga: 07:00 – 21:00",
  "Laugar – og sunnudaga: 10:00-17:00",
];

// Summer guard only (see header).
const SUMMER_LINES = [
  "Sumaropnun 1. júní til 31. ágúst",
  "Mánudaga – föstudaga: 07:00 – 21:00",
  "Laugar- og sunnudaga: 10:00 – 18:00",
];

// Christmas table lines, raw HTML — parsed into exceptions below.
const CHRISTMAS_LINES = [
  "23. des Þorláksmessa 07:00 – 15:00",
  "24. des Aðfangadagur jóla 09:00– 12:00",
  "25. des Jóladagur Lokað",
  "26. des Annar í jólum Lokað",
  "31.des Gamlársdagur 09:00 – 12:00",
  "1. jan Nýársdagur Lokað",
];

// The page truncates "Laugardaga" to "Laugar" in the weekend lines
// ("Laugar – og sunnudaga", "Laugar- og sunnudaga") — expand it
// before parsing so the shared weekday parser sees the full label.
function expandLaugar(line) {
  return normalized(line).replace(/^Laugar\s*[–-]\s*og\s+sunnudaga/iu, "Laugardaga og sunnudaga");
}

function parseChristmasLine(line) {
  const match = /^(\d{1,2})\. ?(des|jan) .+? (Lokað|\d{1,2}:\d{2}\s*[–—-]\s*\d{1,2}:\d{2})$/iu.exec(normalized(line));
  if (!match) throw new Error("Unexpected Ölfus Christmas line: " + line);
  const [, day, month, value] = match;
  const date = month.toLowerCase() === "jan"
    ? `2027-01-${day.padStart(2, "0")}`
    : `2026-12-${day.padStart(2, "0")}`;
  return {
    from: date, to: date, kind: "swim",
    intervals: /^lokað$/iu.test(value) ? [] : [interval(value)],
  };
}

export function parseOlfusPool(html, source, slug) {
  checkEdition(source);
  if (!isOlfusPool(slug)) throw new Error("Unknown Ölfus pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  assertCapturedLines(lines, WINTER_LINES);
  assertCapturedLines(lines, SUMMER_LINES);
  assertCapturedLines(lines, CHRISTMAS_LINES);
  const week = buildWeek([WINTER_LINES[1], WINTER_LINES[2]].map(line => parseWeekdayLine(expandLaugar(line))));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: CHRISTMAS_LINES.map(parseChristmasLine),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function olfusVenuesForRefresh() {
  return Object.entries(olfusPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseOlfusPool(html, source, id),
  }));
}
