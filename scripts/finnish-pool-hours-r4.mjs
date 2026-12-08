// Round-4 Finnish gap-fill pool adapters (2026-12-08/09).
// DRAFT: NOT wired into scripts/prepare-nordic-catalogue.mjs and NOT verified
// against live raw HTML on the Lenovo publisher. Strict, fail-closed: an
// exact exit rule, exactly 7 weekdays covered, dated exceptions only from an
// allow-list, a dated edition window. A changed page must throw, never
// publish wrong hours. See ../README.md for per-venue status.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before the window ends.
// Pool facts, contacts, amenities and spa are NOT returned here (except
// where noted). Those go via the reviewed seed.
//
// On merge, copy this file into scripts/ beside
// finnish-pool-hours-shared.mjs; the import below already uses the local
// path. The shared module in this directory is a verbatim copy of the
// round-3 file (same content, 2026-12-08) so this directory is
// self-contained; do not merge two copies into scripts/.
import { load } from "cheerio";
import {
  editionStart, editionUntil, finHolidayDays, finWeekdaysShort,
  normalized, asDate, weekdayOf, assertEdition, parseClock, parseInterval,
  parseDayGroup, hoursEntry, mainLines, requireText, checkWeekday,
  exceptionListForKind, applyOffset,
} from "./finnish-pool-hours-shared.mjs";

const weekIsFull = week => week.every(slots => slots !== null);

// Entry week from a hall week: each slot keeps its start, its end moves
// earlier by `offset` minutes.
const entryFrom = (week, offset) => week.map(slots => slots.map(({ start, end }) => ({ start, end: end - offset })));

// Require a regex to match in the page's lines joined with spaces, else fail
// closed. Used where the operator's line breaks split a dated record across
// elements (SaniFani Christmas list, Ikaalinen programme tables).
function requireJoined(lines, pattern, what) {
  if (!pattern.test(lines.join(" "))) throw new Error(`Finnish timetable changed: ${what}`);
}

// Whole normalised body text of a page (tables collapse to space-separated
// cell text). Used by the Ikaalinen parser, whose week lives in two tables
// with identical day labels.
function bodyText(html) {
  const $ = load(html);
  return normalized($("body").text());
}

