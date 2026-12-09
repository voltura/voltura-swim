// Garður + Sandgerði — Íþróttamiðstöðvar Suðurnesjabæjar (ig.is, the
// operator's own site; this answers round 1's open ig.is question).
// Sources:
//   Garður:    https://www.ig.is/opnunartimi
//              (crawled 2026-12-08 22:46 UTC)
//   Sandgerði: https://www.ig.is/sandgerdi/opnunartimi
//              (crawled 2026-12-08 22:41 UTC)
// Both pages carry the same Jólin 2026 and Páskar 2026 blocks (the
// holiday tables alternate: on most red days one pool is open and the
// other closed).
//
// Garður winter (1 Sep–31 May): pool Mon–Fri 06:00–08:00 &
// 14:30–20:30 (gym/tanning 06:00–21:00), weekends 10:00–16:00.
// Garður summer (1 Jun–22 Aug): Mon–Fri 06:00–21:00, weekends
// 10:00–16:00. Extra: 23–31 Aug 06:00–08:00 & 14:30–21:00.
// Sandgerði winter (1 Sep–31 May): pool Mon–Fri 06:30–20:30, gym
// 06:30–21:00, weekends 10:00–16:00. Sandgerði summer (1 Jun–31 Aug):
// Mon–Fri 06:30–21:00, weekends 10:00–16:00.
// Jólin 2026: 23 Dec Garður 06:00–18:00, Sandgerði 06:30–18:00;
// 24 Dec both 09:00–11:00; 25 Dec closed; 26 Dec closed; 27–30 Dec
// normal hours; 31 Dec Garður 06:00–11:00, Sandgerði CLOSED; 1 Jan
// closed. Official 2026 (31 Dec Sandgerði closed) beats the 2025
// sundlaugar.is table (06:30–11). FAR Travel's "closes on New Year's
// Eve" summary is wrong for Garður.
// Facilities (Sandgerði, ig.is self-description): 25 m pool, slides
// "Hrollur" and "Buna", wading pool, hot tub with massage 38 °C, hot
// tub 40 °C, gym, steam bath, sauna; infrared cabin since spring 2026
// (1,500 kr incl. towel + pool entry). Sandgerði phone 425-3140,
// Garður phone 425 3145, Garðbraut 94, 250 Garður; manager
// einarkarl@sudurnesjabaer.is. Address conflict: FAR Travel says
// Skólastræti 2, Wikipedia says Skólastræti 7; ig.is gives only
// "Skólastræti". Opening conflict resolved: 06:30 (ig.is + FAR Travel)
// beats 07:00 (Ferdalag, nat.is 2022).
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch). The
// live pages carry each season's hours as ONE combined <p> (season
// prefix + weekday + weekend in a single line), not the separate lines
// captured from rendered text in round 2 — the parsers below match the
// raw HTML, and still assert the full combined lines verbatim, so any
// changed hour throws instead of publishing stale hours. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, buildWeek, checkEdition, EDITION_END,
  EDITION_START, interval, normalized, pageLines,
  regularHours, splitIntervals,
} from "./iceland-pool-hours-shared.mjs";

export const sudurnesjabaerHoursUrls = {
  gardur: "https://www.ig.is/opnunartimi",
  sandgerdi: "https://www.ig.is/sandgerdi/opnunartimi",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const sudurnesjabaerPools = {
  gardur: { url: sudurnesjabaerHoursUrls.gardur },
  sandgerdi: { url: sudurnesjabaerHoursUrls.sandgerdi },
};

export const isSudurnesjabaerPool = slug => Object.hasOwn(sudurnesjabaerPools, slug);

// Captured lines, Garður page (2026-12-09, raw HTML). Winter and
// summer are each one combined <p>: season prefix + weekday + weekend.
const GARDUR_WINTER_LINE = "Vetraropnunartími er frá 1.sept - 31.maí: Garður Mánudaga- föstudaga 06:00-08:00 og 14:30-20:30 (Þrek og ljós frá 06:00 - 21:00) Laugardaga og sunnudaga 10:00 - 16:00";
const GARDUR_SUMMER_LINES = [
  "Sumaropnunartími er frá 1.júní – 22.ágúst Garður",
  "Mánudaga-föstudaga 06:00 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00",
  // 23–31 Aug variant (guard only — outside the edition window).
  "( 06:00 - 08:00 og 14:30 -21:00 23.ágúst - 31 ágúst )",
];

// Captured lines, Sandgerði page (2026-12-09, raw HTML).
const SANDGERDI_WINTER_LINE = "Vetraropnunartími er frá 1.sept - 31.maí: Sundlaug, mánudaga - föstudaga 06:30-20:30. Þreksalur 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00";
const SANDGERDI_SUMMER_LINES = [
  "Sumaropnunartími er frá 1.júní – 31.ágúst: Mánudaga - föstudaga 06:30 - 21:00 Laugardaga og sunnudaga 10:00 - 16:00",
];

// Jólin 2026 — identical normalised text on both pages.
const JOLIN_LINES = [
  "23.des Þorláksmessa Opið 06:00 - 18:00 Garði. Opið 06:30 - 18:00 í Sandgerði.",
  "24.des Aðfangadagur Opið 09:00 - 11:00 á báðum stöðum.",
  "25.des Jóladagur Lokað",
  "26.des Annar í jólum Lokað",
  "27.des - 30.des venjuleg opnun",
  "31.des Gamlársdagur Opið í Garði 06:00 - 11:00 . Lokað í Sandgerði",
  "1.jan Nýársdagur Lokað",
];

// Garður winter line: pool 06:00–08:00 & 14:30–20:30, gym/tanning
// 06:00–21:00 asserted as a cross-check (not emitted), weekends
// 10:00–16:00 — all in one combined <p>.
function parseGardurWinterWeekday(line) {
  const match = /^Vetraropnunartími er frá 1\.sept - 31\.maí: Garður Mánudaga- föstudaga (\d{1,2}:\d{2})-(\d{1,2}:\d{2}) og (\d{1,2}:\d{2})-(\d{1,2}:\d{2}) \(Þrek og ljós frá (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})\) Laugardaga og sunnudaga (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})$/u
    .exec(normalized(line));
  if (!match) throw new Error("Unexpected Garður winter line: " + line);
  const [, s1, e1, s2, e2, gs, ge, ws, we] = match;
  const gym = interval(`${gs}-${ge}`);
  if (gym.start !== 360 || gym.end !== 1260) {
    throw new Error("Unexpected Garður gym hours in: " + line);
  }
  return [
    { indexes: [0, 1, 2, 3, 4], slots: splitIntervals(`${s1}-${e1} og ${s2}-${e2}`) },
    { indexes: [5, 6], slots: [interval(`${ws}-${we}`)] },
  ];
}

