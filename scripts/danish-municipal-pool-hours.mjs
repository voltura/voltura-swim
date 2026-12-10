// Danish municipal pool-hour adapters (Sønderborg, Esbjerg, Hjørring, Viborg) — WIRED 2026-12-09 (see Status below).
// Status 2026-12-09: WIRED into scripts/prepare-nordic-catalogue.mjs via
// scripts/danish-pool-hours-registry.mjs (all 4 venues). Live-HTML
// validation on the Lenovo publisher is still outstanding.
// Selectors were rewritten 2026-12-09 against live raw HTML fetched from
// this VM (curl, Chrome UA) — see ../raw-html-validation-2026-12-09/denmark.md:
// Sønderborg (Divi day-heading <p> + <ul>), Esbjerg (Elementor price lists),
// Hjørring (full-week table — the "not captured" guard is retired, the
// operator page now publishes the full week), Viborg (detailed swim-hall
// table + summary-table cross-check). Each parser must still be run against
// live HTML on Lenovo before relying on the wired venues in production.
// A changed page must throw, never publish wrong hours. (The Lenovo live
// run is still outstanding before relying on the wired venues in production.)
//
// The parsers below follow the strict, fail-closed contract of
// scripts/copenhagen-pool.mjs, scripts/odense-pool.mjs and
// scripts/nordic-public-hours.mjs (parseAarhusPool): exactly one timetable
// block, a complete 7-day week (except Sønderborg Monday, which the
// operator page lists as closed), dated exceptions only from an allow-list,
// and a dated edition window.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before 2027-01-31.
// The Aarhus adapter expires 2027-01-03 — this file does not touch it and
// does not loosen its guards.
//
// Pool facts, contacts, amenities and spa are NOT returned here. Those go
// via the reviewed seed (applyReviewedSections in
// scripts/prepare-nordic-catalogue.mjs). Do not mix the two paths without a
// source-precedence rule.
//
// Known page facts (see the raw-HTML validation notes in the local
// workspace, voltura-swim-work/raw-html-validation-2026-12-09):
// - Sønderborg: Monday is listed on the operator page as closed
//   ("Lukket pga. foreningsaktiviteter"). The parser treats a Monday
//   line with hours as a contradiction and throws. From 1 Jan 2027 the
//   operator adds Wednesday morning swim 06:00–07:45, so the parser
//   returns two windows (to 31 Dec 2026, from 2 Jan 2027 — 1 Jan is a
//   closure exception). The page also publishes "Sidste indgang 1 time
//   før lukketid" (last entry 1 h before close): verified verbatim, but
//   NOT modelled as an entry group — the wiring step decides that.
// - Hjørring: the full weekday timetable is now on the operator page, so
//   the parser publishes it. The morning-swim lines and the Thursday
//   20:00–22:00 adult evening are still verified as cross-checks.
// - Viborg: the page carries a second, unlabelled summary table that
//   says Wednesday 06–20 while the labelled detailed table says
//   06.00–21.00. The detailed table wins: it is the labelled timetable,
//   it matches the reviewed fixture, and the H2Onsdag event runs to
//   20:30, past a 20:00 close. The parser cross-checks the summary
//   table and throws if any day other than Wednesday diverges.
// - Esbjerg: the dated "Åbningstider jul" list (23 Dec–1 Jan) is
//   published on the page, so the four days that differ from the
//   regular week become dated exceptions. The Easter / Ascension /
//   Pentecost lists match the regular week + the weekend/holiday rule,
//   so they are verified but need no exceptions.
// - No entry/last-admission rule is published for Esbjerg, Hjørring or
//   Viborg, so those parsers return swim hours only (no "entry" window).
import { load } from "cheerio";

const editionStart = "2026-12-08";
const editionUntil = "2027-01-31";
const dkWeekdays = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

function assertEdition(source) {
  const today = dateIn(source, "Europe/Copenhagen");
  if (today < editionStart || today > editionUntil) throw new Error("Danish municipal timetable needs review for the next edition");
}