// --- SaniFani, Kalajoki: sanifani.fi/
// Hall week Mon–Fri 14–20, Sat 10–20, Sun 10–18, plus Wednesday morning swim
// 7–9. Entry ends 60 min before close, swim ends 15 min before close.
// Public holidays (Vappu, Helatorstai, Independence Day, Epiphany) 10–18
// with no morning swim — in-window that is only 6.1, which the Christmas
// list also gives as 10–18, so the two sources agree. The Christmas list
// (front page, checked 2026-12-08) is the source for 23.12–6.1; 2–5.1 and
// 7–10.1 run the normal week. 11–17.1 is pool-only at the SAME hours, so no
// dated record is needed for it. Full closure 18.1–1.2.2027: dated records
// cover 18–31.1 (the edition window ends 31.1; 1.2 is outside it — note it).
// No demolition decision is published anywhere official; the operator is
// publishing hours through Feb 2027, so nothing about demolition is encoded.
export function saniFaniPoolUrl(id) {
  return id === "fi-kylpyla-sanifani"
    ? "https://sanifani.fi/"
    : undefined;
}
export function parseSaniFaniPool(html, source, id) {
  if (!saniFaniPoolUrl(id)) throw new Error(`Not a SaniFani pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Sisäänpääsy allasosastolle päättyy 1 tunti ennen sulkemisaikaa.", "SaniFani entry cutoff");
  requireText(lines, "Uintiaika päättyy 15 minuuttia ennen sulkemisaikaa.", "SaniFani swim exit rule");
  requireJoined(lines, /ke\s+23\.12\.2026\s+klo\s+14-20,\s*ei aamu-uintia/iu, "SaniFani 23.12");
  requireJoined(lines, /to\s+24\.12\.2026\s+klo\s+10-14/iu, "SaniFani 24.12");
  requireJoined(lines, /25\.-31\.12\.2026\s+klo\s+10-20,\s*ei aamu-uintia/iu, "SaniFani 25-31.12");
  requireJoined(lines, /pe\s+1\.1\.2027,\s*klo\s+10-18/iu, "SaniFani 1.1");
  requireJoined(lines, /loppiainen\s+ke\s+6\.1\.2027,\s*klo\s+10-18,\s*ei aamu-uintia/iu, "SaniFani 6.1");
  requireJoined(lines, /11\.-17\.1\.2027\s+vain uimahalli avoinna/iu, "SaniFani 11-17.1 pool-only");
  requireJoined(lines, /18\.1\.-1\.2\.2027\s+kylpylä-uimahallin täyssulku/iu, "SaniFani 18.1-1.2 closure");
  const joined = lines.join(" ");
  const weekMatch = /ma\s*[–—−-]\s*pe\s+14-20,\s*la\s+10-20,\s*su\s+10-18/iu.exec(joined);
  if (!weekMatch) throw new Error("SaniFani week not found");
  const morningMatch = /aamu-uinti\s+ke\s+7-9/iu.exec(joined);
  if (!morningMatch) throw new Error("SaniFani Wednesday morning swim not found");
  const weekday = [{ start: 840, end: 1200 }];
  const week = [weekday, weekday, [{ start: 420, end: 540 }, ...weekday], weekday, weekday, [{ start: 600, end: 1200 }], [{ start: 600, end: 1080 }]];
  week[2].sort((a, b) => a.start - b.start);
  if (!weekIsFull(week)) throw new Error("Incomplete SaniFani weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -15));
  const entryWeek = entryFrom(week, 60);
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  checkWeekday("su", "2027-01-31");
  const swimDated = new Map();
  swimDated.set("2026-12-23", [{ start: 840, end: 1185 }]);
  swimDated.set("2026-12-24", [{ start: 600, end: 825 }]);
  for (let day = 25; day <= 31; day += 1) swimDated.set(asDate(day, 12, 2026), [{ start: 600, end: 1185 }]);
  swimDated.set("2027-01-01", [{ start: 600, end: 1065 }]);
  swimDated.set("2027-01-06", [{ start: 600, end: 1065 }]);
  for (let day = 18; day <= 31; day += 1) swimDated.set(asDate(day, 1, 2027), []);
  const entryDated = new Map();
  entryDated.set("2026-12-23", [{ start: 840, end: 1140 }]);
  entryDated.set("2026-12-24", [{ start: 600, end: 780 }]);
  for (let day = 25; day <= 31; day += 1) entryDated.set(asDate(day, 12, 2026), [{ start: 600, end: 1140 }]);
  entryDated.set("2027-01-01", [{ start: 600, end: 1020 }]);
  entryDated.set("2027-01-06", [{ start: 600, end: 1020 }]);
  for (let day = 18; day <= 31; day += 1) entryDated.set(asDate(day, 1, 2027), []);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Sisäänpääsy", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Ikaalinen Vesitropiikki: ikaalinenspa.fi
// Two pages: the hours/price page (week table) and the Christmas programme
// page ("Joulu kylpylässä"). Week Mon–Sat 8–21, Sun 8–19; pools −30,
// entry −60. The week lives in TWO tables with identical day labels
// (Vesitropiikki first, Saunamaailma Utu second), so the parser collects
// all day/time matches in page order and requires exactly 14: the first 7
// must be the Vesitropiikki week, the last 7 the Utu week (a drift guard).
// The "Poikkeukset aukioloajoissa" heading on the hours page carries no text
// — its image is a decorative photo, verified visually 2026-12-08 — so the
// Christmas hours come ONLY from the programme page: 24.12 8–20, 25.12 8–21,
// 26.12 8–21 (programme times read as hall hours; swim −30 / entry −60
// applied). 23.12, 31.12, 1.1 and 6.1 are NOT published anywhere (the New
// Year page says "Lisätietoa vuoden 2026 uudenvuoden bileistä tulossa
// myöhemmin!") and are emitted as unconfirmed. The week/time wordings below
// reproduce the 2026-12-08 research notes, not byte-exact page text —
// Lenovo must confirm the raw HTML.
export function ikaalinenPoolUrl(id) {
  return id === "fi-ikaalisten-kylpyla"
    ? "https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto"
    : undefined;
}
export const ikaalinenChristmasUrl = "https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa";
const ikaalinenDayPattern = /((?:ma|ti|ke|to|pe|la|su)\s*\/\s*(?:mon|tue|wed|thu|fri|sat|sun))\s*(\d{1,2}:\d{2}\s*-\s*\d{1,2}:\d{2})/giu;
function parseIkaalinenWeek(text, what) {
  const matches = [...text.matchAll(ikaalinenDayPattern)];
  if (matches.length !== 14) throw new Error(`Ikaalinen week tables changed: ${matches.length} day rows`);
  const rows = matches.map(match => [match[1].slice(0, 2).toLowerCase(), parseInterval(match[2])]);
  const expectedVesi = [["ma", 480, 1260], ["ti", 480, 1260], ["ke", 480, 1260], ["to", 480, 1260], ["pe", 480, 1260], ["la", 480, 1260], ["su", 480, 1140]];
  const expectedUtu = [["ma", 720, 1230], ["ti", 720, 1230], ["ke", 720, 1230], ["to", 720, 1230], ["pe", 720, 1230], ["la", 720, 1230], ["su", 720, 1110]];
  for (const [index, [day, start, end]] of expectedVesi.entries()) {
    const [gotDay, gotSlot] = rows[index];
    if (gotDay !== day || gotSlot.start !== start || gotSlot.end !== end) throw new Error(`Ikaalinen Vesitropiikki week changed: ${gotDay}`);
  }
  for (const [index, [day, start, end]] of expectedUtu.entries()) {
    const [gotDay, gotSlot] = rows[7 + index];
    if (gotDay !== day || gotSlot.start !== start || gotSlot.end !== end) throw new Error(`Ikaalinen Saunamaailma week changed: ${gotDay}`);
  }
  const week = Array(7).fill(null);
  for (let index = 0; index < 7; index += 1) week[index] = [rows[index][1]];
  if (!weekIsFull(week)) throw new Error(`Incomplete ${what} weekday timetable`);
  return week;
}
export function parseIkaalinenPool(html, programmeHtml, source, id) {
  if (!ikaalinenPoolUrl(id)) throw new Error(`Not an Ikaalinen pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Altaista tulee poistua 30 min", "Ikaalinen swim exit rule");
  requireText(lines, "Sisäänpääsy kylpylään tuntia ennen sulkemista.", "Ikaalinen entry cutoff");
  const week = parseIkaalinenWeek(bodyText(html), "Ikaalinen hours");
  const programme = bodyText(programmeHtml);
  if (!/jouluaatto\s+24\.12\.[\s\S]{0,200}?vesitropiikki\s*8:00-20:00/iu.test(programme)) throw new Error("Ikaalinen 24.12 programme row not found");
  if (!/joulupäivä\s+25\.12\.[\s\S]{0,200}?vesitropiikki\s*8:00-21:00/iu.test(programme)) throw new Error("Ikaalinen 25.12 programme row not found");
  if (!/tapaninpäivä\s+26\.12\.[\s\S]{0,200}?vesitropiikki\s*8:00-21:00/iu.test(programme)) throw new Error("Ikaalinen 26.12 programme row not found");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = entryFrom(week, 60);
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  const swimDated = new Map();
  swimDated.set("2026-12-24", [{ start: 480, end: 1170 }]);
  swimDated.set("2026-12-25", [{ start: 480, end: 1230 }]);
  swimDated.set("2026-12-26", [{ start: 480, end: 1230 }]);
  const entryDated = new Map();
  entryDated.set("2026-12-24", [{ start: 480, end: 1140 }]);
  entryDated.set("2026-12-25", [{ start: 480, end: 1200 }]);
  entryDated.set("2026-12-26", [{ start: 480, end: 1200 }]);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Sisäänpääsy", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Kinnula Heikinhalli (round 4): supersedes the round-3 parser.
// Same week + Christmas list as round 3, plus the even-Saturday fix: Saturday
// is open on EVEN weeks only (10–18). The round-3 parser forced Saturday
// closed in the week and only the dated 26.12 record re-opened it, wrongly
// closing the even Saturdays 12.12, 16.1 and 30.1. (Round 3's README also
// wrongly named 9.1 and 23.1: those are ISO weeks 1 and 3 — odd — so they
// are correctly closed.) The even Saturdays in this edition window are
// 12.12 (week 50), 26.12 (week 52, already in the Christmas list), 16.1
// (week 2) and 30.1 (week 4); 2.1 is week 53 (odd, closed). The page lists
// only the autumn even weeks in parentheses (44, 46, 48, 50), but the rule
// is stated generally ("Parillisina viikkoina") and the 26.12 listing (week
// 52) corroborates that it extends past week 50. No pool-early-close rule
// was found on the page; the printed hours are encoded as-is — Lenovo must
// confirm whether they are hall or swim hours. The Christmas list as crawled
// ends at 30.12; 31.12/1.1/6.1 are NOT on it and are emitted as unconfirmed
// (the list may be non-exhaustive — do not infer closures).
export function kinnulaR4PoolUrl(id) {
  return id === "fi-uimahalli-heikinhalli"
    ? "https://www.kinnula.fi/vapaa-aikapalvelut/liikuntapalvelut/uimahalli/aukioloajat.html"
    : undefined;
}
export function parseKinnulaR4Pool(html, source, id) {
  if (!kinnulaR4PoolUrl(id)) throw new Error(`Not a Kinnula pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "JOULUN JA VUODENVAIHTEEN AUKIOLOAJAT", "Kinnula Christmas heading");
  requireText(lines, "Parillisina viikkoina (Vko 44, 46, 48, 50)", "Kinnula even-week rule");
  requireText(lines, "Lauantai 10.00-18.00", "Kinnula Saturday hours");
  requireText(lines, "21.12.2026 14.00-20.00", "Kinnula 21.12");
  requireText(lines, "22.12.2026 14.00-20.00", "Kinnula 22.12");
  requireText(lines, "26.12.2026 10.00-18.00", "Kinnula 26.12");
  requireText(lines, "28.12.2026 14.00-20.00", "Kinnula 28.12");
  requireText(lines, "29.12.2026 14.00-20.00", "Kinnula 29.12");
  requireText(lines, "30.12.2026 14.00-20.00", "Kinnula 30.12");
  // The live page uses LONG weekday names ("Tiistai klo 18.00-20.00 ..."),
  // unlike the short forms the round-3 fixture used. The Tuesday line also
  // carries a parenthetical citizens'-college session (14.00–17.30) — only
  // the FIRST interval on the line is the public session (18–20). The
  // Christmas-list lines ("Maanantai 21.12.2026 ...") carry a date where an
  // interval is expected, so they never match here. The even-week line does
  // not start with a weekday name, so Saturday stays unfilled and is forced
  // closed below — it opens only on even weeks, via dated records.
  const longDays = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s+(?:klo\s+)?(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)/iu.exec(line);
    if (!match) continue;
    const index = longDays.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Kinnula hours weekday");
    week[index] = [parseInterval(match[2])];
  }
  // Monday and Sunday are unmentioned on the page (closed); Saturday is
  // forced closed in the week — it opens only on even weeks, via dated
  // records below.
  if (week[0] === null) week[0] = [];
  if (week[6] === null) week[6] = [];
  week[5] = [];
  if (!weekIsFull(week)) throw new Error("Incomplete Kinnula hours weekday timetable");
  checkWeekday("ma", "2026-12-21");
  checkWeekday("ti", "2026-12-22");
  checkWeekday("la", "2026-12-26");
  checkWeekday("ma", "2026-12-28");
  checkWeekday("ti", "2026-12-29");
  checkWeekday("ke", "2026-12-30");
  checkWeekday("la", "2026-12-12");
  checkWeekday("la", "2027-01-16");
  checkWeekday("la", "2027-01-30");
  const dated = new Map();
  dated.set("2026-12-12", [{ start: 600, end: 1080 }]);
  dated.set("2026-12-21", [{ start: 840, end: 1200 }]);
  dated.set("2026-12-22", [{ start: 840, end: 1200 }]);
  dated.set("2026-12-26", [{ start: 600, end: 1080 }]);
  dated.set("2026-12-28", [{ start: 840, end: 1200 }]);
  dated.set("2026-12-29", [{ start: 840, end: 1200 }]);
  dated.set("2026-12-30", [{ start: 840, end: 1200 }]);
  dated.set("2027-01-16", [{ start: 600, end: 1080 }]);
  dated.set("2027-01-30", [{ start: 600, end: 1080 }]);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// --- Rautalampi (round 4): supersedes the round-3 parser.
// Same public-sessions week and Christmas break 23.12.2026–3.1.2027 as round
// 3, plus 6.1 CLOSED: the round-3 conflict (break-ends-3.1 derivation =
// normal Tuesday vs the hall's "public holidays closed" rule) is resolved by
// the current season poster (1.9.26–16.4.27, image on the municipal page),
// which states "Juhlapyhinä uimahalli on suljettu." The poster text was read
// visually 2026-12-08; the transcription is in
// tests/fixtures/rautalampi-poster-2026-27.txt. The parser guards on the
// poster's image filename in the page HTML, so a replaced poster throws
// instead of publishing the 6.1 closure from a stale image. The pool-length
// conflict (municipal page 8 m vs LIPAS 16.6 m) and the pool temperature are
// still unknown — seed facts, not hours. The address conflict is resolved
// for the seed: Koulutie 14 wins (catalogue, municipal tourism PDF, Matti
// Lohen koulu); the poster alone says Koulutie 16.
export function rautalampiR4PoolUrl(id) {
  return id === "fi-rautalammin-uimahalli"
    ? "https://www.rautalampi.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/"
    : undefined;
}
export function parseRautalampiR4Pool(html, source, id) {
  if (!rautalampiR4PoolUrl(id)) throw new Error(`Not a Rautalampi pool: ${id}`);
  assertEdition(source);
  if (!html.includes("Uimahallin-aukioloajat-26-27")) throw new Error("Rautalampi season poster changed: Uimahallin-aukioloajat-26-27");
  const lines = mainLines(html);
  requireText(lines, "joulutauolla 23.12.2026-3.1.2027", "Rautalampi Christmas break");
  requireText(lines, "vesijuoksu", "Rautalampi Tuesday fitness swim");
  requireText(lines, "kansalaisopisto", "Rautalampi Thursday water gym");
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.", "Rautalampi swim exit rule");
  const hall = Array(7).fill(null);
  for (const line of lines) {
    const match = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?)*)\s+(.+)$/iu.exec(line);
    if (!match) continue;
    const rest = normalized(match[2]).replace(/\*/gu, "");
    let slots;
    if (/^suljettu$/iu.test(rest)) slots = [];
    else slots = rest.split(/\s+ja\s+/iu).map(part => parseInterval(part));
    for (const index of parseDayGroup(match[1])) {
      if (hall[index] !== null) throw new Error("Duplicate Rautalampi hours weekday");
      hall[index] = slots;
    }
  }
  hall[5] = hall[5] ?? [];
  hall[6] = hall[6] ?? [];
  if (!weekIsFull(hall)) throw new Error("Incomplete Rautalampi weekday timetable");
  const swimWeek = hall.map(slots => applyOffset(slots, -30));
  swimWeek[1] = [{ start: 1050, end: 1170 }];
  swimWeek[3] = [];
  checkWeekday("ke", "2026-12-23");
  checkWeekday("su", "2027-01-03");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map();
  for (let day = 23; day <= 31; day += 1) dated.set(asDate(day, 12, 2026), []);
  for (let day = 1; day <= 3; day += 1) dated.set(asDate(day, 1, 2027), []);
  dated.set("2027-01-06", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}