// Sandgerði winter line: pool 06:30–20:30, gym 06:30–21:00 asserted
// as a cross-check (not emitted), weekends 10:00–16:00.
function parseSandgerdiWinterWeekday(line) {
  const match = /^Vetraropnunartími er frá 1\.sept - 31\.maí: Sundlaug, mánudaga - föstudaga (\d{1,2}:\d{2})-(\d{1,2}:\d{2})\. Þreksalur (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) Laugardaga og sunnudaga (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})$/u
    .exec(normalized(line));
  if (!match) throw new Error("Unexpected Sandgerði winter line: " + line);
  const [, s, e, gs, ge, ws, we] = match;
  const gym = interval(`${gs}-${ge}`);
  if (gym.start !== 390 || gym.end !== 1260) {
    throw new Error("Unexpected Sandgerði gym hours in: " + line);
  }
  return [
    { indexes: [0, 1, 2, 3, 4], slots: [interval(`${s}-${e}`)] },
    { indexes: [5, 6], slots: [interval(`${ws}-${we}`)] },
  ];
}

// Parse the asserted Jólin 2026 lines into per-pool decisions:
//   date -> slots array, [] (closed), or "regular" (27–30 Dec).
function parseJolin2026(lines) {
  assertCapturedLines(lines, JOLIN_LINES);
  const both = (slots) => ({ gardur: slots, sandgerdi: slots });
  const decisions = {};
  let match = /^23\.des Þorláksmessa Opið (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) Garði\. Opið (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) í Sandgerði\.$/u
    .exec(normalized(JOLIN_LINES[0]));
  if (!match) throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[0]);
  decisions["2026-12-23"] = {
    gardur: [interval(`${match[1]}-${match[2]}`)],
    sandgerdi: [interval(`${match[3]}-${match[4]}`)],
  };
  match = /^24\.des Aðfangadagur Opið (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) á báðum stöðum\.$/u
    .exec(normalized(JOLIN_LINES[1]));
  if (!match) throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[1]);
  decisions["2026-12-24"] = both([interval(`${match[1]}-${match[2]}`)]);
  if (!/^25\.des Jóladagur Lokað$/u.test(normalized(JOLIN_LINES[2]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[2]);
  }
  decisions["2026-12-25"] = both([]);
  if (!/^26\.des Annar í jólum Lokað$/u.test(normalized(JOLIN_LINES[3]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[3]);
  }
  decisions["2026-12-26"] = both([]);
  if (!/^27\.des - 30\.des venjuleg opnun$/u.test(normalized(JOLIN_LINES[4]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[4]);
  }
  // 27–30 Dec: normal hours — no exception row is emitted for these dates.
  match = /^31\.des Gamlársdagur Opið í Garði (\d{1,2}:\d{2}) - (\d{1,2}:\d{2})\s*\.\s*Lokað í Sandgerði$/u
    .exec(normalized(JOLIN_LINES[5]));
  if (!match) throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[5]);
  decisions["2026-12-31"] = {
    gardur: [interval(`${match[1]}-${match[2]}`)],
    sandgerdi: [],
  };
  if (!/^1\.jan Nýársdagur Lokað$/u.test(normalized(JOLIN_LINES[6]))) {
    throw new Error("Unexpected Jólin 2026 line: " + JOLIN_LINES[6]);
  }
  decisions["2027-01-01"] = both([]);
  return decisions;
}

const WINTER = {
  gardur: {
    parse: parseGardurWinterWeekday,
    winterLine: GARDUR_WINTER_LINE,
    summerLines: GARDUR_SUMMER_LINES,
  },
  sandgerdi: {
    parse: parseSandgerdiWinterWeekday,
    winterLine: SANDGERDI_WINTER_LINE,
    summerLines: SANDGERDI_SUMMER_LINES,
  },
};

export function parseSudurnesjabaerPool(html, source, slug) {
  checkEdition(source);
  if (!isSudurnesjabaerPool(slug)) throw new Error("Unknown Suðurnesjabær pool: " + slug);
  const config = WINTER[slug];
  const $ = load(html);
  const lines = pageLines($);
  // Winter line (parsed + published) and summer lines (guard only —
  // summer is outside the edition window).
  assertCapturedLines(lines, [config.winterLine]);
  assertCapturedLines(lines, config.summerLines);
  const week = buildWeek(config.parse(config.winterLine));
  const decisions = parseJolin2026(lines);
  const exceptions = Object.entries(decisions).map(([day, perPool]) => ({
    from: day, to: day, kind: "swim", intervals: perPool[slug],
  }));
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions,
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function sudurnesjabaerVenuesForRefresh() {
  return Object.entries(sudurnesjabaerPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseSudurnesjabaerPool(html, source, id),
  }));
}
