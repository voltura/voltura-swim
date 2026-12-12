// Round-3 Finnish gap-fill pool adapters (2026-12-08/09).
// Status 2026-12-09: 7 venues in this file are WIRED via scripts/finnish-pool-hours-registry.mjs
// (Rauma, Virkku, Teuva, Raahe, Kunnonpaikka, VesiVelho, Suolahti); the rest in this file are NOT wired —
// see the registry for the wired list. Live raw-HTML validation on Lenovo
// is still outstanding. Strict, fail-closed: an
// exact exit rule, exactly 7 weekdays covered, dated exceptions only from an
// allow-list, a dated edition window. A changed page must throw, never
// publish wrong hours. See ../README.md for per-venue status.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before the window ends.
// (Kuhmo moved to round 5; Kinnula and Rautalampi moved to round 4 — their
// round-3 parsers were deleted 2026-12-09, see the round-3 registry.)
// Pool facts, contacts, amenities and spa are NOT returned here (except
// where noted). Those go via the reviewed seed.
//
// On merge, copy this file into scripts/ beside
// finnish-pool-hours-shared.mjs; the import below already uses the local
// path. The shared module in this directory is a verbatim copy of the
// round-2 file (same content, 2026-12-08) so this directory is
// self-contained; do not merge two copies into scripts/.
import {
  editionStart, editionUntil, finHolidayDays, finWeekdaysLong,
  normalized, asDate, weekdayOf, assertEdition, parseClock, parseInterval,
  parseDayGroup, hoursEntry, mainLines, findTable, findFirstTable,
  requireText, checkWeekday, exceptionListForKind, applyOffset,
} from "./finnish-pool-hours-shared.mjs";

const weekIsFull = week => week.every(slots => slots !== null);

// Long Finnish weekday names ("maanantai".."sunnuntai"), comma lists and
// "ja" groups, → day indices 0–6. Throws on an unknown token.
function parseLongDayGroup(value) {
  const days = [];
  for (const token of value.toLowerCase().split(/[\s,]+/u).filter(Boolean)) {
    if (token === "ja") continue;
    const index = finWeekdaysLong.indexOf(token);
    if (index < 0) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
    days.push(index);
  }
  if (!days.length || new Set(days).size !== days.length) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
  return days;
}

// Entry week from a hall week: each slot keeps its start, its end moves
// earlier by `offset` minutes. (The round-2 pattern took the first slot's
// start for every slot, which is only correct for single-slot days —
// Virkku has two-slot Wednesdays and Fridays.)
const entryFrom = (week, offset) => week.map(slots => slots.map(({ start, end }) => ({ start, end: end - offset })));

// Weekday lines: "Ma 6–21", "Ma, ti, to 13–20", "Ti-pe 15–20", "Ke 7–9 ja
// 13–20", "Su suljettu". The interval part may hold two intervals joined by
// "ja". `force` overrides a parsed day (used by Kinnula: the even-week
// Saturday cannot be represented in a 7-day week, so Saturday is forced
// closed and only the dated 26.12 record re-opens it). `defaults` fills days
// the page leaves unmentioned. Throws on a duplicate or an incomplete week.
function parseWeekdayLines(lines, what, { force = {}, defaults = {} } = {}) {
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su)(?:\s*[–—−-]\s*(?:ma|ti|ke|to|pe|la|su))?)*)\s+(.+)$/iu.exec(line);
    if (!match) continue;
    const rest = normalized(match[2]).replace(/\*/gu, "").replace(/^klo\s+/iu, "");
    let slots;
    if (/^suljettu$/iu.test(rest)) slots = [];
    else slots = rest.split(/\s+ja\s+/iu).map(part => parseInterval(part));
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error(`Duplicate ${what} weekday`);
      week[index] = slots;
    }
  }
  for (const [index, slots] of Object.entries(force)) week[+index] = slots;
  for (const [index, slots] of Object.entries(defaults)) if (week[+index] === null) week[+index] = slots;
  if (!weekIsFull(week)) throw new Error(`Incomplete ${what} weekday timetable`);
  return week;
}

