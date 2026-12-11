// Reykjanesbær — Vatnaveröld + Stapalaug + Sundlaug Njarðvíkur.
// Sources:
//   https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold
//   https://eldri.reykjanesbaer.is/is/mannlif/utivist/sundlaugar
//     (old municipal site — hub page for all three pools; the
//     reykjanesbaer.is/mannlif/sundlaugar/opnunartimar URL 404s since
//     the site rebuild, and the eldri hub carries the same hours)
// Captured 2026-12-08 (search results; rendered text).
// Raw-HTML validated 2026-12-09 (curl fetch):
//   - Vatnaveröld's own page writes the week as ONE line
//     ("Virkir dagar: 06:30–21:30 Helgar: 09:00–18:00", en-dashes,
//     no spaces) — parsed with parseDayValuePairs, not per-day lines.
//   - Stapalaug winter is on the eldri hub under its h2 section
//     ("Virkir dagar: 15:00 – 21:30" / "Helgar: 09:00 – 18:00"),
//     with a summer block as guard.
//   - Sundlaug Njarðvíkur was NOT in this module (weekend hours were
//     unstated in round 1) — the eldri hub DOES state them: winter
//     mornings Mon–Fri 06:30–08:00, evenings Tue 17:15–20:30,
//     Wed 16:00–20:30, Fri 16:00–20:00, Mon/Thu evenings closed,
//     "Lokað um helgar". Added here with Christmas unconfirmed (the
//     hub's red-day rules are ambiguous for split morning/evening
//     sessions, so no Christmas decision is invented).
//
// Vatnaveröld: weekdays 06:30–21:30, weekends 09:00–18:00; guests
// 10 min after close to leave. Address Sunnubraut 230 (official) vs
// Sunnubraut 31 (sundlaugar.is / Hours.is / Ferdalag) — unresolved.
// Christmas — standing holiday rules on the old municipal site (same
// text as the sundlaugar.is mirror; corroborated verbatim on the eldri
// hub page): closed Nýársdagur, Good Fri, Easter Sun, 1 May, Whit Sun,
// 17 Jun, Jóladagur; 24 & 31 Dec close 11:30; open 09:00–17:00 on
// Skírdagur, Easter Sat, Easter Mon, First Day of Summer, Ascension,
// Whit Mon, Verslunarmannahelgi, Annar í jólum (26 Dec). So 2026:
// 23 Dec normal weekday (no exception), 24 Dec 06:30–11:30,
// 25 Dec closed, 26 Dec 09:00–17:00, 31 Dec 06:30–11:30, 1 Jan closed.
// Applied to Vatnaveröld only — Stapalaug / Njarðvíkur Christmas unknown.
// Stapalaug: weekdays 15:00–21:30, weekends 09:00–18:00. Christmas
// unpublished (unconfirmed).
//
// Validation status: raw-HTML validated 2026-12-09. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  assertCapturedLines, checkEdition, CHRISTMAS_DATES,
  EDITION_END, EDITION_START, elementLines, findHeadings, interval,
  normalized, pageLines, parseDayValuePairs, regularHours,
  sectionElements, splitIntervals, unconfirmedExceptions,
  weekFromLines, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const reykjanesbaerHoursUrls = {
  vatnaverold: "https://www.reykjanesbaer.is/mannlif/sundlaugar/vatnaverold",
  stapalaug: "https://eldri.reykjanesbaer.is/is/mannlif/utivist/sundlaugar",
  njardevikur: "https://eldri.reykjanesbaer.is/is/mannlif/utivist/sundlaugar",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const reykjanesbaerPools = {
  vatnaverold: { url: reykjanesbaerHoursUrls.vatnaverold },
  stapalaug: { url: reykjanesbaerHoursUrls.stapalaug },
  njardevikur: { url: reykjanesbaerHoursUrls.njardevikur },
};

export const isReykjanesbaerPool = slug => Object.hasOwn(reykjanesbaerPools, slug);

// Vatnaveröld, one combined line on its own page (raw HTML).
const VATNAVEROLD_LINE = "Virkir dagar: 06:30–21:30 Helgar: 09:00–18:00";

// Stapalaug winter + summer lines on the eldri hub (raw HTML).
const STAPALAUG_WINTER_LINES = [
  "Opnunartími (Vetraropnun 26. ágúst til 31. maí ):",
  "Virkir dagar: 15:00 – 21:30",
  "Helgar: 09:00 – 18:00",
];
const STAPALAUG_SUMMER_LINES = [
  "Opnunartími (Sumaropnun 1. júní til 25. ágúst ):",
  "Virkir dagar: 13:00 – 21:30",
  "Helgar: 09:00 – 18:00",
];

// Standing red-day rules on the eldri hub (guard — they corroborate the
// Vatnaveröld Christmas decisions above).
const RED_DAY_LINES = [
  "Lokað er á eftirfarandi stórhátíðisdögum: Nýársdagur, Föstudagurinn Langi,Páskadagur,1. Maí, Hvítasunnudagur, 17. Júní, Jóladagur",
  "Aðfangadagur og Gamlársdagur: Lokað klukkan 11:30",
  "Opið 09:00 - 17:00 á eftirfarandi rauðum dögum: Skírdagur, Laugardagur fyrir páska, Annar í páskum, Sumardagurinn fyrsti, Uppstigningardagur, Annar í hvítasunnu, Frídagur verslunarmanna, Annar í jólum",
];

// Sundlaug Njarðvíkur winter lines on the eldri hub (raw HTML).
const NJARDEVIKUR_SEASON = "Vetrartími (20. ágúst - 6. júní)";
const NJARDEVIKUR_MORNING = "Morgunopnun: Virkir dagar frá 06:30 - 08:00 .";
const NJARDEVIKUR_EVENING = "Mánudaga: Lokað Þriðjudaga: 17:15 - 20:30 Miðvikudaga: 16:00 - 20:30 Fimmtudaga: Lokað Föstudaga: 16:00 - 20:00";
const NJARDEVIKUR_WEEKEND_CLOSED = "Lokað um helgar";
// Summer guard only — the pool itself is closed in summer.
const NJARDEVIKUR_SUMMER = "Sumartími (7. júní - 19. ágúst): Opið mánudaga til föstudaga frá 10:00 - 20:00 í heita potta, Massa og gufu. Sundlaug lokuð yfir sumartímann.";

// Vatnaveröld Christmas 2026, from the standing holiday rules
// (see header). 23 Dec is a normal weekday — no exception.
const VATNAVEROLD_CHRISTMAS = [
  ["2026-12-24", "06:30 - 11:30"],
  ["2026-12-25", "Lokað"],
  ["2026-12-26", "09:00 - 17:00"],
  ["2026-12-31", "06:30 - 11:30"],
  ["2027-01-01", "Lokað"],
];

function christmasExceptions(rows) {
  return rows.map(([day, value]) => ({
    from: day, to: day, kind: "swim",
    intervals: /^lokað$/iu.test(value) ? [] : splitIntervals(value),
  }));
}

// Lines of one pool's h2 section on the eldri hub page.
function hubSectionLines($, headingText) {
  const headings = findHeadings($, headingText);
  if (headings.length !== 1) throw new Error(`Missing Reykjanesbær hub section: ${headingText}`);
  return elementLines($, sectionElements($, headings[0]));
}

function parseVatnaverold(lines) {
  assertCapturedLines(lines, [VATNAVEROLD_LINE]);
  return weekFromPairs(parseDayValuePairs(VATNAVEROLD_LINE));
}

function parseStapalaug(sectionLines, pageWideLines) {
  assertCapturedLines(sectionLines, [...STAPALAUG_WINTER_LINES, ...STAPALAUG_SUMMER_LINES]);
  // Standing red-day rules live in their own block on the hub page
  // (not inside the Stapalaug section) — asserted page-wide.
  assertCapturedLines(pageWideLines, RED_DAY_LINES);
  return weekFromLines([STAPALAUG_WINTER_LINES[1], STAPALAUG_WINTER_LINES[2]]);
}

// Njarðvíkur hours live in accordion sections in a separate container
// from the h2, so they are asserted page-wide (every line below is
// unique to this pool — no other pool has a "Morgunopnun" or
// "Vetrartími" line).
function parseNjardevikur(lines) {
  assertCapturedLines(lines, [
    NJARDEVIKUR_SEASON,
    NJARDEVIKUR_MORNING,
    NJARDEVIKUR_EVENING,
    NJARDEVIKUR_WEEKEND_CLOSED,
    NJARDEVIKUR_SUMMER,
  ]);
  const morningMatch = /^Morgunopnun: Virkir dagar frá (\d{1,2}:\d{2}) - (\d{1,2}:\d{2}) \.$/u
    .exec(normalized(NJARDEVIKUR_MORNING));
  if (!morningMatch) throw new Error("Unexpected Njarðvíkur morning line: " + NJARDEVIKUR_MORNING);
  const morning = interval(`${morningMatch[1]}-${morningMatch[2]}`);
  const evening = parseDayValuePairs(NJARDEVIKUR_EVENING);
  if (evening.size !== 5 || ![0, 1, 2, 3, 4].every(day => evening.has(day))) {
    throw new Error("Unexpected Njarðvíkur evening days in: " + NJARDEVIKUR_EVENING);
  }
  // Morning + evening sessions per weekday; weekends closed.
  return [0, 1, 2, 3, 4, 5, 6].map(day => {
    if (day >= 5) return [];
    return [morning, ...(evening.get(day) ?? [])];
  });
}

export function parseReykjanesbaerPool(html, source, slug) {
  checkEdition(source);
  if (!isReykjanesbaerPool(slug)) throw new Error("Unknown Reykjanesbær pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  let week;
  if (slug === "vatnaverold") {
    week = parseVatnaverold(lines);
  } else if (slug === "stapalaug") {
    week = parseStapalaug(hubSectionLines($, "Stapalaug"), lines);
  } else {
    week = parseNjardevikur(lines);
  }
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: slug === "vatnaverold"
      ? christmasExceptions(VATNAVEROLD_CHRISTMAS)
      : unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function reykjanesbaerVenuesForRefresh() {
  return Object.entries(reykjanesbaerPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseReykjanesbaerPool(html, source, id),
  }));
}