function interval(value) {
  const match = /^(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?$/u.exec(normalized(value));
  if (!match) throw new Error(`Unrecognised public swim interval: ${value}`);
  const [, sh, sm = "00", eh, em = "00"] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid public swim interval");
  return { start, end };
}

const regularHours = (label, kind, week, validFrom, validTo, source) => ({ label, kind, week, validFrom, validTo, source, notes: [] });
const closedDays = (from, to) => {
  const days = [];
  for (let d = new Date(from + "T00:00:00Z"); d <= new Date(to + "T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    days.push({ from: d.toISOString().slice(0, 10), to: d.toISOString().slice(0, 10), kind: "swim", intervals: [] });
  }
  return days;
};

// Main text of the page: <main> when present, otherwise the whole body
// (Divi/Elementor/CMS pages vary; the content checks below are what
// make this strict, not the container).
function pageText($) {
  const main = normalized($("main").text());
  return main || normalized($("body").text());
}

// The single heading element (h1–h4) whose normalized text is exactly
// `text`. Throws unless it exists exactly once.
function exactlyOneHeading($, text) {
  const heads = $("body h1, body h2, body h3, body h4").filter((_, node) => normalized($(node).text()) === text);
  if (heads.length !== 1) throw new Error(`Danish timetable changed: heading "${text}" not found exactly once`);
  return heads[0];
}

// Elements of `tags` in document order after `anchorNode`, stopping at
// the next heading (h1–h4). Real operator pages nest the timetable one
// <div> deeper than its heading, so sibling traversal (`nextUntil` /
// `nextAll("table")`) misses it; document order does not.
function elementsAfterHeading($, anchorNode, tags) {
  const all = $("body *").toArray();
  const at = all.indexOf(anchorNode);
  if (at < 0) throw new Error("Danish timetable changed: heading not found in document");
  const found = [];
  for (const node of all.slice(at + 1)) {
    const tag = node.tagName.toLowerCase();
    if (/^h[1-4]$/u.test(tag)) break;
    if (tags.includes(tag)) found.push(node);
  }
  return found;
}

export const sonderborgPoolUrl = id => id === "dk-humlehoej-svoemmehal" ? "https://sonderborg.dk/kultur/svoemmehal/" : undefined;
export const esbjergPoolUrl = id => id === "dk-svoemmestadion-danmark" ? "https://svdk.dk/aabningstider-svdk/" : undefined;
export const hjoerringPoolUrl = id => id === "dk-vandhuset-hjoerring" ? "https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser" : undefined;
export const viborgPoolUrl = id => id === "dk-viborg-svoemmehal" ? "https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/" : undefined;

// ------------------------------------------------------------ Sønderborg
// Humlehøj Svømmehal, Sønderborg. Source:
// https://sonderborg.dk/kultur/svoemmehal/ (operator, raw HTML fetched
// 2026-12-09). Divi page, no <main>: hours live under the h3
// "Åbningstider for offentligheden" as <p><strong>Day</strong></p>
// followed by <ul><li> lines ("Kl. 06.00 – 07.45: Åbent for alle",
// "Lukket pga. foreningsaktiviteter" on Monday). The trailing
// "Sidste indgang 1 time før lukketid..." line is verified verbatim
// but not modelled (see header note). The "Aktuelt" Christmas notice
// is verified verbatim while it is on the page: open Mon–Wed week 52
// 08:00–17:00, closed 24 Dec 2026–1 Jan 2027, normal hours resume
// 2 Jan 2027, and from 1 Jan 2027 morning swim Mon/Wed/Fri
// 06:00–07:45 (Wednesday gains a morning slot). The notice is
// dated content: once its last dated item (24 Jan 2027 swim meet)
// is past, its absence no longer throws.
const sonderborgEntryRule = "Sidste indgang 1 time før lukketid. Opkald af vandet 15 min. før lukketid. Omklædningsrum skal forlades 15 min. efter sidste opkald.";
const sonderborgChristmasNotice = [
  "Åbningstider i juleferien:",
  "Humlehøj Svømmehal holder offentligt åbent mandag til onsdag i uge 52 kl. 08.00–17.00.",
  "Herefter holder svømmehallen lukket fra og med 24. december 2026 til og med 1. januar 2027.",
  "Normal åbningstid genoptages fra lørdag den 2. januar 2027. Fra d. 1. januar 2027 vil der fremover være morgensvømning for offentligheden mandage, onsdage og fredage kl. 06.00 - 07.45.",
  "Søndag d. 24.01.2027 afholdes der svømmestævne i Humlehøj svømmehal, hvorfor der er lukket for offentlig svømning.",
];
const sonderborgSlotPattern = /^Kl\.\s*(\d{2})\.(\d{2})\s*[–-]\s*(\d{2})\.(\d{2}):\s*Åbent for alle(?:\s*\(i tidsrummet 17\.00 [–-] 20\.00 er kun 2 svømmebaner åbne\))?$/u;

function sonderborgChristmasExceptions($, source) {
  const today = dateIn(source, "Europe/Copenhagen");
  const heading = $("body h1, body h2, body h3, body h4").filter((_, node) => normalized($(node).text()) === "Aktuelt");
  if (heading.length === 0) {
    if (today > "2027-01-24") return [];
    throw new Error("Sønderborg Christmas notice needs review");
  }
  if (heading.length !== 1) throw new Error("Danish timetable changed: Sønderborg Aktuelt heading not found exactly once");
  const paras = elementsAfterHeading($, heading[0], ["p"]).map(node => normalized($(node).text()));
  if (JSON.stringify(paras) !== JSON.stringify(sonderborgChristmasNotice)) {
    throw new Error("Sønderborg Christmas notice changed — re-review");
  }
  const exceptions = [];
  for (const day of ["2026-12-21", "2026-12-22", "2026-12-23"]) {
    exceptions.push({ from: day, to: day, kind: "swim", intervals: [{ start: 480, end: 1020 }] });
  }
  exceptions.push(...closedDays("2026-12-24", "2027-01-01"));
  exceptions.push({ from: "2027-01-24", to: "2027-01-24", kind: "swim", intervals: [] });
  return exceptions;
}

export function parseSonderborgPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-humlehoej-svoemmehal") throw new Error("Not a Humlehøj pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!pageText($).includes("Humlehøj")) throw new Error("Missing Humlehøj timetable page");
  const heading = exactlyOneHeading($, "Åbningstider for offentligheden");
  const nodes = elementsAfterHeading($, heading, ["p", "li"]);
  const week = Array(7).fill(null);
  let current = -1;
  let entryRuleSeen = false;
  for (const node of nodes) {
    const tag = node.tagName.toLowerCase();
    const text = normalized($(node).text());
    if (tag === "p") {
      if (entryRuleSeen) throw new Error("Danish timetable changed: unexpected text after the Sønderborg entry rule");
      const dayIndex = dkWeekdays.indexOf(text.toLowerCase());
      if (dayIndex >= 0) {
        if (week[dayIndex] !== null) throw new Error("Duplicate Sønderborg weekday");
        week[dayIndex] = [];
        current = dayIndex;
      } else if (text === sonderborgEntryRule) {
        entryRuleSeen = true;
      } else {
        throw new Error(`Sønderborg timetable changed: ${text}`);
      }
    } else {
      if (current < 0) throw new Error("Sønderborg timetable changed: hours before any weekday");
      if (text === "Lukket pga. foreningsaktiviteter") {
        if (current !== 0) throw new Error(`Sønderborg timetable changed: ${dkWeekdays[current]} is closed in the reviewed timetable but the page now lists a closure`);
        if (week[current].length > 0) throw new Error("Duplicate Sønderborg weekday");
      } else {
        const match = sonderborgSlotPattern.exec(text);
        if (!match) throw new Error(`Sønderborg timetable changed: ${text}`);
        if (current === 0) throw new Error("Danish timetable changed: mandag is closed in the reviewed timetable but the page now lists hours");
        week[current].push(interval(`${match[1]}.${match[2]}-${match[3]}.${match[4]}`));
      }
    }
  }
  if (!entryRuleSeen) throw new Error("Sønderborg entry rule needs review");
  if (week.includes(null)) throw new Error("Sønderborg timetable is incomplete");
  // From 1 Jan 2027 Wednesday gains the 06:00–07:45 morning swim the
  // other weekdays already have; the app picks the window by date
  // (programmeHours), so the two windows are one programme.
  const weekFromJanuary = week.map(slots => [...slots]);
  weekFromJanuary[2] = [{ start: 360, end: 465 }, ...week[2]];
  return {
    hours: [
      regularHours("Offentlig svømning", "swim", week, editionStart, "2026-12-31", source),
      regularHours("Offentlig svømning", "swim", weekFromJanuary, "2027-01-02", editionUntil, source),
    ],
    exceptions: sonderborgChristmasExceptions($, source),
  };
}