// --- Rauma: rauma.fi …/karin-kampuksen-uimahalli/
// Validated against live raw HTML 2026-12-09: the week uses long day names
// with "kello" ("Maanantai kello 6–21"), scoped to the block under
// "Aukioloajat" (later instructor lines reuse the same shape), the exit
// rule is one combined sentence, and the exceptions are long-form dated
// lines ("Keskiviikko 23.12.26 auki kello 10-16"). Swim ends 30 min before
// close, kassa 60 min before close. The 2027 dates on the page (26.3, 29.3,
// 30.4, 1.5, 6.5, 24–27.6) are outside the edition window and are NOT
// encoded (parsed for shape only).
export function raumaPoolUrl(id) {
  return id === "fi-rauman-uimahalli"
    ? "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/"
    : undefined;
}
export function parseRaumaPool(html, source, id) {
  if (!raumaPoolUrl(id)) throw new Error(`Not a Rauma pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uimahallin kassa menee kiinni tunti ennen sulkemisaikaa ja uintiaika päättyy puoli tuntia ennen sulkemisaikaa.", "Rauma exit rule");
  const head = lines.findIndex(line => line.toLowerCase() === "aukioloajat");
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase() === "poikkeavat aukioloajat:");
  if (head < 0 || tail < 0) throw new Error("Rauma hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, tail)) {
    const match = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s+kello\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const index = finWeekdaysLong.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Rauma weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Rauma weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = entryFrom(week, 60);
  const openPattern = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s+(\d{1,2})\.(\d{1,2})\.(?:(\d{2}))?\s+auki kello (\d{1,2}(?:[.:]\d{2})?)-(\d{1,2}(?:[.:]\d{2})?)$/iu;
  const closedPattern = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s+(\d{1,2})\.(\d{1,2})\.(?:(\d{2}))?\s+suljettu$/iu;
  const swimDated = new Map();
  const entryDated = new Map();
  let seen = 0;
  for (const line of lines.slice(tail + 1)) {
    let match = openPattern.exec(line);
    if (match) {
      const [, dayName, d, m, yy, start, end] = match;
      const year = yy ? 2000 + +yy : (+m >= 9 ? 2026 : 2027);
      const iso = asDate(d, m, year);
      if (finWeekdaysLong.indexOf(dayName.toLowerCase()) !== weekdayOf(iso)) throw new Error(`Rauma exception weekday mismatch: ${line}`);
      seen += 1;
      if (iso < editionStart || iso > editionUntil) continue;
      const hall = [{ start: parseClock(start), end: parseClock(end) }];
      swimDated.set(iso, applyOffset(hall, -30));
      entryDated.set(iso, [{ start: hall[0].start, end: hall[0].end - 60 }]);
      continue;
    }
    match = closedPattern.exec(line);
    if (match) {
      const [, dayName, d, m, yy] = match;
      const year = yy ? 2000 + +yy : (+m >= 9 ? 2026 : 2027);
      const iso = asDate(d, m, year);
      if (finWeekdaysLong.indexOf(dayName.toLowerCase()) !== weekdayOf(iso)) throw new Error(`Rauma exception weekday mismatch: ${line}`);
      seen += 1;
      if (iso < editionStart || iso > editionUntil) continue;
      swimDated.set(iso, []);
      entryDated.set(iso, []);
      continue;
    }
    break;
  }
  if (seen !== 17) throw new Error("Rauma exceptions block changed");
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Virkku, Kauhajoki: virkku.fi
// Validated against live raw HTML 2026-12-09: the week is under
// "Uimalan aukioloajat 28.9.2026 – 30.4.2027" with long day names and two
// intervals on Wed/Fri ("Keskiviikko klo 7.00-9.00, klo 13.00-20.00"),
// Sunday closed; the service-point and gym blocks below it must NOT be
// read as pool hours. Pool −30, showers −15, ticket sales end −60.
// The page states NO holiday-eve rule and publishes NO Christmas/New Year
// schedule — 23/24/25/26/31.12, 1.1 and 6.1 are unconfirmed, NOT early
// closes. (An earlier draft encoded 31.12/5.1 18:00 closes from a
// "Pyhäpäivien aattona" sentence that is on the Ylivieska page, not this
// one; that was wrong and is removed here.)
export function virkkuPoolUrl(id) {
  return id === "fi-virkistysuimala-virkku"
    ? "https://www.virkku.fi/"
    : undefined;
}
export function parseVirkkuPool(html, source, id) {
  if (!virkkuPoolUrl(id)) throw new Error(`Not a Virkku pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Allastilat suljetaan 30 minuuttia ennen ja pesutiloista tulee poistua 15 minuuttia ennen sulkemisaikaa.", "Virkku swim exit rule");
  requireText(lines, "Uimalan lipunmyynti suljetaan tuntia ennen uimalan sulkemisaikaa.", "Virkku entry cutoff");
  requireText(lines, "Virkun kaikki tilat suljettu to 17.12.-pe 18.12. käyttövesiputkiston saneeraustyön vuoksi!", "Virkku renovation closure");
  const head = lines.findIndex(line => line.toLowerCase().startsWith("uimalan aukioloajat"));
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase().startsWith("palvelupisteen ja kahvion aukioloajat"));
  if (head < 0 || tail < 0) throw new Error("Virkku hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, tail)) {
    const match = /^((?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)(?:\s*,\s*(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))*(?:\s+ja\s+(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))?)\s+klo\s+(.+)$/iu.exec(line)
      ?? /^((?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)(?:\s*,\s*(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))*(?:\s+ja\s+(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))?)\s+(suljettu)$/iu.exec(line);
    if (!match) continue;
    const slots = match[2].toLowerCase() === "suljettu"
      ? []
      : match[2].split(/,\s*klo\s+/u).map(part => parseInterval(part));
    for (const index of parseLongDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Virkku weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Virkku weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = entryFrom(week, 60);
  checkWeekday("to", "2026-12-17");
  checkWeekday("pe", "2026-12-18");
  const dated = new Map();
  dated.set("2026-12-17", []);
  dated.set("2026-12-18", []);
  const entryDated = new Map();
  entryDated.set("2026-12-17", []);
  entryDated.set("2026-12-18", []);
  const exceptions = [
    ...exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Teuva: teuva.fi …/uimahalli-ja-kuntosali/
// Validated against live raw HTML 2026-12-09: the pool hours are a
// <p> of "<strong>Day</strong><br>" lines (NOT a table) — "Tiistai" /
// "klo 13–15 Eläk./aik./sop.as. uintivuoro" / "klo 15–20 Yleinen
// uintiaika", …; the 13–15 session is seniors/adults/contract only, so
// the public swim week is Tue–Fri 15–20, Sat 11–17, Mon/Sun closed.
// Pool −30. The table showing Wed 13–17:30 is the gym table, not the
// pool — it is never read. Dated records come from the Christmas image
// transcription (tests/fixtures/teuva-christmas-2026.txt, read visually
// 2026-12-08); the parser requires the poster filename in the raw HTML
// so a replaced poster throws.
export function teuvaPoolUrl(id) {
  return id === "fi-teuvan-uimahalli"
    ? "https://teuva.fi/vapaa-aika-ja-matkailu/uimahalli-ja-kuntosali/"
    : undefined;
}
export function parseTeuvaPool(html, source, id) {
  if (!teuvaPoolUrl(id)) throw new Error(`Not a Teuva pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Huom! Allastilat suljetaan 30 min ennen sulkemisaikaa.", "Teuva swim exit rule");
  if (!html.includes("Uimahalli-joulukuu-tammikuun-alku-840x594.png")) throw new Error("Teuva Christmas poster changed");
  const head = lines.findIndex(line => line.toLowerCase().startsWith("joulukuu ja tammikuun alun poikkeavat aukioloajat"));
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase().startsWith("huom! allastilat suljetaan"));
  if (head < 0 || tail < 0) throw new Error("Teuva hours block changed");
  // The <summary> text runs straight into the first day ("…aukioloajat:Maanantai").
  const headSuffix = lines[head].slice("Joulukuu ja tammikuun alun poikkeavat aukioloajat:".length);
  const week = Array(7).fill(null);
  let current = -1;
  for (const line of [headSuffix, ...lines.slice(head + 1, tail)]) {
    const dayIndex = finWeekdaysLong.indexOf(line.toLowerCase());
    if (dayIndex >= 0) {
      if (week[dayIndex] !== null) throw new Error("Duplicate Teuva weekday");
      week[dayIndex] = [];
      current = dayIndex;
      continue;
    }
    if (current < 0) throw new Error("Teuva hours changed");
    if (line.toLowerCase() === "suljettu") continue;
    const publicMatch = /^klo\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)\s+yleinen uintiaika$/iu.exec(line);
    if (publicMatch) {
      const slot = parseInterval(publicMatch[1]);
      week[current] = [{ start: slot.start, end: slot.end - 30 }];
      continue;
    }
    if (/^klo\s+\d/iu.test(line)) continue; // restricted sessions (seniors/contract)
    throw new Error(`Teuva hours changed: ${line}`);
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Teuva weekday timetable");
  checkWeekday("ma", "2026-12-21");
  checkWeekday("ma", "2027-01-04");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map();
  for (let day = 21; day <= 31; day += 1) dated.set(asDate(day, 12, 2026), []);
  for (let day = 1; day <= 4; day += 1) dated.set(asDate(day, 1, 2027), []);
  dated.set("2027-01-05", [{ start: 900, end: 1050 }]);
  dated.set("2027-01-06", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// --- Raahe Vesipekka: liikkuvaraahe.fi …/kuntokeidas-vesipekka
// Validated against live raw HTML 2026-12-09: the week lines carry "klo"
// ("ma klo 6.15-21.00") and the guards read "Lipunmyynti suljetaan tuntia
// aikaisemmin." / "Allasosasto suljetaan puoli tuntia aikaisemmin."
// Week; ticket −60, pool −30. The 5.1 conflict is resolved for the venue
// page: 5.1 loppiaisaatto 7:45–16:00 (the central hours page says 7:45–18:00
// — the venue page wins). The venue page's exception list has entries
// outside the window (25.3–6.5, 27.5–30.5, 24.6–27.6, 5.11, 6.11) —
// nothing beyond 6.1 is encoded.
export function raahePoolUrl(id) {
  return id === "fi-kuntokeidas-vesipekka"
    ? "https://www.liikkuvaraahe.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka"
    : undefined;
}
export function parseRaahePool(html, source, id) {
  if (!raahePoolUrl(id)) throw new Error(`Not a Raahe pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  const explicitYears = lines.includes("Poikkeusaukioloajat");
  if (!explicitYears) requireText(lines, "Poikkeusaukioloajat kaudella 2026", "Raahe exceptions heading");
  requireText(lines, "Lipunmyynti suljetaan tuntia aikaisemmin.", "Raahe entry cutoff");
  requireText(lines, "Allasosasto suljetaan puoli tuntia aikaisemmin.", "Raahe swim exit rule");
  // The new page lists January before December and prints the year on every row.
  const expected = new Set([
    "5.12.2026 itsenäisyyspäivän aatto klo 10.00-16.00", "6.12.2026 itsenäisyyspäivä SULJETTU",
    "23.12.2026 jouluaatonaatto klo 7.45-16.00", "24.-26.12.2026 joulu SULJETTU",
    "31.12.2026 uudenvuodenaatto klo 7.45-16.00", "1.1.2027 uudenvuodenpäivä SULJETTU",
    "5.1.2027 loppiaisaatto klo 7.45-16.00", "6.1.2027 loppiainen SULJETTU",
  ].map(line => explicitYears ? line : line.replace(/202[67] /u, " ")));
  for (const line of lines) {
    if (/^\d+\.(?:[-–]\d+\.)?(?:1|12)\./u.test(line) && !expected.delete(line))
      throw new Error("Unreviewed Raahe winter timetable");
  }
  if (expected.size) throw new Error("Incomplete Raahe winter timetable");
  const week = parseWeekdayLines(lines, "Raahe hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = entryFrom(week, 60);
  checkWeekday("la", "2026-12-05");
  checkWeekday("su", "2026-12-06");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  const swimDated = new Map();
  swimDated.set("2026-12-05", [{ start: 600, end: 930 }]);
  swimDated.set("2026-12-06", []);
  swimDated.set("2026-12-23", [{ start: 465, end: 930 }]);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", []);
  swimDated.set("2026-12-31", [{ start: 465, end: 930 }]);
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-05", [{ start: 465, end: 930 }]);
  swimDated.set("2027-01-06", []);
  const entryDated = new Map();
  entryDated.set("2026-12-05", [{ start: 600, end: 900 }]);
  entryDated.set("2026-12-06", []);
  entryDated.set("2026-12-23", [{ start: 465, end: 900 }]);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", []);
  entryDated.set("2026-12-31", [{ start: 465, end: 900 }]);
  entryDated.set("2027-01-01", []);
  entryDated.set("2027-01-05", [{ start: 465, end: 900 }]);
  entryDated.set("2027-01-06", []);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Kunnonpaikka: kunnonpaikka.com …/info/aukioloajat/
// Validated against live raw HTML 2026-12-09: the spa week is table 0
// (ma–to 7:00–20:30, pe 7:00–21:30, la 8:00–20:30, su 8:00–19:30);
// no pool-early-close rule was found on the page, so the spa hours are
// encoded as printed — Lenovo must confirm whether they are hall or swim
// hours. Since 2026-12-11 the page publishes a full Christmas/New Year
// programme "Joulun ja vuodenvaihteen aukioloajat 21.12.2026–10.1.2027"
// with a Kylpylä range list; every range line is anchored in order so any
// edit throws. This makes 31.12, 1.1 and 6.1 explicit (8:00–19:30) and
// 8.1 shorter than a regular Friday, 9.1/10.1 longer than usual. Dates equal to the regular
// week stay weekly, except 23.12 which is dated because it is verified.
export function kunnonpaikkaPoolUrl(id) {
  return id === "fi-kylpylahotelli-kunnonpaikka"
    ? "https://kunnonpaikka.com/info/aukioloajat/"
    : undefined;
}
export function parseKunnonpaikkaPool(html, source, id) {
  if (!kunnonpaikkaPoolUrl(id)) throw new Error(`Not a Kunnonpaikka pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Joulun ja vuodenvaihteen aukioloajat 21.12.2026–10.1.2027", "Kunnonpaikka Christmas heading");
  // The Kylpylä range lines are the only swim programme in the holiday
  // block; reception/restaurant/kitchen/breakfast ranges follow and are
  // not swim. Anchor every range in order after the Kylpylä heading.
  const holidayRanges = [
    "21.–23.12. 7:00–20:30", "24.12. 8:00–17:30", "25.–27.12. 8:00–19:30",
    "28.–30.12. 7:00–20:30", "31.12.–1.1. 8:00–19:30", "2.1. 8:00–20:30",
    "3.1. 8:00–19:30", "4.–5.1. 7:00–20:30", "6.1. 8:00–19:30",
    "7.–8.1. 7:00–20:30", "9.1. 8:00–21:30", "10.1. 8:00–20:30",
  ];
  const holidayAt = lines.indexOf(holidayRanges[0]);
  if (holidayAt < 1 || lines[holidayAt - 1] !== "Kylpylä" ||
      holidayRanges.some((range, index) => lines[holidayAt + index] !== range))
    throw new Error("Finnish timetable changed: Kunnonpaikka Christmas spa hours");
  // First match in document order: the page repeats this table in the
  // footer (same hours); findTable would see two "ma–to" tables and throw.
  const rows = findFirstTable(html, cell => cell.toLowerCase() === "ma–to", "Kunnonpaikka hours");
  const week = Array(7).fill(null);
  for (const row of rows) {
    if (!row[0]) continue;
    const slots = [parseInterval(row[1] ?? "")];
    for (const index of parseDayGroup(row[0])) {
      if (week[index] !== null) throw new Error("Duplicate Kunnonpaikka weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Kunnonpaikka weekday timetable");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  checkWeekday("pe", "2027-01-08");
  checkWeekday("la", "2027-01-09");
  checkWeekday("su", "2027-01-10");
  const dated = new Map();
  dated.set("2026-12-23", [{ start: 420, end: 1230 }]);
  dated.set("2026-12-24", [{ start: 480, end: 1050 }]);
  dated.set("2026-12-25", [{ start: 480, end: 1170 }]);
  dated.set("2026-12-26", [{ start: 480, end: 1170 }]);
  dated.set("2026-12-31", [{ start: 480, end: 1170 }]);
  dated.set("2027-01-01", [{ start: 480, end: 1170 }]);
  dated.set("2027-01-06", [{ start: 480, end: 1170 }]);
  dated.set("2027-01-08", [{ start: 420, end: 1230 }]);
  dated.set("2027-01-09", [{ start: 480, end: 1290 }]);
  dated.set("2027-01-10", [{ start: 480, end: 1230 }]);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// Shared table shape for the two Äänekoski halls (copied from the round-2
// module): rows are [weekday (long form), hall hours, kassa hours]; a cell
// is one interval, two intervals joined by "ja", or SULJETTU. Rows with an
// empty first cell (footnotes) are skipped.
function parseAanekoskiTable(html, what) {
  const rows = findTable(html, cell => cell.toLowerCase() === "päivä", what);
  const week = Array(7).fill(null);
  const entryWeek = Array(7).fill(null);
  for (const row of rows.slice(1)) {
    if (!row[0]) continue;
    const index = finWeekdaysLong.indexOf(row[0].toLowerCase());
    if (index < 0) throw new Error(`Unrecognised ${what} weekday: ${row[0]}`);
    if (week[index] !== null) throw new Error(`Duplicate ${what} weekday`);
    const hallCell = row[1] ?? "";
    const kassaCell = row[2] ?? "";
    const parseCell = cell => {
      const text = normalized(cell).replace(/\*/gu, "");
      if (/^suljettu$/iu.test(text)) return [];
      return text.split(/\s+ja\s+/iu).map(part => parseInterval(part));
    };
    week[index] = parseCell(hallCell);
    entryWeek[index] = parseCell(kassaCell);
  }
  if (!weekIsFull(week) || !weekIsFull(entryWeek)) throw new Error(`Incomplete ${what} weekday timetable`);
  return { week, entryWeek };
}

// Guards for the shared Äänekoski Christmas/New Year news page (2.12.2026,
// verbatim from the 2026-12-08 crawl). The times are HALL hours; swim −30
// applies. Kassa hours for the special days are NOT published, so entry
// records for open special days are "unconfirmed".
const aanekoskiNewsLines = [
  "Uimahallien aukiolo joulunja uuden vuoden aikaan",
  "Ke 23.12. - pe 25.12.2026 Suljettu",
  "La 26.12. klo 12-18",
  "Su 27.12. VesiVelho klo 12-18, Suolahden uimahalli suljettu",
  "Ma 28.12. klo 14-21",
  "Ti 29.12. VesiVelho klo 6-10 ja klo 14-21, Suolahden uimahalli klo 14-20",
  "Ke 30.12. VesiVelho klo 14-21, Suolahden uimahalli klo 6-9 ja klo 14-21",
  "To 31.12. - pe 1.1. Suljettu",
  "La 2.1. klo 12-18",
  "Su 3.1. VesiVelho klo 12-18, Suolahden uimahalli suljettu",
  "ma 4.1. klo 14-21",
  "Ti 5.1. VesiVelho klo 6-10 ja klo 14-21, Suolahden uimahalli klo 14-20",
  "Ke 6.1. Suljettu",
];
function requireAanekoskiNews(newsHtml) {
  const lines = mainLines(newsHtml);
  for (const sentence of aanekoskiNewsLines) requireText(lines, sentence, `Äänekoski Christmas news: ${sentence}`);
}

// --- Äänekoski VesiVelho (round 3): venue page week + news-page dated records.
// Supersedes the round-2 parser (which had 26.12 unconfirmed and no dated
// records for 27.12–5.1). On merge, replace the round-2 VesiVelho entry.
export function vesiVelhoR3PoolUrl(id) {
  return id === "fi-aanekosken-uimahalli-vesivelho"
    ? "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski"
    : undefined;
}
export const aanekoskiNewsUrl = "https://www.aanekoski.fi/kulttuuri-ja-liikunta/liikunta/ajankohtaista";
export function parseVesiVelhoR3Pool(html, newsHtml, source, id) {
  if (!vesiVelhoR3PoolUrl(id)) throw new Error(`Not a VesiVelho pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kassapalvelut suljetaan 30 min ennen sulkemisaikaa.", "VesiVelho kassa cutoff");
  requireText(lines, "Kertalippujen myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen sulkemisaikaa, mutta kassalta voi ostaa muita tuotteita kassan aukioloajan.", "VesiVelho single-ticket cutoff");
  requireText(lines, "Tiistain ja perjantain aamu-uinnilla lippukassa on suljettu.", "VesiVelho morning-swim kassa rule");
  requireText(lines, "Allastilasta poistuttava 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.", "VesiVelho swim exit rule");
  requireText(lines, "Poikkeusaukiloloaikoja: su 6.12. itsenäisyyspäivänä suljettu, joulun aikaan ke-pe 23.-25.12. suljettu, uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.", "VesiVelho exceptions");
  requireAanekoskiNews(newsHtml);
  const { week, entryWeek } = parseAanekoskiTable(html, "VesiVelho hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  checkWeekday("su", "2026-12-06");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("su", "2026-12-27");
  checkWeekday("ma", "2026-12-28");
  checkWeekday("ti", "2026-12-29");
  checkWeekday("ke", "2026-12-30");
  checkWeekday("la", "2027-01-02");
  checkWeekday("su", "2027-01-03");
  checkWeekday("ma", "2027-01-04");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  const swimDated = new Map();
  swimDated.set("2026-12-06", []);
  swimDated.set("2026-12-23", []);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", [{ start: 720, end: 1050 }]);
  swimDated.set("2026-12-27", [{ start: 720, end: 1050 }]);
  swimDated.set("2026-12-28", [{ start: 840, end: 1230 }]);
  swimDated.set("2026-12-29", [{ start: 360, end: 570 }, { start: 840, end: 1230 }]);
  swimDated.set("2026-12-30", [{ start: 840, end: 1230 }]);
  swimDated.set("2026-12-31", []);
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-02", [{ start: 720, end: 1050 }]);
  swimDated.set("2027-01-03", [{ start: 720, end: 1050 }]);
  swimDated.set("2027-01-04", [{ start: 840, end: 1230 }]);
  swimDated.set("2027-01-05", [{ start: 360, end: 570 }, { start: 840, end: 1230 }]);
  swimDated.set("2027-01-06", []);
  const entryDated = new Map();
  entryDated.set("2026-12-06", []);
  entryDated.set("2026-12-23", []);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", "unconfirmed");
  entryDated.set("2026-12-27", "unconfirmed");
  entryDated.set("2026-12-28", "unconfirmed");
  entryDated.set("2026-12-29", "unconfirmed");
  entryDated.set("2026-12-30", "unconfirmed");
  entryDated.set("2026-12-31", []);
  entryDated.set("2027-01-01", []);
  entryDated.set("2027-01-02", "unconfirmed");
  entryDated.set("2027-01-03", "unconfirmed");
  entryDated.set("2027-01-04", "unconfirmed");
  entryDated.set("2027-01-05", "unconfirmed");
  entryDated.set("2027-01-06", []);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Kassapalvelut", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Äänekoski Suolahti (round 3): venue page week + news-page dated records.
// Supersedes the round-2 parser (which emitted every holiday day as
// unconfirmed). On merge, replace the round-2 Suolahti entry. Note the
// 30.12 evening slot ends 21:00 — one hour later than Suolahti's normal
// Wednesday 14–20.
export function suolahtiR3PoolUrl(id) {
  return id === "fi-suolahden-uimahalli"
    ? "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti"
    : undefined;
}
export function parseSuolahtiR3Pool(html, newsHtml, source, id) {
  if (!suolahtiR3PoolUrl(id)) throw new Error(`Not a Suolahti pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Lippukassa ja ulko-ovi suljetaan 30 min ennen hallin sulkemisaikaa", "Suolahti kassa cutoff");
  requireText(lines, "Kertalipun myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen uimahallin sulkemisaikaa", "Suolahti single-ticket cutoff");
  requireText(lines, "Uintiaika loppuu 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.", "Suolahti swim exit rule");
  requireAanekoskiNews(newsHtml);
  const { week, entryWeek } = parseAanekoskiTable(html, "Suolahti hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  checkWeekday("su", "2026-12-06");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("su", "2026-12-27");
  checkWeekday("ma", "2026-12-28");
  checkWeekday("ti", "2026-12-29");
  checkWeekday("ke", "2026-12-30");
  checkWeekday("la", "2027-01-02");
  checkWeekday("su", "2027-01-03");
  checkWeekday("ma", "2027-01-04");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  const swimDated = new Map();
  swimDated.set("2026-12-06", []);
  swimDated.set("2026-12-23", []);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", [{ start: 720, end: 1050 }]);
  swimDated.set("2026-12-27", []);
  swimDated.set("2026-12-28", [{ start: 840, end: 1230 }]);
  swimDated.set("2026-12-29", [{ start: 840, end: 1170 }]);
  swimDated.set("2026-12-30", [{ start: 360, end: 510 }, { start: 840, end: 1230 }]);
  swimDated.set("2026-12-31", []);
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-02", [{ start: 720, end: 1050 }]);
  swimDated.set("2027-01-03", []);
  swimDated.set("2027-01-04", [{ start: 840, end: 1230 }]);
  swimDated.set("2027-01-05", [{ start: 840, end: 1170 }]);
  swimDated.set("2027-01-06", []);
  const entryDated = new Map();
  entryDated.set("2026-12-06", []);
  entryDated.set("2026-12-23", []);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", "unconfirmed");
  entryDated.set("2026-12-27", []);
  entryDated.set("2026-12-28", "unconfirmed");
  entryDated.set("2026-12-29", "unconfirmed");
  entryDated.set("2026-12-30", "unconfirmed");
  entryDated.set("2026-12-31", []);
  entryDated.set("2027-01-01", []);
  entryDated.set("2027-01-02", "unconfirmed");
  entryDated.set("2027-01-03", []);
  entryDated.set("2027-01-04", "unconfirmed");
  entryDated.set("2027-01-05", "unconfirmed");
  entryDated.set("2027-01-06", []);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Kassapalvelut", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}