// --------------------------------------------------------------- Esbjerg
// Svømmestadion Danmark, Esbjerg. Source:
// https://svdk.dk/aabningstider-svdk/ (operator, raw HTML fetched
// 2026-12-09). Elementor page, <main> exists but the hours are NOT
// <p> lines: they are price-list items
// (.elementor-price-list-item, title + price spans) under the h3
// headings "Hverdage" and "Weekender og helligdage". Dated holiday
// lists follow under "Påskeugen", "Kr. Himmelfart", "Pinsen" and
// "Åbningstider jul"; the first three match the regular week + the
// weekend/holiday rule and are verified verbatim, the Jul list
// becomes dated exceptions where it differs from the regular week.
const esbjergHallWeek = [
  [{ start: 360, end: 1260 }], [{ start: 360, end: 1260 }], [{ start: 360, end: 1260 }], [{ start: 360, end: 1260 }],
  [{ start: 360, end: 1080 }], [{ start: 540, end: 1080 }], [{ start: 540, end: 1080 }],
];
const esbjergWaterOut = ({ start, end }) => ({ start, end: end - 20 });
const esbjergWeek = esbjergHallWeek.map(slots => slots.map(esbjergWaterOut));
const esbjergWaterOutText = "Man bliver kaldt op af bassinerne 20 minutter før lukketid.";
const esbjergHolidayClock = {
  "01-01": "11:00-18:00", "12-24": "06:00-13:00", "12-25": "09:00-18:00",
  "12-26": "09:00-18:00", "12-31": "06:00-13:00",
};

const esbjergRegularItems = [
  ["Mandag - torsdag", "kl. 06.00 - 21.00"],
  ["Fredag", "kl. 06.00 - 18.00"],
  ["Lørdage, søn- og helligdage", "kl. 09.00 - 18.00"],
];
const esbjergHolidayItems = {
  "Påskeugen": [
    ["Mandag", "kl. 06.00 - 21.00"], ["Tirsdag", "kl. 06.00 - 21.00"], ["Onsdag", "kl. 06.00 - 21.00"],
    ["Skærtorsdag", "kl. 09.00 - 18.00"], ["Langfredag", "kl. 09.00 - 18.00"], ["Lørdag", "kl. 09.00 - 18.00"],
    ["Påskedag", "kl. 09.00 - 18.00"], ["2. Påskedag", "kl. 09.00 - 18.00"],
  ],
  "Kr. Himmelfart": [["Torsdag", "kl. 09.00 - 18.00"], ["Fredag", "kl. 06.00 - 18.00"]],
  "Pinsen": [["Pinsedag", "kl. 09.00 - 18.00"], ["2. Pinsedag", "kl. 09.00 - 18.00"]],
  "Åbningstider jul": [
    ["23.12", "kl. 06.00 - 21.00"], ["24.12", "kl. 06.00 - 13.00"], ["25.12", "kl. 09.00 - 18.00"],
    ["26.12", "kl. 09.00 - 18.00"], ["27.12", "kl. 09.00 - 18.00"], ["28.12", "kl. 06.00 - 21.00"],
    ["29.12", "kl. 06.00 - 21.00"], ["30.12", "kl. 06.00 - 21.00"], ["31.12", "kl. 06.00 - 13.00"],
    ["01.01", "kl. 11.00 - 18.00"],
  ],
};

// Price-list items grouped by the heading (h1–h4) that precedes them
// in document order.
function esbjergPriceSections($) {
  const nodes = $("body h1, body h2, body h3, body h4, body .elementor-price-list-item").toArray();
  const sections = new Map();
  let current = null;
  for (const node of nodes) {
    const tag = node.tagName.toLowerCase();
    if (/^h[1-4]$/u.test(tag)) {
      current = normalized($(node).text());
      if (!sections.has(current)) sections.set(current, []);
    } else if (current) {
      sections.get(current).push([
        normalized($(node).find(".elementor-price-list-title").text()),
        normalized($(node).find(".elementor-price-list-price").text()),
      ]);
    }
  }
  return sections;
}

function expectEsbjergItems(sections, heading, expected) {
  const items = sections.get(heading);
  if (!items) throw new Error(`Esbjerg timetable changed: heading "${heading}" not found`);
  if (JSON.stringify(items) !== JSON.stringify(expected)) {
    throw new Error(`Esbjerg timetable changed: "${heading}" list does not match the reviewed timetable`);
  }
  return items;
}

export function parseEsbjergPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-svoemmestadion-danmark") throw new Error("Not a Svømmestadion pool");
  const $ = load(html);
  if (!pageText($).includes("Svømmestadion")) throw new Error("Missing Svømmestadion timetable page");
  const sections = esbjergPriceSections($);
  const weekdayItems = expectEsbjergItems(sections, "Hverdage", esbjergRegularItems.slice(0, 2));
  const weekendItems = expectEsbjergItems(sections, "Weekender og helligdage", esbjergRegularItems.slice(2));
  if (!sections.has("Vi har åben som normalt i Vinterferien og Efterårsferien")) {
    throw new Error("Esbjerg school-holiday note needs review");
  }
  if (weekdayItems.length !== 2 || weekendItems.length !== 1) throw new Error("Esbjerg timetable changed: unexpected regular hours");
  for (const [heading, expected] of Object.entries(esbjergHolidayItems)) {
    expectEsbjergItems(sections, heading, expected);
  }
  const texts = $("body p").toArray().map(node => normalized($(node).text()));
  if (texts.filter(text => text === esbjergWaterOutText).length !== 2) {
    throw new Error("Esbjerg pool water-out rule needs review");
  }
  // The visible list omits the year. Review the current page revision and
  // independently match its operator-owned current-year opening-hours clock.
  const revision = $("meta[property='article:modified_time']").map((_, node) => $(node).attr("content")).get();
  const dynamicRows = $("script:not([src])").toArray().flatMap(node =>
    [...$(node).text().matchAll(/holidays\[today\.year \+ '-(\d{2}-\d{2})'\] = '(\d{2}:\d{2}-\d{2}:\d{2})';/gu)]);
  if (revision.length !== 1 || revision[0] !== "2026-10-21T07:22:37+00:00" ||
      dynamicRows.length !== Object.keys(esbjergHolidayClock).length ||
      Object.entries(esbjergHolidayClock).some(([date, hours]) =>
        dynamicRows.filter(([, actualDate, actualHours]) => actualDate === date && actualHours === hours).length !== 1)) {
    throw new Error("Esbjerg Christmas/New Year edition needs review");
  }
  // The Jul list is dated: emit an exception for every day whose hours
  // differ from the regular week for that weekday.
  const exceptions = [];
  for (const [date, price] of sections.get("Åbningstider jul")) {
    const [day, month] = date.split(".");
    const iso = (month === "01" ? "2027-01-" : "2026-12-") + day;
    const weekday = (new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7;
    const slots = [esbjergWaterOut(interval(price.replace(/^kl\.\s*/u, "")))];
    if (JSON.stringify(slots) !== JSON.stringify(esbjergWeek[weekday])) {
      exceptions.push({ from: iso, to: iso, kind: "swim", intervals: slots });
    }
  }
  return {
    hours: [regularHours("Offentlig svømning", "swim", esbjergWeek, editionStart, editionUntil, source)],
    exceptions,
  };
}

// -------------------------------------------------------------- Hjørring
// Vandhuset, Hjørring Hallerne. Source:
// https://hjoerringhallerne.hjoerring.dk/vandhuset/aabningstider-and-priser
// (operator, raw HTML fetched 2026-12-09). No <main>: the full week
// is a table inside the "Almindelige Åbningstider" section — Thursday
// appears twice (06:00–20:00 + 20:00–22:00 Voksenaften, 16+), and
// the last row is "Søn- og helligdage" (Sunday hours; holidays
// follow Sunday hours — a rule, not dated exceptions). The
// "Åbningstider - Ferier & Helligdage" section on the same page is
// empty, so no holiday hours are published there. The morning-swim
// lines under the table are verified as cross-checks.
export function parseHjoerringPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-vandhuset-hjoerring") throw new Error("Not a Vandhuset pool");
  const $ = load(html);
  if (!pageText($).includes("Vandhuset")) throw new Error("Missing Vandhuset timetable page");
  const heading = exactlyOneHeading($, "Almindelige Åbningstider");
  const section = $(heading).closest(".section");
  const table = section.find("table").first();
  if (!table.length) throw new Error("Hjørring timetable changed: no table in the Almindelige Åbningstider section");
  const rows = $(table).find("tr").toArray();
  if (rows.length !== 8) throw new Error("Hjørring timetable changed: expected 8 weekday rows");
  const expectedDays = ["mandag", "tirsdag", "onsdag", "torsdag", "torsdag", "fredag", "lørdag", "søn- og helligdage"];
  const week = Array(7).fill(null);
  rows.forEach((row, position) => {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Hjørring timetable changed: unexpected hours row");
    const dayText = normalized($(cells[0]).text()).toLowerCase();
    if (dayText !== expectedDays[position]) {
      throw new Error(`Hjørring timetable changed: expected ${expectedDays[position]} row`);
    }
    const value = normalized($(cells[1]).text());
    const match = /^kl\.\s*(\d{2})\.(\d{2})\s*-\s*(\d{2})\.(\d{2})(?:\s+Voksenaften\* \(adgangskrav min\. 16 år\))?$/u.exec(value);
    if (!match) throw new Error(`Unexpected Hjørring swim hours: ${value}`);
    const [, sh, sm, eh, em] = match;
    const slot = { ...interval(`${sh}.${sm}-${eh}.${em}`) };
    // Thursday appears twice (daytime + Voksenaften); the last row is
    // "Søn- og helligdage", i.e. Sunday hours.
    const dayIndex = dayText === "søn- og helligdage" ? 6 : dkWeekdays.indexOf(dayText);
    if (value.includes("Voksenaften")) {
      slot.restricted = true;
      slot.note = "Voksenaften, min. 16 år";
    }
    if (week[dayIndex] === null) week[dayIndex] = [];
    week[dayIndex].push(slot);
  });
  if (week.includes(null)) throw new Error("Hjørring timetable is incomplete");
  // Cross-checks against the morning-swim lines under the table.
  const sectionText = normalized(section.text());
  for (const line of [
    "Morgensvømning mandag til torsdag kl. 06:00 - 08:00",
    "Fredag kl. 06:00 - 10:00",
    "Lørdag kl. 07:00 - 09:00",
  ]) {
    if (!sectionText.includes(line)) throw new Error("Hjørring morning swim does not match the reviewed timetable");
  }
  const morning = [[360, 480], [360, 480], [360, 480], [360, 480], [360, 600], [420, 540], null];
  for (let index = 0; index < 7; index += 1) {
    if (morning[index] && !week[index].some(slot => slot.start <= morning[index][0] && slot.end >= morning[index][1])) {
      throw new Error("Hjørring morning swim does not match the reviewed timetable");
    }
  }
  if (!week[3].some(slot => slot.start <= 1200 && slot.end >= 1320)) throw new Error("Hjørring Thursday adult evening missing");
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

// --------------------------------------------------------------- Viborg
// Viborg Svømmehal. Source:
// https://viborgsvoemmehal.viborg.dk/aabningstider-for-svoemmehallen-og-varmtvandsbassin/
// (operator, raw HTML fetched 2026-12-09). <main> exists, but the
// hours are a table, not <p> lines: the swim-hall table is the one
// whose header contains "Åbningstider Svømmehallen" (the page also
// carries a varmtvandsbassin availability table and an unlabelled
// compact summary table — neither is the swim timetable). The last
// row covers "Lørdag, søndag, helligdag og skoleferie" (Saturday and
// Sunday hours; holidays/school holidays follow them — a rule, not
// dated exceptions). The closure sentence on the page ("åbent alle
// årets dage, bortset fra den 24. 25. og 31. december samt den
// 1. januar") is verified verbatim and becomes the dated exceptions.
const viborgClosureSentence = "I Viborg Svømmehal har vi, som udgangspunkt, åbent alle årets dage, bortset fra den 24. 25. og 31. december samt den 1. januar.";
const viborgNotes = { 1: "OBS. Stillesvømning kl. 18.00-20.30", 2: "H2Onsdag kl. 17.00-20.30", 3: "OBS. Stillesvømning kl. 18.00-20.30" };

export function parseViborgPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-viborg-svoemmehal") throw new Error("Not a Viborg Svømmehal pool");
  const $ = load(html);
  if (!pageText($).includes("Viborg Svømmehal")) throw new Error("Missing Viborg Svømmehal timetable page");
  if (!pageText($).includes(viborgClosureSentence)) throw new Error("Viborg closure rule needs review");
  const tables = $("body table").toArray();
  const swimTables = tables.filter(table =>
    normalized($(table).find("tr").first().text()).includes("Åbningstider Svømmehallen"));
  if (swimTables.length !== 1) throw new Error("Viborg timetable changed: swim-hall table not found exactly once");
  const rows = $(swimTables[0]).find("tr").toArray();
  if (rows.length !== 7) throw new Error("Viborg timetable changed: expected a header row + 6 weekday rows");
  const week = Array(7).fill(null);
  rows.slice(1).forEach((row, position) => {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 3) throw new Error("Viborg timetable changed: unexpected hours row");
    const dayText = normalized($(cells[0]).text()).toLowerCase();
    const value = normalized($(cells[1]).text());
    const match = /^[Kk]l\.\s*(\d{2})\.(\d{2})-(\d{2})\.(\d{2})(?:\s*\((OBS\. Stillesvømning kl\. 18\.00-20\.30|H2Onsdag kl\. 17\.00-20\.30)\))?$/u.exec(value);
    if (!match) throw new Error(`Unexpected Viborg swim hours: ${value}`);
    const [, sh, sm, eh, em, note] = match;
    const slot = interval(`${sh}.${sm}-${eh}.${em}`);
    const days = position === 5 ? [5, 6] : [position];
    if (dayText !== (position === 5 ? "lørdag, søndag, helligdag og skoleferie" : dkWeekdays[position])) {
      throw new Error(`Viborg timetable changed: expected ${dkWeekdays[position]} row`);
    }
    if ((note ?? null) !== (viborgNotes[position] ?? null)) {
      throw new Error(`Viborg timetable changed: unexpected note on ${dkWeekdays[position]}`);
    }
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Viborg weekday");
      week[index] = [slot];
    }
  });
  if (week.includes(null)) throw new Error("Viborg timetable is incomplete");
  // Cross-check the unlabelled compact summary table on the same page:
  // it must agree with the detailed table on every day except Wednesday,
  // where it says 06-20 against the detailed table's 06.00-21.00 (see
  // header note — the detailed table wins; a corrected summary is also
  // accepted, any other divergence throws).
  const summaryTables = tables.filter(table => {
    const summaryRows = $(table).find("tr").toArray();
    return summaryRows.length === 7 && summaryRows.every((row, index) => {
      const cells = $(row).find("th, td").toArray();
      return cells.length === 2
        && normalized($(cells[0]).text()).toLowerCase() === dkWeekdays[index]
        && /^\d{1,2}-\d{1,2}$/u.test(normalized($(cells[1]).text()));
    });
  });
  if (summaryTables.length !== 1) throw new Error("Viborg timetable changed: summary table not found exactly once");
  $(summaryTables[0]).find("tr").toArray().forEach((row, index) => {
    const cells = $(row).find("th, td").toArray();
    const [sh, eh] = normalized($(cells[1]).text()).split("-").map(Number);
    const summary = [{ start: sh * 60, end: eh * 60 }];
    if (JSON.stringify(summary) === JSON.stringify(week[index])) return;
    if (index === 2 && sh === 6 && eh === 20) return; // known stale summary value, detailed table wins
    throw new Error("Viborg timetable changed: summary table disagrees with the detailed timetable");
  });
  // Operator: closed 24, 25, 31 Dec + 1 Jan.
  const exceptions = ["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]
    .map(day => ({ from: day, to: day, kind: "swim", intervals: [] }));
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions };
}
