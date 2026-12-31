// Round-2 Finnish gap-fill pool adapters (2026-12-08/09).
// Status 2026-12-09: 6 venues in this file are WIRED via scripts/finnish-pool-hours-registry.mjs
// (PikkuSaimaa, Seinäjoki, Somero, Wintteri, Savitaipale, Ilomantsi); the rest in this file are NOT wired —
// see the registry for the wired list. Live raw-HTML validation on Lenovo
// is still outstanding. Strict, fail-closed: an
// exact exit rule, exactly 7 weekdays covered, dated exceptions only from an
// allow-list, a dated edition window. A changed page must throw, never
// publish wrong hours. See ../README.md for per-venue status.
//
// Edition window: 2026-12-08 → 2027-01-31 (Kitee ends 2026-12-31, see its
// parser). Re-review before the window ends.
// Pool facts, contacts, amenities and spa are NOT returned here (except
// where noted). Those go via the reviewed seed.
//
// On merge, copy this file into scripts/ beside
// finnish-pool-hours-shared.mjs; the import below already uses the local
// path. The shared module in this directory is a verbatim copy of the
// round-1 file (same content, 2026-12-08) so this directory is
// self-contained; do not merge two copies into scripts/.
import { parseKotkaWinter } from "./finnish-pool-hours-kotka-tammisaari.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { finnishPreviousProgramme } from "./finnish-year-end-hours.mjs";
import {
  editionStart, editionUntil, finHolidayDays, finWeekdaysShort, finWeekdaysLong,
  asDate, weekdayOf, assertEdition, dateIn, parseClock, parseInterval,
  parseDayGroup, hoursEntry, mainLines,
  requireText, checkWeekday, exceptionListForKind, applyOffset,
} from "./finnish-pool-hours-shared.mjs";

const weekIsFull = week => week.every(slots => slots !== null);

// Long Finnish weekday names ("maanantai".."sunnuntai"), comma lists and
// "torstai-perjantai" ranges, → day indices 0–6. Throws on an unknown token.
function parseLongDayGroup(value) {
  const days = [];
  for (const token of value.toLowerCase().split(/[\s,]+/u).filter(Boolean)) {
    if (token === "ja") continue;
    const range = token.split(/[–—−-]/u);
    if (range.length === 2) {
      const first = finWeekdaysLong.indexOf(range[0]);
      const last = finWeekdaysLong.indexOf(range[1]);
      if (first < 0 || last < first) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
      for (let index = first; index <= last; index += 1) days.push(index);
      continue;
    }
    const index = finWeekdaysLong.indexOf(token);
    if (index < 0) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
    days.push(index);
  }
  if (!days.length || new Set(days).size !== days.length) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
  return days;
}

// --- Kotka Katariina: kotka.fi …/kotkan-uimala-katariina/
// Hall week from the "Aukioloajat" header block; swim ends 30 min before
// close, kassa/outer door close 60 min before close, gym 45 min before.
// The 2026-12-06 text crawl does NOT render the header block (the search
// index does); Lenovo must confirm the raw HTML. The club timetable block
// (7.9.–11.12.2026) is NOT public hours and is ignored. Entry is NOT
// encoded: the wristband early-entry rule is partial.
export function katariinaPoolUrl(id) {
  return id === "fi-kotkan-uimala-katariina"
    ? "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/kotkan-uimala-katariina/"
    : undefined;
}
export function parseKatariinaPool(html, source, id) {
  if (!katariinaPoolUrl(id)) throw new Error(`Not a Katariina pool: ${id}`);
  assertEdition(source);
  if (dateIn(source) >= "2026-12-30") return parseKotkaWinter(html, source, id);
  const lines = mainLines(html);
  requireText(lines, "Kassa ja ulko-ovi menevät kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista.", "Katariina exit rule");
  requireText(lines, "Kuntosali suljetaan 45 min ennen uimahallin sulkeutumista.", "Katariina gym cutoff");
  requireText(lines, "Arkisin omalla rannekkeella pääsee kulkemaan sisälle jo 30 min ennen kassojen avautumista (pl.keskiviikko).", "Katariina wristband rule");
  requireText(lines, "Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.", "Katariina eve rule");
  requireText(lines, "6.12. Suljettu (Itsenäisyyspäivä)", "Katariina 6.12");
  requireText(lines, "24.12.-25.12. Suljettu (Jouluaatto ja joulupäivä)", "Katariina 24-25.12");
  requireText(lines, "26.12. klo 11-18 (Tapaninpäivä)", "Katariina 26.12");
  const joined = lines.join(" ");
  const weekMatch = /aukioloajat\s+ma-ti\s+klo\s+(\S+)\s+ke\s+klo\s+(\S+)\s+to-pe\s+klo\s+(\S+)\s+la-su\s+klo\s+(\S+)/iu.exec(joined);
  if (!weekMatch) throw new Error("Katariina week not found");
  const hall = [1, 2, 3, 4].map(n => [parseInterval(weekMatch[n])]);
  const week = [hall[0], hall[0], hall[1], hall[2], hall[2], hall[3], hall[3]];
  if (!weekIsFull(week)) throw new Error("Incomplete Katariina weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const dated = new Map();
  dated.set("2026-12-06", []);
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", applyOffset([parseInterval("11-18")], -30));
  // Eve rule: 23.12 (Wed) and 31.12 (Thu) close 18:00 → swim ends 17:30.
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-31");
  dated.set("2026-12-23", [{ start: week[2][0].start, end: 18 * 60 - 30 }]);
  dated.set("2026-12-31", [{ start: week[3][0].start, end: 18 * 60 - 30 }]);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// --- Savonlinna PikkuSaimaa: savonlinna.fi …/uimahalli/
// The printed week IS swim time (uintiaika): ticket sales end 30 min before
// swim ends, swim time 2 h. Entry start is NOT printed; the entry week below
// assumes ticket sales open when swimming opens — flagged in README.
// 26.12 and 6.1 are not in the page's exception list (normal hours by that
// reading); the adapter still emits them as unconfirmed per the fail-closed
// contract. Validated against live raw HTML 2026-12-09: the week lines carry
// "klo", the guards read "Lipunmyynti lopetetaan 30 min ennen uintiajan
// päättymistä, uintiaika on 2 h.", the Christmas list is one line
// "ke 23.12.-25.12. joulutauko, suljettu" and there is no 6.12 line.
export function pikkuSaimaaPoolUrl(id) {
  return id === "fi-uimahalli-pikkusaimaa"
    ? "https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/"
    : undefined;
}
export function parsePikkuSaimaaPool(html, source, id) {
  if (!pikkuSaimaaPoolUrl(id)) throw new Error(`Not a PikkuSaimaa pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "uintiaika on 2 h.", "PikkuSaimaa swim time");
  requireText(lines, "Lipunmyynti lopetetaan 30 min ennen uintiajan päättymistä", "PikkuSaimaa ticket cutoff");
  // Week is the 7 lines under "Aukioloajat (uintiaika)": a Kuntosali
  // booking line later on the page ("ke klo 10.00-12.45") reuses the same
  // shape and must never be read as pool hours.
  const head = lines.findIndex(line => line.toLowerCase() === "aukioloajat (uintiaika)");
  if (head < 0) throw new Error("PikkuSaimaa hours not found");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 8)) {
    const match = /^(ma|ti|ke|to|pe|la|su)\s+(?:klo\s+)?(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) throw new Error(`PikkuSaimaa weekday timetable changed: ${line}`);
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate PikkuSaimaa weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete PikkuSaimaa weekday timetable");
  const swimWeek = week;
  const entryWeek = week.map(slots => applyOffset(slots, -30).map(slot => ({ start: slots[0].start, end: slot.end })));
  requireText(lines, "ke 23.12.-25.12. joulutauko, suljettu", "PikkuSaimaa 23-25.12");
  requireText(lines, "to 31.12. uudenvuodenaatto klo 13.30-18.00", "PikkuSaimaa 31.12");
  requireText(lines, "pe 1.1.2027 uudenvuodenpäivä , suljettu", "PikkuSaimaa 1.1");
  const swimDated = new Map();
  swimDated.set("2026-12-23", []);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-31", [parseInterval("13.30-18")]);
  swimDated.set("2027-01-01", []);
  const entryDated = new Map();
  entryDated.set("2026-12-23", []);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-31", [parseInterval("13.30-17.30")]);
  entryDated.set("2027-01-01", []);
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

// --- Seinäjoki: seinajoki.fi …/uimahalli-urheilutalo/
// Validated against live raw HTML 2026-12-09 (new URL; the old
// …/liikuntapaikat/uimahalli-urheilutalo/ 404s). Week is a day-group line
// ("Maanantai, keskiviikko, perjantai") followed by the hours line
// ("8–21, sisään 20.15 asti"). The page prints NO swim-exit rule, so the
// printed hours are encoded as swim hours as-is (no offset) — like
// Kinnula — and entry is the printed "sisään X asti" cutoff, not a
// derivation. The 11.12 candle swim (18–20) is an event, not an hours
// change: it is allow-listed, never encoded.
export function seinajokiPoolUrl(id) {
  return id === "fi-seinajoen-uimahalli"
    ? "https://www.seinajoki.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/liikuntahallit-ja-uimahalli/uimahalli-urheilutalo/"
    : undefined;
}
export function parseSeinajokiPool(html, source, id) {
  if (!seinajokiPoolUrl(id)) throw new Error(`Not a Seinäjoki pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  const head = lines.findIndex(line => line.toLowerCase() === "uimahallin ja kuntosalin aukioloajat");
  if (head < 0) throw new Error("Seinäjoki hours not found");
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase() === "muutoksia aukioloaikoihin");
  if (tail < 0) throw new Error("Seinäjoki hours block changed");
  const groupPattern = /^((?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)(?:\s*,\s*(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))*)$/u;
  const hoursPattern = /^(\d{1,2}(?:[.:]\d{2})?)\s*[–—−-]\s*(\d{1,2}(?:[.:]\d{2})?),\s*sisään\s+(\d{1,2}[.:]\d{2})\s+asti$/u;
  const week = Array(7).fill(null);
  const entryWeek = Array(7).fill(null);
  const block = lines.slice(head + 1, tail);
  for (let index = 0; index < block.length; index += 1) {
    const group = groupPattern.exec(block[index].toLowerCase());
    if (!group) continue;
    const hours = hoursPattern.exec(block[index + 1] ?? "");
    if (!hours) throw new Error(`Seinäjoki hours changed: ${block[index]}`);
    const hall = [{ start: parseClock(hours[1]), end: parseClock(hours[2]) }];
    const entry = [{ start: hall[0].start, end: parseClock(hours[3]) }];
    for (const day of parseLongDayGroup(group[1])) {
      if (week[day] !== null) throw new Error("Duplicate Seinäjoki weekday");
      week[day] = hall;
      entryWeek[day] = entry;
    }
    index += 1;
  }
  if (!weekIsFull(week) || !weekIsFull(entryWeek)) throw new Error("Incomplete Seinäjoki weekday timetable");
  const swimWeek = week;
  const close18 = day => {
    const index = weekdayOf(day);
    return { swim: [{ start: week[index][0].start, end: 18 * 60 }], entry: [{ start: week[index][0].start, end: 17 * 60 + 15 }] };
  };
  const swimDated = new Map();
  const entryDated = new Map();
  let year = 2026;
  let seen = 0;
  const closePattern = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.(\d{1,2})\.?\s+uimahalli-urheilutalo suljetaan klo 18\.00, sisään klo 17\.15 asti\.$/u;
  const rangeClosedPattern = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.-\s*(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.(\d{1,2})\.?\s+uimahalli-urheilutalo suljettu, .+$/u;
  const closedPattern = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.(\d{1,2})\.?\s+uimahalli-urheilutalo suljettu(?:, .+)?$/u;
  const eventPattern = /^pe 11\.12\. klo 18-20 kynttiläuinti ja kauneimmat joululaulut\. huom\. hyppytorni ja vesiliukumäki eivät ole käytössä tapahtuman aikana\.$/u;
  for (const line of lines.slice(tail + 1)) {
    const lower = line.toLowerCase();
    if (lower === "2026" || lower === "2027") { year = +lower; continue; }
    if (lower.startsWith("liikuntapaikkojen kiinniolopäivät")) continue;
    if (eventPattern.test(lower)) { seen += 1; continue; }
    let match = closePattern.exec(lower);
    if (match) {
      const [, short, d, m] = match;
      const iso = asDate(d, m, year);
      checkWeekday(short, iso);
      seen += 1;
      if (iso < editionStart || iso > editionUntil) continue;
      const { swim, entry } = close18(iso);
      swimDated.set(iso, swim);
      entryDated.set(iso, entry);
      continue;
    }
    match = rangeClosedPattern.exec(lower);
    if (match) {
      const [, firstDay, d1, lastDay, d2, m] = match;
      const from = asDate(d1, m, year);
      const to = asDate(d2, m, year);
      checkWeekday(firstDay, from);
      checkWeekday(lastDay, to);
      seen += 1;
      for (let time = Date.parse(from); time <= Date.parse(to); time += 86400000) {
        const day = new Date(time).toISOString().slice(0, 10);
        if (day < editionStart || day > editionUntil) continue;
        swimDated.set(day, []);
        entryDated.set(day, []);
      }
      continue;
    }
    match = closedPattern.exec(lower);
    if (match) {
      const [, short, d, m] = match;
      const iso = asDate(d, m, year);
      checkWeekday(short, iso);
      seen += 1;
      if (iso < editionStart || iso > editionUntil) continue;
      swimDated.set(iso, []);
      entryDated.set(iso, []);
      continue;
    }
    if (/^(to|pe|la|ke)\s+\d{1,2}\./u.test(lower)) throw new Error(`Seinäjoki exception changed: ${line}`);
    break;
  }
  if (seen !== 13) throw new Error("Seinäjoki exceptions block changed");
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

// --- Somero Loiske: somero.fi …/someron-uimahalli-loiske/aukioloajat/
// Validated against live raw HTML 2026-12-09 (new URL; the old catalogue
// URL …/someron-uimahalli-loiske/ is the parent page, the hours live on the
// …/aukioloajat/ subpage). Week is a day-group line (long names) followed by
// the hours line. The 6.00-8.00 entry is wristband-only ("Kulku uimahalliin
// klo 6.00-8.00 vain ennakkoon ostetulla sarjarannekkeella.") — swim hours
// are the printed hall hours; entry is not published. The
// "Poikkeusaukioloajat" block contains only 2026 Vappu/Helatorstai/summer
// closure lines. Christmas/New Year exceptions are published only on the
// parent page (extraUrl), not on aukioloajat; the parser exact-matches
// them there and throws if either page changes.
export function someroPoolUrl(id) {
  return id === "fi-someron-uimahalli-loiske"
    ? "https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/aukioloajat/"
    : undefined;
}
export const someroExceptionsUrl =
  "https://www.somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/";
export function parseSomeroPool(html, source, id, extraHtml) {
  if (!someroPoolUrl(id)) throw new Error(`Not a Somero pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  const head = lines.findIndex(line => line.toLowerCase() === "uimahallin aukioloajat");
  if (head < 0) throw new Error("Somero hours not found");
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase() === "poikkeusaukioloajat");
  if (tail < 0) throw new Error("Somero hours block changed");
  requireText(lines, "Kulku uimahalliin klo 6.00-8.00 vain ennakkoon ostetulla sarjarannekkeella.", "Somero wristband entry");
  requireText(lines, "Asiakaspalvelu / allastila suljetaan 30 minuuttia ennen sulkemisaikaa.", "Somero pool exit rule");
  const groupPattern = /^((?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)(?:\s*,\s*(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))*(?:\s+ja\s+(?:maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai))?)$/u;
  const hoursPattern = /^(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)\*?$/u;
  const week = Array(7).fill(null);
  const block = lines.slice(head + 1, tail);
  for (let index = 0; index < block.length; index += 1) {
    const group = groupPattern.exec(block[index].toLowerCase());
    if (!group) continue;
    const hours = hoursPattern.exec(block[index + 1] ?? "");
    if (!hours) throw new Error(`Somero hours changed: ${block[index]}`);
    const slots = [parseInterval(hours[1])];
    for (const day of parseLongDayGroup(group[1])) {
      if (week[day] !== null) throw new Error("Duplicate Somero weekday");
      week[day] = slots;
    }
    index += 1;
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Somero weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const expectedExceptions = [
    "Vappu 2026",
    "Vappuaatto to 30.4. uimahalli suljetaan klo 16.00",
    "Vappu pe 1.5. uimahalli on suljettu",
    "Helatorstai 2026",
    "Helatorstai 14.5.2026 uimahalli on suljettu",
    "Uimahallin kesäsulku",
    "Uimahallin kesähuolto alkaa ma 8.6.2026. Kesähuollon päättymisajankohta ilmoitetaan myöhemmin.",
  ];
  const exceptionsTail = lines.findIndex((line, index) => index > tail && line.toLowerCase() === "uimahallin asiakaspalvelun ja kahvion aukioloajat");
  if (exceptionsTail < 0) throw new Error("Somero exceptions block changed");
  const exceptionLines = lines.slice(tail + 1, exceptionsTail).filter(line => line.length > 0);
  if (JSON.stringify(exceptionLines) !== JSON.stringify(expectedExceptions)) {
    throw new Error("Somero exceptions changed");
  }
  if (!extraHtml) throw new Error("Somero Christmas page missing");
  const extraLines = mainLines(extraHtml);
  for (const line of [
    "Lauantaina 12.12.2026 Suljettu, asiakaspalvelu avoinna klo 9.00-17.30 (säästöpankki uinnit 2026)",
    "Keskiviikkona 23.12.2026 Suljetaan klo 16.00, asiakaspalvelu sulkeutuu klo 15.30 (jouluaaton aatto)",
    "Torstai 24.12.2026 Suljettu (jouluaatto)",
    "Perjantai 25.12.2026 Suljettu (joulupäivä)",
    "Lauantai 26.12.2026 Suljettu (tapaninpäivä)",
    "Torstaina 31.12.2026 Suljetaan klo 16.00, asiakaspalvelu sulkeutuu klo 15.30 (uudenvuoden aatto)",
    "Perjantaina 1.1.2027 Suljettu (uudenvuoden päivä)",
    "Keskiviikkona 6.1.2027 Suljettu (loppiainen)",
  ]) requireText(extraLines, line, `Somero exception ${line.slice(0, 24)}`);
  checkWeekday("la", "2026-12-12"); checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24"); checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26"); checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01"); checkWeekday("ke", "2027-01-06");
  // Hall closes 16.00, pool/service 15.30 → swim ends 930; opening is the
  // regular weekday opening (Wed 6.00 wristband, Thu 9.00). No entry
  // programme is encoded for Somero, so entry on the short days stays
  // unconfirmed (ticket sales end 15.00 is published, entry start is not
  // modelled); closed days are [] for both kinds.
  const swimDated = new Map([
    ["2026-12-12", []],
    ["2026-12-23", [{ start: week[2][0].start, end: 930 }]],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []],
    ["2026-12-31", [{ start: week[3][0].start, end: 930 }]],
    ["2027-01-01", []], ["2027-01-06", []],
  ]);
  const entryDated = new Map([
    ["2026-12-12", []], ["2026-12-23", "unconfirmed"],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []],
    ["2026-12-31", "unconfirmed"], ["2027-01-01", []], ["2027-01-06", []],
  ]);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Uusikaupunki Wintteri: uusikaupunki.fi …/uudenkaupungin-uimahalli
// Hall week + a separate ticket-sales week; pool closes 30 min before close,
// swim time 2 h. When ticket sales are closed, entry is wristband-only.
// The catalogue website differs (…/uimahalli?p=liikunta); Lenovo should
// check both pages carry the same hours. The 6.12 closure in the research
// notes does NOT appear in the 2026-12-08 crawl's closed list and is NOT
// encoded (pre-window in any case).
export function wintteriPoolUrl(id) {
  return id === "fi-wintterin-uimahalli"
    ? "https://uusikaupunki.fi/fi/yhteystiedot/uudenkaupungin-uimahalli"
    : undefined;
}
export function parseWintteriPool(html, source, id) {
  if (!wintteriPoolUrl(id)) throw new Error(`Not a Wintteri pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika allasosastolla on 2 tuntia.", "Wintteri swim time");
  requireText(lines, "Allasosasto sulkee 30 min ennen aukiolon päättymistä.", "Wintteri swim exit rule");
  requireText(lines, "Lipunmyynnin ollessa suljettuna, uimaan pääsee ainoastaan sarjarannekkeella.", "Wintteri wristband rule");
  const joined = lines.join(" ");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^(ma|ti|ke|to|pe|la|su):\s*(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Wintteri weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Wintteri weekday timetable");
  const hall = week;
  const swimWeek = hall.map(slots => applyOffset(slots, -30));
  const entryWeek = Array(7).fill(null);
  for (const line of lines) {
    const match = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*)\s+klo\s+(\d{1,2}(?:[.:]\d{2})?\s*-\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const slots = [parseInterval(match[2])];
    for (const index of parseDayGroup(match[1])) {
      if (entryWeek[index] !== null) throw new Error("Duplicate Wintteri ticket weekday");
      entryWeek[index] = slots;
    }
  }
  if (!weekIsFull(entryWeek)) throw new Error("Incomplete Wintteri ticket-sales timetable");
  // Live page splits the exception headings across lines; match on the
  // joined lines (mainLines already splits <br> runs into separate lines).
  if (!/uimahalli auki poikkeusajoin syksy 2026:\s*26\.12\. 12\.00 - 17\.30/iu.test(joined)) throw new Error("Wintteri 26.12 not found");
  if (!/uimahalli suljettu:\s*23\.-25\.12\. joulunaika\s*31\.12\. uudenvuodenaatto\s*1\.1\. uudenvuodenpäivä/iu.test(joined)) throw new Error("Wintteri Christmas closures not found");
  const swimDated = new Map();
  swimDated.set("2026-12-23", []);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", applyOffset([parseInterval("12.00 - 17.30")], -30));
  swimDated.set("2026-12-31", []);
  swimDated.set("2027-01-01", []);
  const entryDated = new Map();
  entryDated.set("2026-12-23", []);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", "unconfirmed");
  entryDated.set("2026-12-31", []);
  entryDated.set("2027-01-01", []);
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

// --- Savitaipale: savitaipale.fi/uimahalli
// Hall week; swim ends 30 min before close, swim time 1.5 h. Validated
// against live raw HTML 2026-12-09: the week uses long day names
// ("Maanantai klo 15.00-19.00"), Sunday has no line (closed), the exit rule
// reads "Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa."
// The page's "pe 1.1.2026" has conflicting weekday and year. Keep New
// Year's Day unconfirmed until the municipality explicitly publishes 2027.
// February gate (2026-12-12, worker-c-1017-r14): the heading prints the
// season 31.8.2026-13.6.2027 and the exception list spans Dec-May with
// no February row (live page re-checked 2026-12-12, crawl 10:00 UTC:
// exactly the eight rows pinned below). Per-parser edition therefore
// runs to 2027-02-28 (shared editionUntil stays 2027-01-31 for the
// other r2 parsers); the heading and the dated-line set are pinned
// exactly, so any February row throws fail-closed. March-May is not
// claimed: spring exceptions are allow-listed only, never emitted.
const savitaipaleUntil = "2027-02-28";
export function savitaipalePoolUrl(id) {
  return id === "fi-savitaipaleen-uimahalli"
    ? "https://savitaipale.fi/uimahalli"
    : undefined;
}
export function parseSavitaipalePool(html, source, id) {
  if (!savitaipalePoolUrl(id)) throw new Error(`Not a Savitaipale pool: ${id}`);
  assertEdition(source, savitaipaleUntil);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa.", "Savitaipale swim exit rule");
  const head = lines.findIndex(line =>
    line.toLowerCase() === "savitaipaleen uimahallin aukioloajat 31.8.2026-13.6.2027");
  if (head < 0) throw new Error("Savitaipale season heading changed");
  const tail = lines.findIndex(line => line.toLowerCase().includes("uintiaika päättyy 30 min"));
  if (head < 0 || tail < 0 || tail <= head) throw new Error("Savitaipale hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, tail)) {
    const match = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s+klo\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const index = finWeekdaysLong.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Savitaipale weekday");
    week[index] = [parseInterval(match[2])];
  }
  // Sunday is closed: the week line "Su suljettu" carries no interval.
  if (week[6] === null) week[6] = [];
  if (!weekIsFull(week)) throw new Error("Incomplete Savitaipale weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  // 21.12 candle swim 15-19 replaces the normal Monday session, but no
  // swim/entry cutoffs are stated for it: unconfirmed, never normal.
  requireText(lines, "Ma 21.12. kynttiläuinti klo 15 - 19, normaali uimahallimaksu.", "Savitaipale 21.12 candle swim");
  requireText(lines, "to-pe 24.-25.12.2026 suljettu, joulu", "Savitaipale 24-25.12");
  const boxingDay = lines.filter(line => /^la 26\.12\.2026 /iu.test(line));
  if (boxingDay.length !== 1 || !/^la 26\.12\.2026 (?:tapaninpäivä|tapaninpäivän maksuton uinti), avoinna klo 12-16$/iu.test(boxingDay[0]))
    throw new Error("Finnish timetable changed: Savitaipale 26.12");
  if (boxingDay[0].includes("maksuton")) {
    requireText(lines, "La 26.12. kunta tarjoaa maksuttoman yleisöuinnin klo 12-16.", "Savitaipale Christmas notice");
  }
  const newYear = lines.filter(line => /^pe 1\.1\.20/iu.test(line));
  if (newYear.length !== 1 || !/^pe 1\.1\.202[67] suljettu, uudenvuodenpäivä$/iu.test(newYear[0]))
    throw new Error("Finnish timetable changed: Savitaipale 1.1");
  requireText(lines, "ke 6.1.2027 suljettu, loppiainen", "Savitaipale 6.1");
  requireText(lines, "pe 26.3.2027 suljettu, pitkäperjantai", "Savitaipale 26.3");
  requireText(lines, "ma 29.3.2027 suljettu, 2.pääsiäispäivä", "Savitaipale 29.3");
  requireText(lines, "la 1.5.2027 suljettu, vappu", "Savitaipale 1.5");
  requireText(lines, "to 6.5.2027 suljettu, helatorstai", "Savitaipale 6.5");
  // Exact dated-line set: every weekday-prefixed dated line on the page
  // must be allow-listed (26.12/1.1 variants and the optional free-swim
  // notice included), so a February exception row throws instead of
  // being silently ignored past the old 31.1 cap.
  const datedLines = lines.filter(line =>
    /^(ma|ti|ke|to|pe|la|su)(-(ma|ti|ke|to|pe|la|su))?\s+\d{1,2}\.\d{1,2}\./iu.test(line));
  const allowedDated = new Set([
    "ma 21.12. kynttiläuinti klo 15 - 19, normaali uimahallimaksu.",
    "la 26.12. kunta tarjoaa maksuttoman yleisöuinnin klo 12-16.",
    "to-pe 24.-25.12.2026 suljettu, joulu",
    "la 26.12.2026 tapaninpäivä, avoinna klo 12-16",
    "la 26.12.2026 tapaninpäivän maksuton uinti, avoinna klo 12-16",
    "pe 1.1.2026 suljettu, uudenvuodenpäivä",
    "pe 1.1.2027 suljettu, uudenvuodenpäivä",
    "ke 6.1.2027 suljettu, loppiainen",
    "pe 26.3.2027 suljettu, pitkäperjantai",
    "ma 29.3.2027 suljettu, 2.pääsiäispäivä",
    "la 1.5.2027 suljettu, vappu",
    "to 6.5.2027 suljettu, helatorstai",
  ]);
  for (const line of datedLines) {
    if (!allowedDated.has(line.toLowerCase())) {
      throw new Error(`Savitaipale: unlisted dated line ${JSON.stringify(line.slice(0, 120))}`);
    }
  }
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map();
  dated.set("2026-12-21", "unconfirmed");
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", applyOffset([parseInterval("12-16")], -30));
  if (newYear[0].includes("2027")) dated.set("2027-01-01", []);
  dated.set("2027-01-06", []);
  dated.set("2027-03-26", []);
  dated.set("2027-03-29", []);
  dated.set("2027-05-01", []);
  dated.set("2027-05-06", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, savitaipaleUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, savitaipaleUntil, source)];
  return { hours, exceptions };
}

// --- Kitee VesPeli: kitee.fi/vespelin-aukioloajat + Friday-closure news
// Validated against live raw HTML 2026-12-12: the hours subpage is plain-
// fetchable (no JS shell; /vespeli itself has no hours). Printed times are
// hall hours; swim ends 30 min before close (pool-exit rule). Entry is NOT
// encoded: ticket sales weekdays until 19.00 is the only stated cutoff —
// morning/Saturday pool-entry cutoffs are not published. Friday public
// session closed for the rest of 2026 (staff shortage, city news page is
// the second source); vesijuoksu Mon/Wed/Fri 12.00-13.15 is a separate
// programme, guarded but never general swim. No Christmas/New Year notice
// is published: 23/24/26/31.12 stay unconfirmed (25.12 is closed by the
// Friday rule); a notice appearing in the block throws for re-review.
// Edition ends 2026-12-31: the Friday closure is stated only for 2026.
export function kiteePoolUrl(id) {
  return id === "fi-kiteen-uimahalli-vespeli"
    ? "https://www.kitee.fi/vespelin-aukioloajat"
    : undefined;
}
export const kiteeFridayClosureUrl =
  "https://www.kitee.fi/-/vespelin-perjantain-yleisovuoro-suljettu-loppuvuoden-ajan";
export function parseKiteePool(html, source, id, closureHtml) {
  if (!kiteePoolUrl(id)) throw new Error(`Not a Kitee pool: ${id}`);
  assertEdition(source, "2026-12-31");
  if (!closureHtml) throw new Error("Kitee Friday closure page missing");
  requireText(mainLines(closureHtml),
    "VesPelin perjantain yleisövuoro on suljettu henkilöstöresurssien puutteen vuoksi 23.10. alkaen klo 14.30–20.00. Järjestely jatkuu loppuvuoden 2026 ajan.",
    "Kitee Friday closure");
  const lines = mainLines(html);
  const head = lines.findIndex(line => line === "VesPelin aukioloajat:");
  if (head < 0 || lines.filter(line => line === "VesPelin aukioloajat:").length !== 1)
    throw new Error("Kitee hours heading not found");
  const block = lines.slice(head, head + 16);
  const interval = (line, pattern, what) => {
    const match = pattern.exec(line ?? "");
    if (!match) throw new Error(`Kitee ${what} not found`);
    return [parseInterval(match[1])];
  };
  requireText(block, "VesPelin perjantain yleisövuoro suljettu loppuvuoden ajan", "Kitee Friday closure link");
  const main = interval(block[2], /^Ma-To klo (\d{1,2}\.\d{2}\s*-\s*\d{1,2}\.\d{2})$/u, "week");
  const morning = interval(block[3], /^Aamu-uinnit: Ti ja To klo (\d{1,2}\.\d{2}\s*-\s*\d{1,2}\.\d{2})$/u, "morning swim");
  const saturday = interval(block[4], /^La klo (\d{1,2}\.\d{2}\s*-\s*\d{1,2}\.\d{2})$/u, "Saturday");
  if (block[5] !== "Su SULJETTU") throw new Error("Kitee Sunday not found");
  // Vesijuoksu (water running) is a separate programme, never general swim.
  if (block[6] !== "Vesijuoksu" ||
      !/^Ma klo 12\.00 -13[.-]15, Ke klo 12\.00-13\.15 ja Pe klo 12\.00-13\.15$/u.test(block[7] ?? ""))
    throw new Error("Kitee vesijuoksu programme changed");
  requireText(block, "Lipunmyynti uimahalliin arkisin klo 19.00 saakka ja kuntosalille klo 19.45 saakka.", "Kitee ticket cutoff");
  requireText(block, "Altaalta poistuttava puoli tuntia ennen sulkemisaikaa, peseytymis- ja pukutiloista sulkemisaikaan mennessä.", "Kitee swim exit rule");
  if (block.some(line => /joulu|poikkeus|\b(?:23|24|25|26|31)\.12\.|\b1\.1\./iu.test(line)))
    throw new Error("Kitee Christmas/New Year notice needs review");
  const week = [main, [...morning, ...main], main, [...morning, ...main], [], saturday, []];
  if (!weekIsFull(week)) throw new Error("Incomplete Kitee weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const dated = new Map([["2026-12-25", []]]);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, "2026-12-31", "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, "2026-12-31", source)];
  return { hours, exceptions };
}

// --- Ilomantsi: ilomantsi.fi …/uimahalli/
// Week, Christmas week, maintenance closure and cutoffs all on the one page.
// Swim ends 30 min before close, ticket sales 60 min before close.
// 31.12 is NOT listed (normal Thursday by that reading); the adapter still
// emits it as unconfirmed per the fail-closed contract.
export function ilomantsiPoolUrl(id) {
  return id === "fi-ilomantsin-uimahalli"
    ? "https://www.ilomantsi.fi/vapaa-aika/liikunta/uimahalli/"
    : undefined;
}
export function parseIlomantsiPool(html, source, id) {
  if (!ilomantsiPoolUrl(id)) throw new Error(`Not an Ilomantsi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika on 1½ h. Lipunmyynti päättyy tuntia ennen uimahallin sulkeutumista. Suljemme allasosaston 30 min ja saunatilat 15 min ennen aukioloajan päättymistä.", "Ilomantsi cutoffs");
  requireText(lines, "Suljettu itsenäisyyspäivänä, uudenvuodenpäivänä, loppiaisena, vapunpäivänä ja helatorstaina.", "Ilomantsi holiday closures");
  requireText(lines, "Uimahallia huolletaan 11.1.-17.1.2027 (suljettu)", "Ilomantsi maintenance closure");
  const joined = lines.join(" ");
  const weekMatch = /ma,\s*ke,\s*pe\s+(\S+)\s+ti\s+ja\s+to\s+(\S+)\s+la\s+(\S+)/iu.exec(joined);
  if (!weekMatch) throw new Error("Ilomantsi week not found");
  const monWedFri = [parseInterval(weekMatch[1])];
  const tueThu = [parseInterval(weekMatch[2])];
  const sat = [parseInterval(weekMatch[3])];
  const week = [monWedFri, tueThu, monWedFri, tueThu, monWedFri, sat, []];
  if (!weekIsFull(week)) throw new Error("Incomplete Ilomantsi weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = week.map(slots => applyOffset(slots, -60).map(slot => ({ start: slots[0].start, end: slot.end })));
  // Christmas week: 21.12/22.12 must equal the normal week (guard against drift).
  // Live page lists the weekday first ("ma 21.12. klo 14.00-20.00").
  const xmasMatch = /jouluviikolla avoinna:\s*ma\s+21\.12\.\s+klo\s+(\S+)\s+ti\s+22\.12\.\s+klo\s+(\S+)\s+ke\s+23\.12\.\s+klo\s+(\S+)\s+\(lipun myynti sulkeutuu klo\s+(\S+)\)\s+to\s+ja\s+pe\s+24\.-25\.12\.\s+suljettu\s+la\s+26\.12\.\s+klo\s+(\S+)/iu.exec(joined);
  if (!xmasMatch) throw new Error("Ilomantsi Christmas week not found");
  if (xmasMatch[1] !== weekMatch[1] || xmasMatch[2] !== weekMatch[2]) throw new Error("Ilomantsi Christmas week drifted from normal week");
  const dec23 = [parseInterval(xmasMatch[3])];
  const dec23TicketEnd = parseClock(xmasMatch[4]);
  if (dec23TicketEnd !== dec23[0].end - 60) throw new Error("Ilomantsi 23.12 ticket cutoff drifted");
  const dec26 = [parseInterval(xmasMatch[5])];
  checkWeekday("ma", "2026-12-21");
  checkWeekday("ti", "2026-12-22");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("la", "2026-12-26");
  const swimDated = new Map();
  swimDated.set("2026-12-23", applyOffset(dec23, -30));
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", applyOffset(dec26, -30));
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-06", []);
  for (let day = 11; day <= 17; day += 1) swimDated.set(asDate(day, 1, 2027), []);
  const entryDated = new Map();
  entryDated.set("2026-12-23", [{ start: dec23[0].start, end: dec23TicketEnd }]);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", [{ start: dec26[0].start, end: dec26[0].end - 60 }]);
  entryDated.set("2027-01-01", []);
  entryDated.set("2027-01-06", []);
  for (let day = 11; day <= 17; day += 1) entryDated.set(asDate(day, 1, 2027), []);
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

// --- Luumäki: luumaki.fi …/allasosasto
// The printed week IS the swim week: the page has no pool-early-close rule —
// the rules say to leave the changing room by the end of the shift and not
// to enter before the shift starts. The page labels the shifts
// "YLEISET VUOROT 2026" with no Christmas programme and no 2027 heading
// (checked 2026-12-12, worker-c-1117-r1), so proof ends at the seeded
// cap 2026-12-22: this parser itself is capped there, not just the
// fi-municipal-winter.mjs wrapper that is wired in finnishPools — the
// standalone round-2 registry path must not extend the 2026 week to
// editionUntil 2027-01-31 either. A refresh after 22.12 (or a page
// flipped to a 2027 heading, which fails the requireText below)
// throws fail-closed and keeps last-good; Christmas/January hours
// stay unconfirmed until the operator publishes them (recheck in the
// 20-22.12 Christmas sweep).
const luumakiThrough = "2026-12-22";
export function luumakiPoolUrl(id) {
  return id === "fi-luumaen-palvelukeskuksen-allasosasto"
    ? "https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto"
    : undefined;
}
export function parseLuumakiPool(html, source, id) {
  if (!luumakiPoolUrl(id)) throw new Error(`Not a Luumäki pool: ${id}`);
  assertEdition(source, luumakiThrough);
  const lines = mainLines(html);
  requireText(lines, "YLEISET VUOROT 2026", "Luumäki shifts heading");
  requireText(lines, "Poistu pukuhuoneesta vuoron loppumisajankohtaan mennessä.", "Luumäki exit rule");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^([a-zåäö, ]+)\s+klo\s+(\d{1,2}(?:[.:]\d{2})?\s*-\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const slots = [parseInterval(match[2])];
    for (const index of parseLongDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Luumäki weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Luumäki weekday timetable");
  // No holiday exceptions inside the capped window (first finHoliday
  // is 23.12, past luumakiThrough): Christmas stays unconfirmed by
  // the programme simply ending, never by guessed closures.
  const exceptions = exceptionListForKind(new Map(), finHolidayDays, editionStart, luumakiThrough, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", week, editionStart, luumakiThrough, source)];
  return { hours, exceptions };
}

// --- Varkaus Ilopisara: varkaus.fi/fi/sivu/ulkoilu-ja-liikuntapaikat
// Shared municipal page (ice halls etc. above/below): everything is scoped
// to the "Uimahalli Ilopisara" section, so the ice halls' own
// "23.-25.12.2026 JÄÄHALLIT OVAT SULJETTU" can never be read as pool hours.
// The page prints NO swim-exit or last-entry rule, so the printed hours are
// encoded as swim hours as-is (Seinäjoki precedent) and entry is not
// published. Club use outside the printed hours is excluded by the guard
// sentence below. Season 31.8.2026-25.4.2027; edition window still applies.
export function ilopisaraPoolUrl(id) {
  return id === "fi-varkauden-uimahalli-ilopisara"
    ? "https://varkaus.fi/fi/sivu/ulkoilu-ja-liikuntapaikat"
    : undefined;
}
export function parseIlopisaraPool(html, source, id) {
  if (!ilopisaraPoolUrl(id)) throw new Error(`Not an Ilopisara pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  const head = lines.findIndex(line => line.toLowerCase() === "uimahalli ilopisara");
  const season = lines.findIndex(line => line === "31.8.2026 - 25.4.2027");
  const gymHead = lines.findIndex((line, index) => index > season && /^kuntosali/iu.test(line));
  if (head < 0 || season <= head || gymHead <= season) throw new Error("Ilopisara hours block changed");
  const section = lines.slice(head, gymHead);
  requireText(section, "Ahlströminkatu 11, 78250 Varkaus", "Ilopisara identity");
  requireText(section, "Vesiliikuntaseurat hyödyntävät hallia myös uimahallin aukioloaikojen ulkopuolella.", "Ilopisara club use");
  const week = Array(7).fill(null);
  for (const rawLine of lines.slice(season + 1, gymHead)) {
    const line = rawLine.replace(/^uimahalli/iu, "");
    const match = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai)\s*(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const index = finWeekdaysLong.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Ilopisara weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Ilopisara weekday timetable");
  const swimWeek = week;
  // Dated exceptions are the table between the section head and the season
  // line. Past rows (4.12, 5.-6.12) are deliberately not guarded: the page
  // may drop them and they precede the edition window.
  const datedText = lines.slice(head, season).join(" ");
  const guard = (pattern, what) => {
    if (!pattern.test(datedText)) throw new Error(`Finnish timetable changed: Ilopisara ${what}`);
  };
  guard(/22\.12\.\s*suljetaan klo 18\.00/iu, "22.12");
  guard(/23\.-26\.12\.\s*SULJETTU/u, "23-26.12");
  guard(/30\.12\.\s*suljetaan klo 18\.00/iu, "30.12");
  guard(/31\.12\.2026-1\.1\.2027\s*SULJETTU/u, "31.12-1.1");
  guard(/6\.1\.\s*avoinna klo 10\.00-16\.00/iu, "6.1");
  guard(/30\.1\.\s*UINTIKILPAILUT\s+allas-?ja saunaosastot\s+suljettu/iu, "30.1");
  guard(/25\.3\.\s*suljetaan klo 18\.00/iu, "25.3");
  guard(/26\.3\.\s*SULJETTU/u, "26.3");
  guard(/27\.-29\.3\.\s*avoinna klo 10\.00-16\.30/iu, "27-29.3");
  const close18 = iso => [{ start: week[weekdayOf(iso)][0].start, end: 18 * 60 }];
  checkWeekday("ti", "2026-12-22");
  checkWeekday("ke", "2026-12-30");
  checkWeekday("la", "2027-01-30");
  const dated = new Map();
  dated.set("2026-12-22", close18("2026-12-22"));
  dated.set("2026-12-23", []);
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", []);
  dated.set("2026-12-30", close18("2026-12-30"));
  dated.set("2026-12-31", []);
  dated.set("2027-01-01", []);
  dated.set("2027-01-06", [parseInterval("10.00-16.00")]);
  dated.set("2027-01-30", []);
  dated.set("2027-03-25", close18("2027-03-25"));
  dated.set("2027-03-26", []);
  for (const day of ["2027-03-27", "2027-03-28", "2027-03-29"]) dated.set(day, [parseInterval("10.00-16.30")]);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// --- Juva Sampola: vesiliikuntakeskussampola.fi/yhteystiedot (+ /hinnasto)
// Week table rows: Liput & kahvio = Allasosasto, Aamu-uinnit Tue/Thu 6-8,
// Vauva- ja perheuinti Sun 9-11 (guided, restricted: NOT general swim, never
// encoded), Kuntosali 5-22 (gym only). Swim ends 30 min before close;
// morning swim ends 7.45, out by 8.00. The entry cutoff (ticket sales end
// 60 min before close) is printed only on the hinnasto page, so the registry
// wires it as extraUrl and it arrives as the 4th argument (Kouvola pattern).
// Morning entry is prepaid/wristband, not walk-in ticket sales, so the entry
// week carries no morning slot.
export function sampolaPoolUrl(id) {
  return id === "fi-vesiliikuntakeskus-sampola"
    ? "https://www.vesiliikuntakeskussampola.fi/yhteystiedot"
    : undefined;
}
export const sampolaHinnastoUrl = "https://vesiliikuntakeskussampola.fi/hinnasto";
export function parseSampolaPool(html, source, id, hinnastoHtml) {
  if (!sampolaPoolUrl(id)) throw new Error(`Not a Sampola pool: ${id}`);
  assertEdition(source);
  if (!hinnastoHtml) throw new Error("Sampola hinnasto page missing");
  const lines = mainLines(html);
  requireText(lines, "Aamu-uinti loppuu 7.45. Hallista täytyy olla ulkona 8.00.", "Sampola morning exit rule");
  requireText(lines, "Uintiaika loppuu 30 min ennen hallin sulkeutumista.", "Sampola swim exit rule");
  requireText(mainLines(hinnastoHtml),
    "Lipunmyynti loppuu tuntia ennen ja uintiaika puoli tuntia ennen hallin sulkeutumista.",
    "Sampola ticket cutoff");
  // First table only: the page repeats each row as a mobile table below.
  const row = label => {
    const index = lines.findIndex(item => item.toLowerCase() === label);
    if (index < 0) throw new Error(`Sampola ${label} row not found`);
    return lines.slice(index + 1, index + 8);
  };
  const intervals = label => {
    const cells = row(label);
    if (cells.length !== 7) throw new Error(`Sampola ${label} row changed`);
    return cells.map(cell => (cell === "-" ? [] : [parseInterval(cell)]));
  };
  const hallWeek = intervals("allasosasto");
  const liputWeek = intervals("liput & kahvio");
  if (JSON.stringify(liputWeek) !== JSON.stringify(hallWeek)) {
    throw new Error("Sampola ticket row drifted from pool row");
  }
  const morningWeek = intervals("aamu-uinnit");
  const babyWeek = intervals("vauva- ja perheuinti");
  const gymWeek = intervals("kuntosali");
  if (!weekIsFull(hallWeek) || hallWeek.some(slots => slots.length !== 1)) {
    throw new Error("Incomplete Sampola weekday timetable");
  }
  const swimWeek = hallWeek.map(slots => applyOffset(slots, -30));
  for (const index of [1, 3]) {
    const morning = morningWeek[index];
    if (morning.length !== 1 || morning[0].end !== parseClock("8.00")) {
      throw new Error("Sampola morning swim changed");
    }
    swimWeek[index] = [{ start: morning[0].start, end: parseClock("7.45") }, ...swimWeek[index]];
  }
  if (morningWeek.some((slots, index) => index !== 1 && index !== 3 && slots.length)) {
    throw new Error("Sampola morning swim changed");
  }
  if (babyWeek.some((slots, index) => index === 6
    ? JSON.stringify(slots) !== JSON.stringify([parseInterval("9-11")]) : slots.length)) {
    throw new Error("Sampola baby swim changed");
  }
  if (gymWeek.some(slots => JSON.stringify(slots) !== JSON.stringify([parseInterval("5-22")]))) {
    throw new Error("Sampola gym row changed");
  }
  const entryWeek = liputWeek.map(slots => applyOffset(slots, -60));
  const head = lines.findIndex(line => line.toLowerCase() === "joulun ja uudenvuoden poikkeusaukioloajat");
  if (head < 0) throw new Error("Sampola Christmas block not found");
  const christmas = lines.slice(head + 1);
  // 6.12 precedes the edition window and is deliberately not guarded.
  requireText(christmas, "23.12. Avoinna 11.00 - 17.00", "Sampola 23.12");
  requireText(christmas, "24. - 25.12. Suljettu", "Sampola 24-25.12");
  requireText(christmas, "26. - 27.12. Avoinna 11.00 - 17.00", "Sampola 26-27.12");
  requireText(christmas, "31.12. Avoinna 11.00 - 17.00", "Sampola 31.12");
  requireText(christmas, "1.1. Suljettu", "Sampola 1.1");
  requireText(christmas, "6.1. Avoinna 11.00 - 17.00", "Sampola 6.1");
  const open = [parseInterval("11.00-17.00")];
  const swimDated = new Map();
  const entryDated = new Map();
  for (const day of ["2026-12-23", "2026-12-26", "2026-12-27", "2026-12-31", "2027-01-06"]) {
    swimDated.set(day, applyOffset(open, -30));
    entryDated.set(day, applyOffset(open, -60));
  }
  for (const day of ["2026-12-24", "2026-12-25", "2027-01-01"]) {
    swimDated.set(day, []);
    entryDated.set(day, []);
  }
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

// --- Kiuruvesi: kiuruvesi.fi .../uimahalli-ja-kuntosali/
// Week lines sit directly under "UIMAHALLIN AUKIOLOAJAT" (raw-verified
// 2026-12-12). Swim ends 20.30 weekdays / 14.30 Sat (= close -30); kassa
// (entry) 15-20 weekdays, 10-14 Sat. Tue/Fri morning swim 6.45-8.00 is a
// separate programme ending Fri 18.12.2026 (spring restart unpublished, so
// it is never extended); no morning kassa is printed, so entry carries no
// morning slot. Christmas: only Sat 26.12 closed is proven ("joulukuun
// lauantait uimahalli suljettu" after Sat 19.12); weekday Christmas /
// New Year / Epiphany hours are NOT published, so those holiday days stay
// unconfirmed via exceptionListForKind — never guessed closed or open.
export function kiuruvesiPoolUrl(id) {
  return id === "fi-kiuruveden-uimahalli"
    ? "https://kiuruvesi.fi/palvelut/liikunta-ja-ulkoilu/liikuntapaikat-ja-luontopolut/uimahalli-ja-kuntosali/"
    : undefined;
}
export function parseKiuruvesiPool(html, source, id) {
  if (!kiuruvesiPoolUrl(id)) throw new Error(`Not a Kiuruvesi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kassa avoinna arkisin klo 15-20 ja lauantaisin klo 10-14.", "Kiuruvesi kassa");
  requireText(lines, "Uintiaika päättyy arkisin klo 20.30 ja lauantaisin klo 14.30.", "Kiuruvesi swim end");
  requireText(lines, "La 19.12. on uimahallin viimeinen lauantain aukiolopäivä klo 10–15, kassa klo 10–14. Tämän jälkeen joulukuun lauantait uimahalli suljettu.", "Kiuruvesi December Saturdays");
  requireText(lines, "Viikolla 51 päättyvät syyskauden aamu-uinnit ja aamuvesijumpat. Viimeinen aamu-uintipäivä on pe 18.12. klo 6.45–8.00", "Kiuruvesi morning swim end");
  requireText(lines, "TIAamu-uinti klo 6.45-8.00", "Kiuruvesi Tuesday morning swim");
  requireText(lines, "PEAamu-uinti klo 6.45-8.00", "Kiuruvesi Friday morning swim");
  const head = lines.findIndex(line => line === "UIMAHALLIN AUKIOLOAJAT");
  if (head < 0) throw new Error("Kiuruvesi hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 8)) {
    const match = /^(MA|TI|KE|TO|PE|LA|SU)\s+(.+)$/u.exec(line);
    if (!match) throw new Error(`Kiuruvesi weekday line changed: ${line}`);
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Kiuruvesi weekday");
    week[index] = match[2] === "SULJETTU" ? [] : [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Kiuruvesi weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  if (swimWeek[0][0].end !== parseClock("20.30") || swimWeek[5][0].end !== parseClock("14.30")) {
    throw new Error("Kiuruvesi swim end drifted from printed rule");
  }
  const entryWeek = week.map((slots, index) => {
    if (!slots.length) return [];
    return [parseInterval(index === 5 ? "10-14" : "15-20")];
  });
  checkWeekday("la", "2026-12-19");
  checkWeekday("la", "2026-12-26");
  checkWeekday("pe", "2026-12-18");
  const swimDated = new Map([["2026-12-26", []]]);
  const entryDated = new Map([["2026-12-26", []]]);
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Kassa", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  // Morning programme only while it is still running; after 18.12 it is
  // dropped rather than republished as an expired programme.
  if (dateIn(source) <= "2026-12-18") {
    const morningWeek = Array.from({ length: 7 }, () => []);
    morningWeek[1] = [parseInterval("6.45-8.00")];
    morningWeek[4] = [parseInterval("6.45-8.00")];
    hours.push(hoursEntry("Aamu-uinti", "swim", morningWeek, editionStart, "2026-12-18", source));
  }
  return { hours, exceptions };
}

// --- Pieksämäki: sport.pieksamaki.fi/liikuntapaikat/uimahalli/aukioloajat/
// Weekly hours exist ONLY in the timetable image (season 1.10-31.12.2026,
// transcribed 2026-12-11/12): allasosasto Mon/Wed/Thu 12-19, Tue/Fri 6-19,
// Sat/Sun 12-18; lipunmyynti Mon-Fri 12-18, Sat/Sun 12-17; swim ends 30 min
// before close (image footer). Tue/Fri 6-12 entry is prepaid-only (guard
// sentence below), so the entry week starts at 12.00 while swim starts
// 6.00. The collector anchors on the exact image URL: a new season image
// throws for human re-transcription instead of publishing stale hours.
// Programme validTo 2026-12-31; the 1.1.2027 closed exception is the last
// proven day, after which the edition assert fails closed (last-good kept).
export function pieksamakiPoolUrl(id) {
  return id === "fi-pieksamaen-uimahalli"
    ? "https://sport.pieksamaki.fi/liikuntapaikat/uimahalli/aukioloajat/"
    : undefined;
}
export function parsePieksamakiPool(html, source, id) {
  if (!pieksamakiPoolUrl(id)) throw new Error(`Not a Pieksämäki pool: ${id}`);
  assertEdition(source, "2027-01-01");
  if (!html.includes("https://sport.pieksamaki.fi/wp-content/uploads/2026/08/syksy2026_Aukiolo.png")) {
    throw new Error("Pieksämäki timetable image changed; re-transcribe before wiring");
  }
  const lines = mainLines(html);
  requireText(lines, "PIEKSÄMÄEN UIMAHALLI", "Pieksämäki identity");
  requireText(lines, "Lipunmyynnin aukioloaikojen ulkopuolisina aikoina kuntosalille ja allasosastolle kulkemiseen tarvitset ennalta ostetut lipputuotteet.", "Pieksämäki prepaid entry");
  const poolWeek = ["12-19", "6-19", "12-19", "12-19", "6-19", "12-18", "12-18"]
    .map(interval => [parseInterval(interval)]);
  const entryWeek = ["12-18", "12-18", "12-18", "12-18", "12-18", "12-17", "12-17"]
    .map(interval => [parseInterval(interval)]);
  const swimWeek = poolWeek.map(slots => applyOffset(slots, -30));
  // Exceptions table: date line followed by lipunmyynti + allasosasto cells.
  const head = lines.findIndex(line => line === "Poikkeukset aukioloajoissa");
  if (head < 0 || lines[head + 1] !== "LIPUNMYYNTI" || lines[head + 2] !== "ALLASOSASTO") {
    throw new Error("Pieksämäki exceptions table changed");
  }
  const rows = new Map();
  for (let index = head + 3; index + 2 < lines.length; index += 3) {
    if (!/^(ma|ti|ke|to|pe|la|su) \d{1,2}\.\d{1,2}\.?(\s|$)/u.test(lines[index])) break;
    rows.set(lines[index], [lines[index + 1], lines[index + 2]]);
  }
  const expected = new Map([
    ["ke 23.12.", ["12:00 – 17:00", "12:00 – 18:00"]],
    ["to 24.12 Jouluaatto", ["SULJETTU", "SULJETTU"]],
    ["pe 25.12. Joulupäivä", ["SULJETTU", "SULJETTU"]],
    ["la 26.12. Tapaninpäivä", ["12:00 – 17:00", "12:00 – 18:00"]],
    ["to 31.12.", ["12:00 – 17:00", "12:00 – 18:00"]],
    ["pe 1.1. Uudenvuodenpäivä", ["SULJETTU", "SULJETTU"]],
  ]);
  for (const [label, cells] of expected) {
    if (JSON.stringify(rows.get(label)) !== JSON.stringify(cells)) {
      throw new Error(`Finnish timetable changed: Pieksämäki ${label}`);
    }
  }
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01");
  const openSwim = applyOffset([parseInterval("12-18")], -30);
  const openEntry = [parseInterval("12-17")];
  const swimDated = new Map();
  const entryDated = new Map();
  for (const day of ["2026-12-23", "2026-12-26", "2026-12-31"]) {
    swimDated.set(day, openSwim);
    entryDated.set(day, openEntry);
  }
  for (const day of ["2026-12-24", "2026-12-25", "2027-01-01"]) {
    swimDated.set(day, []);
    entryDated.set(day, []);
  }
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, "2027-01-01", "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, "2027-01-01", "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, "2026-12-31", source),
    hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, "2026-12-31", source),
  ];
  return { hours, exceptions };
}

// --- Linnoitus (Hamina): hamina.fi .../linnoituksen-uimahalli/
// Hall week under exact "Aukioloajat" (outdoor week is a separate heading
// and is NOT encoded: no outdoor section in catalogue, weather permitting).
// Swim ends 30 min before close; kassa closes 60 min before close.
// Exceptions are the indoor times; bracketed outdoor times ignored.
// 6.1.2027 is not listed -> unconfirmed, never guessed.
export function linnoitusPoolUrl(id) {
  return id === "fi-linnoituksen-uimahalli"
    ? "https://www.hamina.fi/hyvinvointi-vapaa-aika/liikkuva-hamina/liikuntapaikat-ja-tilat/linnoituksen-uimahalli/"
    : undefined;
}
export function parseLinnoitusPool(html, source, id) {
  if (!linnoitusPoolUrl(id)) throw new Error(`Not a Linnoitus pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Poikkeusaukioloajat 2026 (ulkoaltaiden aukiolo ilmoitettu suluissa)", "Linnoitus exceptions head");
  requireText(lines, "Kassa suljetaan tuntia ennen hallin sulkemista.", "Linnoitus kassa");
  requireText(lines, "Uintiaika on kaksi tuntia ja se päättyy 30 min ennen sulkemisaikaa.", "Linnoitus swim end");
  const head = lines.findIndex(line => line === "Aukioloajat");
  if (head < 0) throw new Error("Linnoitus hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 5)) {
    const match = /^([a-zåäö-]+)\s+(\S+)$/u.exec(line);
    if (!match) throw new Error(`Linnoitus weekday line changed: ${line}`);
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Linnoitus weekday");
      week[index] = [parseInterval(match[2])];
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Linnoitus weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = week.map(slots => applyOffset(slots, -60));
  const expected = new Map([
    ["5.12. Lauantai 9.00-14.00 (10.00-13.00)", "2026-12-05", "la", "9.00-14.00"],
    ["6.12. Sunnuntai SULJETTU", "2026-12-06", "su", null],
    ["23.12. Keskiviikko 6.30-14.00 (9.00-13.00)", "2026-12-23", "ke", "6.30-14.00"],
    ["31.12. Torstai 6.30-14.00 (9.00-13.00)", "2026-12-31", "to", "6.30-14.00"],
    ["1.1. Perjantai SULJETTU", "2027-01-01", "pe", null],
  ].map(([line, day, short, interval]) => [line, { day, short, interval }]));
  for (const [line, { day, short }] of expected) {
    requireText(lines, line, `Linnoitus ${day}`);
    checkWeekday(short, day);
  }
  requireText(lines, "24.-26.12. to-la SULJETTU", "Linnoitus Christmas");
  checkWeekday("to", "2026-12-24"); checkWeekday("pe", "2026-12-25"); checkWeekday("la", "2026-12-26");
  const swimDated = new Map(), entryDated = new Map();
  for (const { day, interval } of expected.values()) {
    swimDated.set(day, interval ? applyOffset([parseInterval(interval)], -30) : []);
    entryDated.set(day, interval ? applyOffset([parseInterval(interval)], -60) : []);
  }
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26"]) {
    swimDated.set(day, []); entryDated.set(day, []);
  }
  const exceptions = [
    ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Kassa", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Tanhuvaara Sport Spa: tanhuvaara.fi/sport-spa/
// Printed week is spa opening; swim ends 30 min before close (guard
// sentence). No entry/kassa cutoff is printed, so no entry programme is
// encoded (never invented). Christmas/New Year days are OPEN with printed
// hours; 6.1 is not listed -> unconfirmed. Wed 23.12 keeps the standing
// 16:00 opening (not in the Christmas list) and the pinned candle swim
// "ke 23.12. klo 19.15-20.30 (altailta poistuminen 20.30)" extends pool
// exit to 20:30, so swim that day is 16:00-20:30 (union, overlapping).
// Maintenance closure 11.-12.1.2027 is a dated closed exception for swim.
export function tanhuvaaraPoolUrl(id) {
  return id === "fi-tanhuvaara-sport-spa" ? "https://tanhuvaara.fi/sport-spa/" : undefined;
}
export function parseTanhuvaaraPool(html, source, id) {
  if (!tanhuvaaraPoolUrl(id)) throw new Error(`Not a Tanhuvaara pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkemista.", "Tanhuvaara swim end");
  requireText(lines, "Sport Spa suljettuna 11.-12.1.2027 huoltotöiden vuoksi.", "Tanhuvaara maintenance");
  requireText(lines, "ke 23.12. klo 19.15-20.30 (altailta poistuminen 20.30)", "Tanhuvaara candle swim");
  const head = lines.findIndex(line => line === "Aukioloajat:");
  if (head < 0) throw new Error("Tanhuvaara hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 4)) {
    const match = /^([A-Za-zåäöÅÄÖ-]+) klo (\S+)$/u.exec(line);
    if (!match) throw new Error(`Tanhuvaara weekday line changed: ${line}`);
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Tanhuvaara weekday");
      week[index] = [parseInterval(match[2])];
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Tanhuvaara weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const dated = new Map();
  const rows = [
    ["to 24.12. klo 10:00-16:00", "2026-12-24", "to", "10:00-16:00"],
    ["pe 25.12. klo 12:00-20:00", "2026-12-25", "pe", "12:00-20:00"],
    ["la 26.12. klo 12:00-20:00", "2026-12-26", "la", "12:00-20:00"],
    ["To 31.12. klo 11:00-17:30", "2026-12-31", "to", "11:00-17:30"],
    ["Pe 1.1.2027 klo 11:00-17:30", "2027-01-01", "pe", "11:00-17:30"],
  ];
  for (const [line, day, short, interval] of rows) {
    requireText(lines, line, `Tanhuvaara ${day}`);
    checkWeekday(short, day);
    dated.set(day, applyOffset([parseInterval(interval)], -30));
  }
  checkWeekday("ke", "2026-12-23");
  // Candle swim 19:15-20:30 overlaps normal Wed swim (ends 20:00), so the
  // union is continuous; fail closed if the week ever stops overlapping.
  if (swimWeek[2][0].end < 19 * 60 + 15) throw new Error("Tanhuvaara candle swim no longer overlaps normal swim");
  dated.set("2026-12-23", [{ start: swimWeek[2][0].start, end: 20 * 60 + 30 }]);
  checkWeekday("ma", "2027-01-11"); checkWeekday("ti", "2027-01-12");
  dated.set("2027-01-11", []); dated.set("2027-01-12", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// `until` defaults to the shared edition end; a parser whose official
// season + exception list prove February (Heinola, Tervakoski) passes its
// own later end so the exception window matches its programme validity.
const datedExceptions = (swimDated, entryDated, until = editionUntil) => [
  ...exceptionListForKind(swimDated, finHolidayDays, editionStart, until, "swim"),
  ...(entryDated ? exceptionListForKind(entryDated, finHolidayDays, editionStart, until, "entry") : []),
];

// --- Hyvinkää Sveitsin uimala (indoor section only; outdoor pools closed
// per the same page). hyvinkaa.fi .../sveitsin-uimala/ (raw-verified
// 2026-12-12). Hall week Ma,ti,to&pe 6.30-21, Ke 12.30-21, La-su
// 10.30-19; swim ends 30 min before close, kassa closes 1 h before close
// (entry start = hall open). Exception list (updated 3.11.2026) is
// exhaustive through 6.1: 24/25/26.12 + 1.1 + 6.1 are 10.30-19 (kassa
// 18.00), 31.12 is 6.30-21 (kassa 20.00); the parenthetical is the kassa
// close and must equal close-60. 23.12 is absent from the list, so it
// keeps ordinary Wednesday hours. The 1.1 line prints a typo separator
// ("10.30.19.00"); it is guarded verbatim and read as 10.30-19.00, the
// same interval as the other four listed holidays.
export function hyvinkaaPoolUrl(id) {
  return id === "fi-hyvinkaan-sveitsin-uimala"
    ? "https://www.hyvinkaa.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/sveitsin-uimala/"
    : undefined;
}
export function parseHyvinkaaPool(html, source, id) {
  if (!hyvinkaaPoolUrl(id)) throw new Error(`Not a Hyvinkää pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Teerimäenkatu 6, 05900 Hyvinkää", "Hyvinkää identity");
  requireText(lines, "Uintiaika päättyy 30 min ennen uimalan sulkemista.", "Hyvinkää swim end");
  requireText(lines, "Kassa suljetaan 1 h ennen uimalan sulkemista.", "Hyvinkää kassa");
  requireText(lines, "Ulkoaltaat (pl. ulkokylmäallas) on suljettu.", "Hyvinkää outdoor closed");
  requireText(lines, "1.1.2027 Uudenvuodenpäivä klo 10.30.19.00 (18.00)", "Hyvinkää 1.1 typo line");
  const head = lines.findIndex((line, index) => line === "Aukioloajat" &&
    (lines[index + 1] ?? "").startsWith("Ma, ti, to & pe klo "));
  if (head < 0) throw new Error("Hyvinkää hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 4)) {
    const match = /^(.+?) klo (\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/u.exec(line);
    if (!match) throw new Error(`Hyvinkää weekday line changed: ${line}`);
    const interval = parseInterval(match[2]);
    for (const token of match[1].toLowerCase().split(/[\s,&]+/u).filter(Boolean)) {
      const range = token.split("-");
      const indices = range.length === 2
        ? Array.from({ length: finWeekdaysShort.indexOf(range[1]) - finWeekdaysShort.indexOf(range[0]) + 1 },
            (_, offset) => finWeekdaysShort.indexOf(range[0]) + offset)
        : [finWeekdaysShort.indexOf(token)];
      for (const index of indices) {
        if (index < 0 || week[index] !== null) throw new Error(`Hyvinkää weekday group changed: ${line}`);
        week[index] = [interval];
      }
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Hyvinkää weekday timetable");
  const exHead = lines.findIndex(line => line === "Poikkeusaukioloajat");
  if (exHead < 0) throw new Error("Hyvinkää exceptions block changed");
  const swimDated = new Map([["2026-12-23", applyOffset(week[2], -30)]]);
  const entryDated = new Map([["2026-12-23", applyOffset(week[2], -60)]]);
  const expected = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
  const seen = [];
  for (const line of lines.slice(exHead + 1, exHead + 7)) {
    const match = /^(\d{1,2})\.(\d{1,2})\.(\d{4}) .+ klo (\d{1,2}\.\d{2})[.-](\d{1,2}\.\d{2}) \((\d{1,2}\.\d{2})\)$/u.exec(line);
    if (!match) throw new Error(`Hyvinkää exception line changed: ${line}`);
    const day = `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`;
    const hall = [{ start: parseClock(match[4]), end: parseClock(match[5]) }];
    if (parseClock(match[6]) !== hall[0].end - 60) throw new Error(`Hyvinkää kassa close drifted: ${line}`);
    seen.push(day);
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  if (JSON.stringify(seen) !== JSON.stringify(expected)) throw new Error("Hyvinkää exception dates changed");
  checkWeekday("ke", "2026-12-23");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Kirkkonummen uimahalli: kirkkonummi.fi/uimahalli/ (raw-verified
// 2026-12-12). Hall week Ma 7-21, Ti 6-21, Ke 10-21, To 6-21, Pe 7-21,
// La-Su 10-18; swim ends 30 min before close, kassa closes 1 h before
// close (entry start = hall open). Exceptions: 23.12 annual maintenance
// closed, 24-25.12 closed, 26.12 10-18, 31.12 6-15 (kassa 14.00),
// 1.1 closed. 6.1 is not published (list ends 1.1), so it stays
// unconfirmed, never guessed.
export function kirkkonummiPoolUrl(id) {
  return id === "fi-kirkkonummen-uimahalli" ? "https://kirkkonummi.fi/uimahalli/" : undefined;
}
export function parseKirkkonummiPool(html, source, id) {
  if (!kirkkonummiPoolUrl(id)) throw new Error(`Not a Kirkkonummi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Gesterbyntie 41, 02400 Kirkkonummi", "Kirkkonummi identity");
  requireText(lines, "Kassa sulkeutuu tuntia ennen hallin sulkeutumista. Uintiaika päättyy puolituntia ennen hallin sulkeutumista.", "Kirkkonummi exit rule");
  const head = lines.findIndex((line, index) => line === "Aukioloajat" &&
    /^Ma \d/u.test(lines[index + 1] ?? ""));
  if (head < 0) throw new Error("Kirkkonummi hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 8)) {
    const match = /^(Ma|Ti|Ke|To|Pe|La|Su) (\d{1,2}\.\d{2} – \d{1,2}\.\d{2})$/u.exec(line);
    if (!match) throw new Error(`Kirkkonummi weekday line changed: ${line}`);
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Kirkkonummi weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Kirkkonummi weekday timetable");
  const expected = new Map([
    ["23.12. Vuosihuolto SULJETTU", ["2026-12-23", null]],
    ["24.–25.12. Jouluaatto ja -päivä SULJETTU", [null, null]],
    ["26.12. Tapaninpäivä 10.00–18.00", ["2026-12-26", "10.00-18.00"]],
    ["31.12. Uudenvuodenaatto 6.00–15.00 (kassa sulkeutuu klo 14.00)", ["2026-12-31", "6.00-15.00"]],
    ["1.1.2027 Uudenvuodenpäivä SULJETTU", ["2027-01-01", null]],
  ]);
  const exHead = lines.findIndex(line => line === "Poikkeavat aukioloajat");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 1, exHead + 6)) !== JSON.stringify([...expected.keys()])) {
    throw new Error("Kirkkonummi exceptions changed");
  }
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [day, interval] of expected.values()) {
    if (!day) continue;
    const hall = interval ? [parseInterval(interval)] : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  for (const day of ["2026-12-24", "2026-12-25"]) {
    swimDated.set(day, []);
    entryDated.set(day, []);
  }
  checkWeekday("ke", "2026-12-23");
  checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Rajamäen uimahalli (Nurmijärvi): rajamaen-uh.fi/aukioloajat/
// (raw-verified 2026-12-12). Hall week from 3.8.2026: Ma-Ti-Ke 6-21,
// To 10-21, Pe 6-21, La-Su 10-19; pool department closes 15 min before
// the hall, so swim end = close-15. No kassa/entry rule is published, so
// no entry programme is encoded (entry stays unknown). Exceptions:
// 24.12 6-10 (Christmas Eve morning sauna/swim, corroborated by the
// dated news post), 25-26.12 closed, 31.12 10-16, 1.1 closed. 23.12 is
// absent from the list (ordinary Wednesday); 6.1 is not published (list
// ends 1.1) and stays unconfirmed.
export function rajamakiPoolUrl(id) {
  return id === "fi-rajamaen-uimahalli" ? "https://www.rajamaen-uh.fi/aukioloajat/" : undefined;
}
export function parseRajamakiPool(html, source, id) {
  if (!rajamakiPoolUrl(id)) throw new Error(`Not a Rajamäki pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Voimassa 3.8.2026 alkaen", "Rajamäki edition");
  requireText(lines, "Allasosasto sulkeutuu 15 min. ennen uimahalli sulkeutumista.", "Rajamäki pool close");
  requireText(lines, "Saunat käytössä vain allasosaston aukioloaikoina.", "Rajamäki sauna scope");
  const head = lines.findIndex((line, index) => line === "Aukioloajat" &&
    lines[index + 1] === "Maanantai, tiistai ja keskiviikko");
  if (head < 0) throw new Error("Rajamäki hours block changed");
  const groups = [
    ["Maanantai, tiistai ja keskiviikko", [0, 1, 2]],
    ["Torstai", [3]],
    ["Perjantai", [4]],
    ["Lauantai ja sunnuntai", [5, 6]],
  ];
  const week = Array(7).fill(null);
  groups.forEach(([label, indices], group) => {
    if (lines[head + 1 + group * 2] !== label) throw new Error(`Rajamäki weekday label changed: ${label}`);
    const interval = parseInterval(lines[head + 2 + group * 2]);
    for (const index of indices) week[index] = [interval];
  });
  if (!weekIsFull(week)) throw new Error("Incomplete Rajamäki weekday timetable");
  const exHead = lines.findIndex(line => line === "Poikkeusaukioloajat");
  if (exHead < 0) throw new Error("Rajamäki exceptions block changed");
  const rows = new Map();
  for (let index = exHead + 1; index + 2 < lines.length; index += 3) {
    if (!/^\d{1,2}( – \d{1,2})?\.\d{1,2}\.\d{4}$/u.test(lines[index])) break;
    rows.set(lines[index], [lines[index + 1], lines[index + 2]]);
  }
  const expected = new Map([
    ["24.12.2026", ["Jouluaatto", "6:00 – 10:00"]],
    ["25 – 26.12.2026", ["Joulupäivät", "Suljettu"]],
    ["31.12.2026", ["Uudenvuodenaatto", "10:00 – 16:00"]],
    ["1.1.2027", ["Uudenvuodenpäivä", "Suljettu"]],
  ]);
  for (const [label, cells] of expected) {
    if (JSON.stringify(rows.get(label)) !== JSON.stringify(cells)) {
      throw new Error(`Rajamäki exception changed: ${label}`);
    }
  }
  const swim = interval => applyOffset([parseInterval(interval)], -15);
  const swimDated = new Map([
    ["2026-12-23", applyOffset(week[2], -15)],
    ["2026-12-24", swim("6:00-10:00")],
    ["2026-12-25", []],
    ["2026-12-26", []],
    ["2026-12-31", swim("10:00-16:00")],
    ["2027-01-01", []],
  ]);
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -15)), editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null),
  };
}

// --- Virkistysuimala Neidonkeidas (Lohja): neidonkeidas.fi/aukioloajat/
// (raw-verified 2026-12-12). Hall week from 31.8.2026: Ma 8-21,
// Ti-Pe 6-21, La-Su 10-18, but pool areas open 6.15 Tue-Fri and close
// 15 min before the hall; kassa opens 8.00 Wed-Fri (6.00 Tue, hall open
// otherwise) and closes 1 h before close. The customer-service week
// printed below (Ma 8-20, Ti 6-20, Ke-Pe 8-20, La-Su 10-17) is exactly
// that entry week and is parsed as a cross-check. Exceptions: 23.12 and
// 31.12 6-18 (**), 24-25.12 closed, 1.1 closed, 5.1 6-18 (*),
// 6.1 10-18. 26.12 is absent from the exhaustive list between 25.12 and
// 31.12, so it keeps ordinary Saturday hours.
export function neidonkeidasPoolUrl(id) {
  return id === "fi-virkistysuimala-neidonkeidas" ? "https://www.neidonkeidas.fi/aukioloajat/" : undefined;
}
export function parseNeidonkeidasPool(html, source, id) {
  if (!neidonkeidasPoolUrl(id)) throw new Error(`Not a Neidonkeidas pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "31.8.2026 alkaen", "Neidonkeidas edition");
  requireText(lines, "* allastilat aukeavat klo 6.15", "Neidonkeidas pool open");
  requireText(lines, "** allastilat aukeavat klo 6.15, kassa aukeaa klo 8.00", "Neidonkeidas kassa open");
  requireText(lines, "Kassa sulkeutuu tuntia ennen sulkemisaikaa, allastilat 15 min. ennen sulkemisaikaa.", "Neidonkeidas exit rule");
  requireText(lines, "Runokatu 1, 08100 Lohja", "Neidonkeidas identity");
  const parseWeek = (start, what) => {
    const week = Array(7).fill(null);
    for (const line of lines.slice(start, start + 7)) {
      const match = /^(ma|ti|ke|to|pe|la|su) klo (\d{1,2}\.\d{2} – \d{1,2}\.\d{2})(\*\*?)?$/u.exec(line);
      if (!match) throw new Error(`Neidonkeidas ${what} line changed: ${line}`);
      const index = finWeekdaysShort.indexOf(match[1]);
      if (week[index] !== null) throw new Error(`Duplicate Neidonkeidas ${what} weekday`);
      week[index] = { interval: parseInterval(match[2]), mark: match[3] ?? "" };
    }
    if (!weekIsFull(week)) throw new Error(`Incomplete Neidonkeidas ${what} timetable`);
    return week;
  };
  const editionHeads = lines.flatMap((line, index) => line === "31.8.2026 alkaen" ? [index] : []);
  if (editionHeads.length !== 2) throw new Error("Neidonkeidas edition blocks changed");
  const hall = parseWeek(editionHeads[0] + 1, "hall");
  if (JSON.stringify(hall.map(day => day.mark)) !== JSON.stringify(["", "*", "**", "**", "**", "", ""])) {
    throw new Error("Neidonkeidas footnote marks changed");
  }
  const swimWeek = hall.map(({ interval, mark }) =>
    [{ start: mark ? parseClock("6.15") : interval.start, end: interval.end - 15 }]);
  const entryWeek = hall.map(({ interval, mark }) =>
    [{ start: mark === "**" ? parseClock("8.00") : interval.start, end: interval.end - 60 }]);
  const service = parseWeek(editionHeads[1] + 1, "customer service");
  if (JSON.stringify(service.map(day => [day.interval])) !== JSON.stringify(entryWeek)) {
    throw new Error("Neidonkeidas customer-service week no longer matches entry week");
  }
  const exHead = lines.findIndex(line => line === "Poikkeavat aukioloajat");
  const expectedLines = [
    "ke 23.12. 6.00 – 18.00**", "to 24.12. suljettu", "pe 25.12. suljettu",
    "to 31.12. 6.00 – 18.00**", "pe 1.1. suljettu", "ti 5.1. klo 6.00 – 18.00*",
    "ke 6.1. klo 10.00 – 18.00",
  ];
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 1, exHead + 8)) !== JSON.stringify(expectedLines)) {
    throw new Error("Neidonkeidas exceptions changed");
  }
  const swimDated = new Map([
    ["2026-12-23", [{ start: parseClock("6.15"), end: parseClock("17.45") }]],
    ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", swimWeek[5]],
    ["2026-12-31", [{ start: parseClock("6.15"), end: parseClock("17.45") }]],
    ["2027-01-01", []],
    ["2027-01-05", [{ start: parseClock("6.15"), end: parseClock("17.45") }]],
    ["2027-01-06", [{ start: parseClock("10.00"), end: parseClock("17.45") }]],
  ]);
  const entryDated = new Map([
    ["2026-12-23", [parseInterval("8.00-17.00")]],
    ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", entryWeek[5]],
    ["2026-12-31", [parseInterval("8.00-17.00")]],
    ["2027-01-01", []],
    ["2027-01-05", [parseInterval("6.00-17.00")]],
    ["2027-01-06", [parseInterval("10.00-17.00")]],
  ]);
  checkWeekday("ke", "2026-12-23");
  checkWeekday("la", "2026-12-26");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Vihdin uimahalli (Nummela): vihti.fi .../liikunta/uimahalli/
// (raw-verified 2026-12-12, page updated 12.11.2026). Printed week
// 3.8.2026-24.6.2027 IS public swim time with kassa hours beside it:
// Ma 13-19.30, Ti/To 6-8 + 13-19.45, Ke/Pe 13-19.45, La 9-16.45,
// Su closed; kassa Ma-Pe 13-19, La 9-16. Morning swims have no kassa
// and wristband entry 12-13 is partial, so entry is the kassa week
// only. Exceptions (all 12 printed lines guarded): 23.12 swim 10-15,
// 24-27.12 closed, 31.12 swim 6-8 + 10-15, 1.1 closed, 6.1 swim
// 10-17. Kassa hours for open exception days are not printed, so
// those entry exceptions stay unconfirmed, never guessed.
export function vihtiPoolUrl(id) {
  return id === "fi-vihdin-uimahalli"
    ? "https://www.vihti.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/"
    : undefined;
}
export function parseVihtiPool(html, source, id) {
  if (!vihtiPoolUrl(id)) throw new Error(`Not a Vihti pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Hiidenvedentie 3, 03100 Nummela", "Vihti identity");
  requireText(lines, "Sisään pääsee vain etukäteen ladatulla rannekkeella ma-ti ja to-pe klo 12.00-13.00", "Vihti wristband entry");
  requireText(lines, "Sunnuntaisin uimahalli on suljettu yleisövuoroilta", "Vihti Sunday closed");
  const head = lines.findIndex(line => line === "Yleisöuinti ja kassa ma 3.8.2026 – to 24.6.2027");
  if (head < 0) throw new Error("Vihti hours block changed");
  const swimWeek = Array(7).fill(null);
  const entryWeek = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 7)) {
    const match = /^(Maanantai|Tiistai|Keskiviikko|Torstai|Perjantai|Lauantai) klo (.+?) ja kassa klo (\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/u.exec(line);
    if (!match) throw new Error(`Vihti weekday line changed: ${line}`);
    const index = finWeekdaysLong.indexOf(match[1].toLowerCase());
    if (swimWeek[index] !== null) throw new Error("Duplicate Vihti weekday");
    swimWeek[index] = match[2].split(" ja ").map(parseInterval);
    entryWeek[index] = [parseInterval(match[3])];
  }
  swimWeek[6] = [];
  entryWeek[6] = [];
  if (swimWeek.some(slots => slots === null)) throw new Error("Incomplete Vihti weekday timetable");
  const exHead = lines.findIndex(line => line === "Poikkeavat aukioloajat");
  const expected = [
    "ke 23.12. klo 10.00-15.00", "to 24. – su 27.12. suljettu",
    "to 31.12. klo 6.00-8.00 ja 10.00-15.00", "pe 1.1. suljettu",
    "ke 6.1. klo 10.00-17.00", "to 25.3. klo 6.00-8.00 ja 12.00-17.00",
    "pe 26.3. suljettu", "ma 29.3. suljettu", "pe 30.4. klo 12.00-15.00",
    "la 1.5. suljettu", "to 6.5. klo 10.00-17.00", "to 24.6. klo 10.00-15.00",
  ];
  const sameExpected = rows => JSON.stringify(lines.slice(exHead + 1, exHead + 1 + rows.length)) === JSON.stringify(rows);
  // On 31 December the municipality removed only the two expired Christmas
  // rows; the remaining New Year and spring programme is identical.
  if (exHead < 0 || !sameExpected(expected) &&
      !(dateIn(source)>="2026-12-28" && sameExpected(expected.slice(2)))) {
    throw new Error("Vihti exceptions changed");
  }
  const swimDated = new Map([
    ["2026-12-23", [parseInterval("10.00-15.00")]],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []], ["2026-12-27", []],
    ["2026-12-31", [parseInterval("6.00-8.00"), parseInterval("10.00-15.00")]],
    ["2027-01-01", []],
    ["2027-01-06", [parseInterval("10.00-17.00")]],
  ]);
  const entryDated = new Map([
    ["2026-12-23", "unconfirmed"],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []], ["2026-12-27", []],
    ["2026-12-31", "unconfirmed"],
    ["2027-01-01", []],
    ["2027-01-06", "unconfirmed"],
  ]);
  checkWeekday("ke", "2026-12-23");
  checkWeekday("su", "2026-12-27");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Saukko, Iisalmen uimahalli: iisalmi.fi .../saukkouimahalli/
// (raw-verified 2026-12-12). Hall week Ma/Ke/Pe 9-21, Ti/To 6-21,
// La-Su 11-18; lipunmyynti/doors close 1 h before close, swim ends
// 30 min before close (entry start = hall open). The sarjaranneke gym
// week (5-23) is NOT swim/entry and is guarded only to keep it out.
// Christmas/New Year list 21.12.2026-7.1.2027 is exhaustive and pinned
// line-for-line: 23.12 9-18, 24-25.12 closed, 26-27.12 11-18,
// 31.12 6-18, 1.1 closed, 2-3.1 11-18, 5.1 9-21 (not the ordinary
// Tuesday 6-21), 6.1 11-18; 21/22/28/29/30.12, 4.1, 7.1 ordinary.
// The jumppa-allas Pseudomonas notice (9.12.2026) is a single-pool
// closure, not a hall closure, and is deliberately not pinned.
export function saukkoPoolUrl(id) {
  return id === "fi-saukko-iisalmen-uimahalli"
    ? "https://iisalmi.fi/vapaa-aika/liikunta/saukkouimahalli/"
    : undefined;
}
export function parseSaukkoPool(html, source, id) {
  if (!saukkoPoolUrl(id)) throw new Error(`Not a Saukko pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "SAUKKO – Iisalmen uimahalli", "Saukko identity");
  requireText(lines, "Joukolankatu 15, 74120 Iisalmi", "Saukko address");
  requireText(lines, "Uimahallin ja kuntosalin lipunmyynti sekä ovet sulkeutuvat tunti ennen sulkemisaikaa. Uintiaika päättyy puoli tuntia ennen sulkemisaikaa.", "Saukko exit rule");
  requireText(lines, "Kuntosali auki sarjarannekkeella joka päivä klo 5–23, paitsi keskiviikkoisin klo 6–23.", "Saukko gym scope");
  const head = lines.findIndex((line, index) => line === "Uimahallin ja kuntosalin aukioloajat" &&
    lines[index + 1] === "Joukolankatu 15, 74120 Iisalmi");
  if (head < 0) throw new Error("Saukko hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 2, head + 9)) {
    const match = /^(maanantai|tiistai|keskiviikko|torstai|perjantai|lauantai|sunnuntai) klo (\d{1,2}–\d{1,2})$/u.exec(line);
    if (!match) throw new Error(`Saukko weekday line changed: ${line}`);
    const index = finWeekdaysLong.indexOf(match[1]);
    if (week[index] !== null) throw new Error("Duplicate Saukko weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Saukko weekday timetable");
  if (lines[head + 10] !== "Uimahallin ja kuntosalin lipunmyynti sekä ovet sulkeutuvat tunti ennen sulkemisaikaa. Uintiaika päättyy puoli tuntia ennen sulkemisaikaa." ||
      !(lines[head + 11] ?? "").startsWith("Kuntosali auki sarjarannekkeella")) {
    throw new Error("Saukko exit/gym lines changed");
  }
  const rows = [
    ["maanantai 21.12. klo 9–21", "2026-12-21", "9-21"],
    ["tiistai 22.12. klo 6–21", "2026-12-22", "6-21"],
    ["keskiviikko 23.12. klo 9–18", "2026-12-23", "9-18"],
    ["torstai 24.12. suljettu", "2026-12-24", null],
    ["perjantai 25.12. suljettu", "2026-12-25", null],
    ["lauantai 26.12. klo 11–18", "2026-12-26", "11-18"],
    ["sunnuntai 27.12. klo 11–18", "2026-12-27", "11-18"],
    ["maanantai 28.12. klo 9–21", "2026-12-28", "9-21"],
    ["tiistai 29.12. klo 6–21", "2026-12-29", "6-21"],
    ["keskiviikko 30.12. klo 9–21", "2026-12-30", "9-21"],
    ["torstai 31.12. klo 6–18", "2026-12-31", "6-18"],
    ["perjantai 1.1. suljettu", "2027-01-01", null],
    ["lauantai 2.1. klo 11–18", "2027-01-02", "11-18"],
    ["sunnuntai 3.1. klo 11–18", "2027-01-03", "11-18"],
    ["maanantai 4.1. klo 9–21", "2027-01-04", "9-21"],
    ["tiistai 5.1. klo 9–21", "2027-01-05", "9-21"],
    ["keskiviikko 6.1. klo 11–18", "2027-01-06", "11-18"],
    ["torstai 7.1. klo 6–21", "2027-01-07", "6-21"],
  ];
  const exHead = lines.findIndex((line, index) => line === "Joulun ja uuden vuoden aukioloajat" &&
    lines[index + 1] === "Joulun ja uuden vuoden aukioloajat");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 2, exHead + 20)) !==
      JSON.stringify(rows.map(([line]) => line))) {
    throw new Error("Saukko Christmas programme changed");
  }
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [, day, interval] of rows) {
    const hall = interval ? [parseInterval(interval)] : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  checkWeekday("ke", "2026-12-23");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Hollolan uimahalli: hollola.fi/vapaa-aika/liikunta/uimahalli/
// (raw-verified 2026-12-12). The page has NO h1 (h2 "Hollolan
// uimahalli", canonical exact), so it cannot go through
// fi-municipal-additions readPage, which requires exactly one h1;
// identity here is the address sentence + the duplicated hours block.
// The sidebar hours/exceptions block is rendered twice in <main>;
// both copies must stay byte-identical or the parse throws. Hall week
// Ma/Ke 8-21, Ti/To 6-21, Pe 14-21, La-Su 11-17; lipunmyynti closes
// 1 h before close, swim ends 30 min before close. Exceptions 2026:
// 6.12 closed (before edition start, pinned but not emitted),
// 23.12 8-15, 24-25.12 closed, 26.12 11-17, 31.12 6-15, 1.1 closed,
// 6.1 11-17. The spring/summer rows below them are pinned as part of
// the duplicated block but fall after editionUntil and are not
// emitted; re-review before extending the edition. The card-only gym
// week (6-21) is not swim/entry.
export function hollolaPoolUrl(id) {
  return id === "fi-hollolan-uimahalli"
    ? "https://hollola.fi/vapaa-aika/liikunta/uimahalli/"
    : undefined;
}
export function parseHollolaPool(html, source, id) {
  if (!hollolaPoolUrl(id)) throw new Error(`Not a Hollola pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Salpakankaan kuntakeskuksessa sijaitseva Hollolan uimahalli (Terveystie 8, 15870 Hollola)", "Hollola identity");
  requireText(lines, "Lipunmyynti suljetaan 1 tunti ennen sulkeutumista.", "Hollola kassa");
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkeutumista.", "Hollola swim end");
  const heads = lines.flatMap((line, index) => line === "Hollolan uimahallin aukioloajat" ? [index] : []);
  if (heads.length !== 2) throw new Error("Hollola hours blocks changed");
  const block = lines.slice(heads[0], heads[0] + 52);
  if (JSON.stringify(block) !== JSON.stringify(lines.slice(heads[1], heads[1] + 52))) {
    throw new Error("Hollola duplicated hours blocks diverge");
  }
  const week = Array(7).fill(null);
  for (let day = 0; day < 7; day += 1) {
    const label = block[1 + day * 2];
    const index = finWeekdaysLong.indexOf(label.toLowerCase());
    const match = /^klo (\d{1,2}-\d{1,2})$/u.exec(block[2 + day * 2] ?? "");
    if (index !== day || !match) throw new Error(`Hollola weekday line changed: ${label}`);
    week[index] = [parseInterval(match[1])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Hollola weekday timetable");
  const expected = [
    "Uimahallin poikkeavat aukioloajat 2026",
    "itsenäisyyspäivä su 6.12.", "suljettu",
    "aatonaatto ke 23.12.", "klo 8-15",
    "jouluaatto to 24.12.", "suljettu",
    "joulupäivä pe 25.12.", "suljettu",
    "tapaninpäivä la 26.12.", "klo 11–17",
    "uudenvuodenaatto to 31.12.", "klo 6–15",
    "uudenvuodenpäivä pe 1.1.", "suljettu",
    "loppiainen ke 6.1.", "11-17",
  ];
  if (block[16] !== "Lipunmyynti suljetaan 1 tunti ennen sulkeutumista." ||
      block[17] !== "Uintiaika päättyy 30 minuuttia ennen sulkeutumista." ||
      block[18] !== "Uimahallin kahvio palvelee lipunmyynnin aukioloaikoina.") {
    throw new Error("Hollola exit-rule lines changed");
  }
  if (JSON.stringify(block.slice(19, 36)) !== JSON.stringify(expected)) {
    throw new Error("Hollola exceptions changed");
  }
  const dated = [
    ["2026-12-23", "8-15"], ["2026-12-24", null], ["2026-12-25", null],
    ["2026-12-26", "11-17"], ["2026-12-31", "6-15"],
    ["2027-01-01", null], ["2027-01-06", "11-17"],
  ];
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [day, interval] of dated) {
    const hall = interval ? [parseInterval(interval)] : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  checkWeekday("ke", "2026-12-23");
  checkWeekday("la", "2026-12-26");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Heinolan uimahalli: heinola.fi .../uimahalli/uimahallin-aukioloajat/
// (raw-verified 2026-12-12). Hours live on this subpage, which has NO
// h1 (canonical exact, title "Uimahallin aukioloajat - Heinola"), so
// it cannot go through fi-municipal-additions readPage; identity here
// is the contact block (Urheilukatu 3 / uimahalli@heinola.fi) plus the
// dated edition line. Hall week 31.8.2026-2.5.2027: Ma/Pe 12-19.30,
// Ti-Ke-To 8-20, La-Su 10-16; ulko-ovi/kassa close 1 h before close,
// pool areas must be left 30 min before close. Aamu-uinti Ti/To 6-8
// is sarjakortti-only (restricted session, "ei aamu-uintia" in the
// Christmas list), so it does NOT extend the public swim week; the
// line is guarded so a change forces re-review. Exceptions:
// 21-22.12 12-19.30, 23-25.12 closed, 26-27.12 10-16,
// 28-30.12 12-19.30, 31.12.2026-1.1.2027 closed, 6.1 10-16.
// February 2027 (checked 2026-12-12, C r12): the printed season runs to
// 2.5.2027 and the Poikkeusajat list spans it — after 6.1 it jumps to
// 26.3 closed, 29.3 10-16, 30.4 closed, 1.5 closed, then the
// 3.5.-30.5.2027 week (9.5 closed) — with no February row and no FI
// holiday in February, so the standing week holds every February date.
// Edition therefore ends 2027-02-28 for this parser only; March-May is
// NOT claimed (spring exceptions are pinned below, not emitted). The
// whole list through the May week is pinned line-exact and any February
// date token after the hours block throws, so a new February exception
// row fails closed instead of being silently ignored.
const heinolaUntil = "2027-02-28";
export function heinolaPoolUrl(id) {
  return id === "fi-heinolan-uimahalli"
    ? "https://www.heinola.fi/hyvinvointi-ja-vapaa-aika/liikunta-ja-ulkoilu/uimahalli/uimahallin-aukioloajat/"
    : undefined;
}
export function parseHeinolaPool(html, source, id) {
  if (!heinolaPoolUrl(id)) throw new Error(`Not a Heinola pool: ${id}`);
  assertEdition(source, heinolaUntil);
  const lines = mainLines(html);
  requireText(lines, "Urheilukatu 3", "Heinola identity");
  requireText(lines, "18100 Heinola", "Heinola postcode");
  requireText(lines, "uimahalli@heinola.fi", "Heinola email");
  requireText(lines, "Aamu-uinti tiistaisin ja torstaisin klo 6-8 sarjakortilla.", "Heinola aamu-uinti scope");
  requireText(lines, "Uimahallin ulko-ovi ja kassa suljetaan tuntia ennen ja allastiloista on poistuttava puoli tuntia ennen hallin sulkeutumista.", "Heinola exit rule");
  const head = lines.findIndex((line, index) => line === "Uimahallin aukioloajat" &&
    lines[index + 2] === "31.8.2026-2.5.2027");
  if (head < 0) throw new Error("Heinola hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 3, head + 10)) {
    const match = /^(ma|ti|ke|to|pe|la|su) (\d{1,2}(?:\.\d{2})?-\d{1,2}(?:\.\d{2})?)$/u.exec(line);
    if (!match) throw new Error(`Heinola weekday line changed: ${line}`);
    const index = finWeekdaysShort.indexOf(match[1]);
    if (week[index] !== null) throw new Error("Duplicate Heinola weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Heinola weekday timetable");
  if (lines[head + 10] !== "Aamu-uinti tiistaisin ja torstaisin klo 6-8 sarjakortilla." ||
      lines[head + 11] !== "Uimahallin ulko-ovi ja kassa suljetaan tuntia ennen ja allastiloista on poistuttava puoli tuntia ennen hallin sulkeutumista.") {
    throw new Error("Heinola aamu-uinti/exit lines changed");
  }
  // Full season list pinned, spring rows and the May week included: an
  // inserted February row shifts the slice and throws. The May week is
  // pinned as proof of the season span, never emitted as hours.
  const expected = [
    "Poikkeusajat",
    "21.-22.12. klo 12-19.30 (ei aamu-uintia)",
    "23.-25.12. suljettu",
    "26.-27.12. klo 10-16",
    "28.-30.12. klo 12-19.30 (ei aamu-uintia)",
    "31.12.2026-1.1.2027 suljettu",
    "6.1. klo 10-16",
    "26.3. suljettu",
    "29.3. klo 10-16",
    "30.4. suljettu",
    "1.5. suljettu",
    "3.5.-30.5.2027",
    "ma 12-19.30",
    "ti 8-14",
    "ke 12-19.30",
    "to 8-14",
    "pe suljettu",
    "la 10-16",
    "su 10-16",
    "Aamu-uinti tiistaisin ja torstaisin klo 6-8 sarjakortilla.",
    "Uimahallin ulko-ovi ja kassa suljetaan tuntia ennen ja allastiloista on poistuttava puoli tuntia ennen hallin sulkeutumista.",
    "Poikkeusajat",
    "9.5. suljettu",
  ];
  if (JSON.stringify(lines.slice(head + 12, head + 12 + expected.length)) !== JSON.stringify(expected)) {
    throw new Error("Heinola exceptions changed");
  }
  // No February date may appear anywhere after the hours block, even
  // appended past the pinned list.
  if (lines.slice(head + 12).some(line => /\b\d{1,2}\.2\./u.test(line))) {
    throw new Error("Heinola February exception appeared");
  }
  const dated = [
    ["2026-12-21", "12-19.30"], ["2026-12-22", "12-19.30"],
    ["2026-12-23", null], ["2026-12-24", null], ["2026-12-25", null],
    ["2026-12-26", "10-16"], ["2026-12-27", "10-16"],
    ["2026-12-28", "12-19.30"], ["2026-12-29", "12-19.30"], ["2026-12-30", "12-19.30"],
    ["2026-12-31", null], ["2027-01-01", null],
    ["2027-01-06", "10-16"],
  ];
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [day, interval] of dated) {
    const hall = interval ? [parseInterval(interval)] : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  checkWeekday("ma", "2026-12-21");
  checkWeekday("la", "2026-12-26");
  checkWeekday("ke", "2027-01-06");
  // Pinned spring rows (proof of span only, not emitted): 26.3 Fri,
  // 29.3 Mon, 30.4 Fri, 1.5 Sat, May week from Mon 3.5, 9.5 Sun.
  checkWeekday("pe", "2027-03-26"); checkWeekday("ma", "2027-03-29");
  checkWeekday("pe", "2027-04-30"); checkWeekday("la", "2027-05-01");
  checkWeekday("ma", "2027-05-03"); checkWeekday("su", "2027-05-09");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, heinolaUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, heinolaUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated, heinolaUntil),
  };
}

// --- Huittisten uimahalli: huittinen.fi .../liikuntapalvelut/uimahalli/
// (raw-verified 2026-12-12; canonical exact, single h1 "Uimahalli").
// Hall week Ma/Ke/Pe 14-21, Ti/To 6-8 + 14-21 (aamu-uinti is public,
// own price column), La 12-18, Su closed; lipunmyynti ends 1 h and
// uintiaika 30 min before close, applied per slot (morning slot
// included: swim 6-7.30, entry 6-7), entry start = hall open.
// Poikkeusaukioloajat list is pinned in full (17 rows through
// 31.12.2027); only rows inside the edition window are emitted:
// 23-27.12.2026 closed, 31.12 6-8 + 12-18, 1.1 closed,
// 5.1 6-8 + 12-18, 6.1 closed, 7.1 16-21. The gym week and sauna
// table lower on the page are not swim/entry.
export function huittinenPoolUrl(id) {
  return id === "fi-huittisten-uimahalli"
    ? "https://www.huittinen.fi/vapaa-aika/liikuntapalvelut/uimahalli/"
    : undefined;
}
export function parseHuittinenPool(html, source, id) {
  if (!huittinenPoolUrl(id)) throw new Error(`Not a Huittinen pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "OsoiteSärkimyskoskenkatu 1, 32700 Huittinen", "Huittinen identity");
  requireText(lines, "Lipunmyynti lopetetaan ja kahvio sulkeutuu 1 h ennen uimahallin sulkemisaikaa. Uintiaika loppuu 30 min ennen uimahallin sulkemisaikaa.", "Huittinen exit rule");
  const head = lines.findIndex(line => line === "Uimahallin aukioloajat");
  if (head < 0) throw new Error("Huittinen hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 8)) {
    const match = /^(Maanantai|Tiistai|Keskiviikko|Torstai|Perjantai|Lauantai|Sunnuntai) ?: (?:klo (.+)|suljettu)$/u.exec(line);
    if (!match) throw new Error(`Huittinen weekday line changed: ${line}`);
    const index = finWeekdaysLong.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Huittinen weekday");
    week[index] = match[2] ? match[2].split(" ja ").map(parseInterval) : [];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Huittinen weekday timetable");
  const expected = [
    "23.-27.12.2026 suljettu",
    "To 31.12.2026 klo 6.00 – 8.00 ja 12.00 – 18.00",
    "Pe 1.1.2027 suljettu",
    "Ti 5.1.2027 6.00 – 8.00 ja 12.00 – 18.00",
    "Ke 6.1.2027 suljettu",
    "To 7.1.2027 16.00 – 21.00",
    "To 25.3.2027 6.00 – 8.00 ja 12.00 – 18.00",
    "26.-29.3.2027 suljettu",
    "Pe 30.4.2027 12.00 – 18.00",
    "La 1.5.2027 suljettu",
    "Ke 5.5.2027 12.00 – 18.00",
    "To 6.5.2027 suljettu",
    "25.-26.6.2027 suljettu",
    "Pe 5.11.2027 12.00 – 18.00",
    "La 6.11.2027 suljettu",
    "23.-26.12.2027 suljettu",
    "Pe 31.12.2027 12.00 – 18.00",
  ];
  const exHead = lines.findIndex(line => line === "Poikkeusaukioloajat:");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 1, exHead + 18)) !== JSON.stringify(expected)) {
    throw new Error("Huittinen exceptions changed");
  }
  const dated = [
    ["2026-12-23", null], ["2026-12-24", null], ["2026-12-25", null],
    ["2026-12-26", null], ["2026-12-27", null],
    ["2026-12-31", ["6.00-8.00", "12.00-18.00"]],
    ["2027-01-01", null],
    ["2027-01-05", ["6.00-8.00", "12.00-18.00"]],
    ["2027-01-06", null],
    ["2027-01-07", ["16.00-21.00"]],
  ];
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [day, intervals] of dated) {
    const hall = intervals ? intervals.map(parseInterval) : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  checkWeekday("to", "2026-12-31");
  checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Kokemäen uimahalli: kokemaki.fi/vapaa-aika/uimahalli/
// (raw-verified 2026-12-12; canonical exact, single h1 "Uimahalli").
// Printed week IS the public swim week (Ma/Su closed, Ti-To 14-20,
// Pe 15-20, La 12-17) plus public aamu-uinti Ti/To 6-8 from
// Erikoisvuorot; the Fri 13.30-15 liikuntarajoitteisten ja
// eläkeläisten vuoro is restricted and does NOT extend the public
// week (guarded so a change forces re-review). No swim-end or
// entry cutoff is published ("Uintiaika on 1,5 tuntia kerralla" is a
// stay limit), so no offset is invented and no entry programme is
// emitted — swim only. Christmas block (undated; weekday prefixes
// to 31.12 / pe 1.1 / ke 6.1 match 2026-27 inside the edition
// window): halli kiinni 20.12.-28.12., 31.12 aamu-uinti normaalisti
// + 12-18, 1.1 and 6.1 closed; unlisted days keep ordinary hours.
export function kokemakiPoolUrl(id) {
  return id === "fi-kokemaen-uimahalli"
    ? "https://kokemaki.fi/vapaa-aika/uimahalli/"
    : undefined;
}
export function parseKokemakiPool(html, source, id) {
  if (!kokemakiPoolUrl(id)) throw new Error(`Not a Kokemäki pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kokemäen uimahalli tarjoaa", "Kokemäki identity");
  requireText(lines, "Osoite: Koulupolku 5, 32800 Kokemäki", "Kokemäki address");
  requireText(lines, "uimahalli@kokemaki.fi", "Kokemäki email");
  requireText(lines, "Uintiaika on 1,5 tuntia kerralla.", "Kokemäki stay limit");
  const head = lines.findIndex(line => line === "Aukioloajat");
  if (head < 0) throw new Error("Kokemäki hours block changed");
  const week = Array(7).fill(null);
  for (let day = 0; day < 7; day += 1) {
    const label = lines[head + 1 + day * 2];
    const value = lines[head + 2 + day * 2] ?? "";
    const index = finWeekdaysLong.indexOf((label ?? "").toLowerCase());
    if (index !== day) throw new Error(`Kokemäki weekday line changed: ${label}`);
    week[index] = value === "Suljettu" ? [] : [parseInterval(value)];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Kokemäki weekday timetable");
  if (lines[head + 15] !== "Erikoisvuorot" ||
      lines[head + 16] !== "Aamu-uinti tiistaisin ja torstaisin klo 06:00 – 08:00" ||
      lines[head + 17] !== "Liikuntarajoitteisten ja eläkeläisten vuoro perjantaisin klo 13.30 –15.00") {
    throw new Error("Kokemäki erikoisvuorot changed");
  }
  week[1] = [parseInterval("06:00-08:00"), ...week[1]];
  week[3] = [parseInterval("06:00-08:00"), ...week[3]];
  const expected = [
    "Joulutauko, halli kiinni 20.12.- 28.12.",
    "Uudenvuoden aattona to 31.12. halli auki klo 12–18 (aamu-uinti normaalisti)",
    "Uudenvuoden päivänä pe 1.1. halli kiinni",
    "Loppiaisena ke 6.1. halli kiinni",
  ];
  const exHead = lines.findIndex(line => line === expected[0]);
  if (exHead < 0 || JSON.stringify(lines.slice(exHead, exHead + 4)) !== JSON.stringify(expected)) {
    throw new Error("Kokemäki Christmas programme changed");
  }
  const swimDated = new Map();
  for (let day = 20; day <= 28; day += 1) swimDated.set(`2026-12-${day}`, []);
  swimDated.set("2026-12-31", [parseInterval("06:00-08:00"), parseInterval("12-18")]);
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-06", []);
  checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, null),
  };
}

// --- Vapaa-aikakeskus Rysän uimahalli, Merikarvia:
// merikarvia.fi/vapaa-aika-ja-hyvinvointi/liikuntatilat/uimahalli/
// (raw-verified 2026-12-12; canonical exact; page carries extra
// utility h1s, so identity is the Rysä heading + address). Hall
// week Ma 15-21, Ti 16-21, Ke 6-9 + 12-21, To 14-21,
// Pe 6-9 + 15-21, La 12-18, Su closed; lipunmyynti ends 1 h and
// uintiaika 30 min before close, applied per slot, entry start =
// hall open. The palvelupiste week below the hall week is pinned
// only to keep it out of swim/entry. The undated Christmas/New
// Year block 21.12-10.1 is pinned line-for-line (weekday prefixes
// match 2026-27; assertEdition stops a stale block being reused
// next year): 21-22.12 11-19, 23-27.12 closed, 28-30.12 11-19,
// 31.12-1.1 closed, 2.1 11-19, 3.1 closed, 4-6.1 11-19,
// 7.1 closed, 8.1 6-9 + 15-21, 9.1 12-18, 10.1 closed.
export function merikarviaPoolUrl(id) {
  return id === "fi-vapaa-aikakeskus-rysan-uimahalli"
    ? "https://merikarvia.fi/vapaa-aika-ja-hyvinvointi/liikuntatilat/uimahalli/"
    : undefined;
}
export function parseMerikarviaPool(html, source, id) {
  if (!merikarviaPoolUrl(id)) throw new Error(`Not a Merikarvia pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Vapaa-aikakeskus Rysä/uimahalli", "Merikarvia identity");
  requireText(lines, "Onnentie 1, 29900 Merikarvia", "Merikarvia address");
  requireText(lines, "Uimahallin lipunmyynti sulkeutuu tuntia ennen uimahallin sulkeutumista. Uintiaika päättyy 30 minuuttia ennen sulkeutumista.", "Merikarvia exit rule");
  const head = lines.findIndex(line => line === "Uimahallin aukioloajat:");
  if (head < 0) throw new Error("Merikarvia hours block changed");
  const adessive = ["maanantaisin", "tiistaisin", "keskiviikkoisin", "torstaisin", "perjantaisin", "lauantaisin", "sunnuntaisin"];
  const week = Array(7).fill(null);
  for (let day = 0; day < 7; day += 1) {
    const line = lines[head + 1 + day] ?? "";
    const match = new RegExp(`^${adessive[day]} (?:suljettu|(.+))$`, "u").exec(line);
    if (!match) throw new Error(`Merikarvia weekday line changed: ${line}`);
    week[day] = match[1] ? match[1].split(" ja ").map(parseInterval) : [];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Merikarvia weekday timetable");
  const service = [
    "Tarkista joulunajan, sekä uudenvuoden aukioloajat poikkeavat aukioloajat kohdasta.",
    "Lipunmyynti päättyy 1 h ja uintiaika 30 min ennen hallin sulkeutumista.",
    "Palvelupisteen aukioloajat:",
    "maanantaisin 15-20", "tiistaisin 16-20", "keskiviikkoisin 12-20",
    "torstaisin 14-20", "perjantaisin 15-20", "lauantaisin 12-17",
    "sunnuntaisin suljettu",
  ];
  if (JSON.stringify(lines.slice(head + 8, head + 18)) !== JSON.stringify(service)) {
    throw new Error("Merikarvia exit/service lines changed");
  }
  const rows = [
    ["ma 21.12. 11-19", "2026-12-21", ["11-19"]],
    ["ti 22.12. 11-19", "2026-12-22", ["11-19"]],
    ["ke 23.12. suljettu", "2026-12-23", null],
    ["to 24.12. suljettu", "2026-12-24", null],
    ["pe 25.12. suljettu", "2026-12-25", null],
    ["la 26.12. suljettu", "2026-12-26", null],
    ["su 27.12. suljettu", "2026-12-27", null],
    ["ma 28.12. 11-19", "2026-12-28", ["11-19"]],
    ["ti 29.12. 11-19", "2026-12-29", ["11-19"]],
    ["ke 30.12. 11-19", "2026-12-30", ["11-19"]],
    ["to 31.12. suljettu", "2026-12-31", null],
    ["pe 1.1. suljettu", "2027-01-01", null],
    ["la 2.1. 11-19", "2027-01-02", ["11-19"]],
    ["su 3.1. suljettu", "2027-01-03", null],
    ["ma 4.1. 11-19", "2027-01-04", ["11-19"]],
    ["ti 5.1. 11-19", "2027-01-05", ["11-19"]],
    ["ke 6.1. 11-19", "2027-01-06", ["11-19"]],
    ["to 7.1. suljettu", "2027-01-07", null],
    ["pe 8.1. 6-9 ja 15-21", "2027-01-08", ["6-9", "15-21"]],
    ["la 9.1. 12-18", "2027-01-09", ["12-18"]],
    ["su 10.1. suljettu", "2027-01-10", null],
  ];
  const exHead = lines.findIndex((line, index) => line === "POIKKEAVAT AUKIOLOAJAT" &&
    lines[index + 1] === "Joulunajan, sekä uudenvuoden aukioloajat:");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 2, exHead + 23)) !==
      JSON.stringify(rows.map(([line]) => line))) {
    throw new Error("Merikarvia Christmas programme changed");
  }
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [, day, intervals] of rows) {
    const hall = intervals ? intervals.map(parseInterval) : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  }
  checkWeekday("ma", "2026-12-21");
  checkWeekday("ke", "2027-01-06");
  checkWeekday("su", "2027-01-10");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- KitinVaparin uimahalli, Kannus: kannus.fi/vapaa-aika/liikunta/kitinvapari/
// (raw-verified 2026-12-12; canonical exact; page updated 7.12.2026).
// Hall week Ma-To 14-20.30, Pe 6.30-9.30 + 14-20.30 (aamu-uinti),
// La 13-18, Su 12-16; uintiaika ends 30 min and lipunmyynti 60 min
// before close, per slot, entry start = hall open. The last morning
// swim of the year is Sat 19.12 6.30-9.30 (extra slot that day) and
// morning swims resume 15.1; the Fridays between are closed or carry
// their own exception rows, so the week template never publishes a
// phantom Friday morning. Christmas block 21.12-10.1 pinned in full.
export function kannusPoolUrl(id) {
  return id === "fi-kitinvaparin-uimahalli"
    ? "https://kannus.fi/vapaa-aika/liikunta/kitinvapari/" : undefined;
}
export function parseKannusPool(html, source, id) {
  if (!kannusPoolUrl(id)) throw new Error(`Not a Kannus pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Liikuntatie 2", "Kannus address");
  requireText(lines, "69100 Kannus", "Kannus postcode");
  requireText(lines, "Uintiaika loppuu 30 min ennen sulkemista.", "Kannus swim end");
  requireText(lines, "Lipunmyynti (uimahalli) lopetetaan 60 min ennen sulkemisaikaa.", "Kannus ticket cutoff");
  requireText(lines, "Vuoden viimeinen aamu-uinti 19.12. klo 6.30–9.30 & Aamu-pala klo 7.30–10. Aamu-uinti jatkuu 15.1.", "Kannus morning swim break");
  const head = lines.findIndex((line, index) => line === "Aukioloajat" && lines[index + 1] === "Uimahalli");
  if (head < 0) throw new Error("Kannus hours block changed");
  const weekLines = ["ma — pe 14–20.30", "pe 6.30–9.30 & 14–20.30", "la 13–18", "su 12–16"];
  if (JSON.stringify(lines.slice(head + 2, head + 6)) !== JSON.stringify(weekLines)) {
    throw new Error("Kannus weekday timetable changed");
  }
  const evening = parseInterval("14-20.30");
  const week = [[evening], [evening], [evening], [evening],
    [parseInterval("6.30-9.30"), evening], [parseInterval("13-18")], [parseInterval("12-16")]];
  if (!weekIsFull(week)) throw new Error("Incomplete Kannus weekday timetable");
  const rows = [
    ["21.12. klo 14–20.30", "2026-12-21", ["14-20.30"]],
    ["22.12. klo 14–20.30", "2026-12-22", ["14-20.30"]],
    ["23.–27.12. Suljettu / Joulu", null, null],
    ["28.12. klo 12–20.30", "2026-12-28", ["12-20.30"]],
    ["29.12. klo 12–20.30", "2026-12-29", ["12-20.30"]],
    ["30.12. klo 12–20.30", "2026-12-30", ["12-20.30"]],
    ["31.12. klo 12–18", "2026-12-31", ["12-18"]],
    ["1.1. Suljettu", "2027-01-01", null],
    ["2.1. klo 10–18", "2027-01-02", ["10-18"]],
    ["3.1. klo 12–16", "2027-01-03", ["12-16"]],
    ["4.1. klo 12–20.30", "2027-01-04", ["12-20.30"]],
    ["5.1. klo 12–18", "2027-01-05", ["12-18"]],
    ["6.1. Suljettu / Loppiainen", "2027-01-06", null],
    ["7.1. klo 14–20.30", "2027-01-07", ["14-20.30"]],
    ["8.1. klo 14–20.30", "2027-01-08", ["14-20.30"]],
    ["9.1. klo 10–18", "2027-01-09", ["10-18"]],
    ["10.1. klo 12–16", "2027-01-10", ["12-16"]],
  ];
  const exHead = lines.findIndex(line => line === "Poikkeukset aukioloajoissa");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 2, exHead + 19)) !==
      JSON.stringify(rows.map(([line]) => line))) {
    throw new Error("Kannus Christmas programme changed");
  }
  const swimDated = new Map(), entryDated = new Map();
  const addDay = (day, intervals) => {
    const hall = intervals ? intervals.map(parseInterval) : [];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -60));
  };
  addDay("2026-12-19", ["6.30-9.30", "13-18"]);
  for (const [, day, intervals] of rows) if (day) addDay(day, intervals);
  for (let day = 23; day <= 27; day += 1) addDay(`2026-12-${day}`, null);
  checkWeekday("la", "2026-12-19");
  checkWeekday("pe", "2027-01-15");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Liperin uimahalli Liprakka: liperi.fi .../sisaliikuntapaikat/uimahalli/
// (raw-verified 2026-12-12; canonical exact, single h1). Public week
// from 1.9.2026: Ma closed (vesiliikuntaryhmät only), Ti/To 13-20.30,
// Ke/Pe 13-19.30, La yleisövuoro 12-17 (the 10-11 erityisryhmät slot
// and 11.15 allasjumppa are NOT public swim), Su 12-17. Uintiaika
// ends 20 min before close. There is no ticket desk at the hall
// ("Liprakassa ei ole omaa lipunmyyntipistettä"), so no entry
// programme is encoded. Christmas weeks 51-53 + week 1/2027 pinned
// line-for-line; 4.1 yleisövuoro 9-13 + vesipeuhupäivä 13-18.30 is
// one continuous public day (uintimaksu), encoded merged.
export function liperiPoolUrl(id) {
  return id === "fi-liperin-uimahalli-liprakka"
    ? "https://www.liperi.fi/vapaa-aika/liikunta-ja-ulkoilu/sisaliikuntapaikat/uimahalli/" : undefined;
}
export function parseLiperiPool(html, source, id) {
  if (!liperiPoolUrl(id)) throw new Error(`Not a Liperi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Tervetuloa virkistymään Liperin uimahalli ja kuntosali Liprakkaan!", "Liperi identity");
  requireText(lines, "Uintiaika päättyy 20 minuuttia ennen uimahallin sulkeutumista", "Liperi swim end");
  requireText(lines, "Huomaathan, että Liprakassa ei ole omaa lipunmyyntipistettä.", "Liperi no ticket desk");
  requireText(lines, "Uimahallin yhteydessä ei ole kahviota.", "Liperi no cafe");
  const head = lines.findIndex(line => line === "Uimahalli 1.9.2026 alkaen");
  if (head < 0) throw new Error("Liperi hours block changed");
  const weekLines = [
    "Huomaa joulunajan poikkeusaukiolot alempana!",
    "Ma suljettu (vesiliikuntaryhmät)", "Ti klo 13–20.30", "Ke klo 13–19.30",
    "To klo 13–20.30", "Pe klo 13–19.30",
    "La yleisövuoro klo 12–17, erityisryhmien uintivuoro klo 10–11 (5.9. alkaen), allasjumppa klo 11.15–11.55 (5.9. alkaen)",
    "Su klo 12–17",
  ];
  if (JSON.stringify(lines.slice(head + 1, head + 9)) !== JSON.stringify(weekLines)) {
    throw new Error("Liperi weekday timetable changed");
  }
  const week = [[], [parseInterval("13-20.30")], [parseInterval("13-19.30")],
    [parseInterval("13-20.30")], [parseInterval("13-19.30")],
    [parseInterval("12-17")], [parseInterval("12-17")]];
  if (!weekIsFull(week)) throw new Error("Incomplete Liperi weekday timetable");
  const rows = [
    ["Viikko 51:", null, null],
    ["Ma 14.12. 11–17.30", "2026-12-14", ["11-17.30"]],
    ["Ti 15.12. 9–20.30", "2026-12-15", ["9-20.30"]],
    ["Ke 16.12. 9–19.30", "2026-12-16", ["9-19.30"]],
    ["To 17.12. 13–20.30", "2026-12-17", ["13-20.30"]],
    ["Pe 18.12. 13–20 Kynttiläuinti", "2026-12-18", ["13-20"]],
    ["La 19.12. 13–17", "2026-12-19", ["13-17"]],
    ["Su 20.12. 13–17", "2026-12-20", ["13-17"]],
    ["Viikko 52:", null, null],
    ["Ma 21.12. 11–17.30", "2026-12-21", ["11-17.30"]],
    ["Ti 22.12. 9–20.30", "2026-12-22", ["9-20.30"]],
    ["Ke 23.12. 9–15.30", "2026-12-23", ["9-15.30"]],
    ["To-la 24.–26.12. suljettu", null, null],
    ["Su 27.12. 13–17", "2026-12-27", ["13-17"]],
    ["Viikko 53:", null, null],
    ["Ma 28.12. 9–17.30", "2026-12-28", ["9-17.30"]],
    ["Ti 29.12. 9–20.30", "2026-12-29", ["9-20.30"]],
    ["Ke 30.12. 9–19.30", "2026-12-30", ["9-19.30"]],
    ["To-pe 31.12.–1.1. suljettu", null, null],
    ["La 2.1. 13–17", "2027-01-02", ["13-17"]],
    ["Su 3.1. 13–17", "2027-01-03", ["13-17"]],
    ["Viikko 1 / 2027:", null, null],
    ["Ma 4.1. Yleisövuoro 9–13 ja vesipeuhupäivä 13–18.30", "2027-01-04", ["9-18.30"]],
    ["Ti 5.1. 9–20.30", "2027-01-05", ["9-20.30"]],
    ["Ke 6.1. suljettu", "2027-01-06", null],
  ];
  const exHead = lines.findIndex(line => line === "Joulun ja vuodenvaihteen poikkeusaukioloajat uimahallissa");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 1, exHead + 26)) !==
      JSON.stringify(rows.map(([line]) => line))) {
    throw new Error("Liperi Christmas programme changed");
  }
  const swimDated = new Map();
  for (const [, day, intervals] of rows) {
    if (day) swimDated.set(day, applyOffset(intervals ? intervals.map(parseInterval) : [], -20));
  }
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]) {
    swimDated.set(day, []);
  }
  checkWeekday("ma", "2026-12-14");
  checkWeekday("ke", "2027-01-06");
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -20)), editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null),
  };
}

// --- Outokummun uimahalli: outokummunkaupunki.fi .../liikuntapalvelut/uimahalli/
// (raw-verified 2026-12-12; canonical exact, single h1 "Uimahalli").
// Hall week Ma-Pe 14.30-19.30 plus Ti/To aamu-uinti 6-8.15, La
// 11-17, Su closed in the autumn season; uintiaika ends 15 min
// before close. Kassa closes 30 min before the EVENING close only,
// so morning entry is unpublished and no entry programme is encoded
// (never imply the morning slot has no entry). Sundays open from
// January to week 10 (season text pinned) but only 3.1 12-16 is
// dated; the later January Sundays stay unconfirmed, never guessed
// and never published as closed. Christmas block pinned in full.
export function outokumpuPoolUrl(id) {
  return id === "fi-outokummun-uimahalli"
    ? "https://www.outokummunkaupunki.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/" : undefined;
}
export function parseOutokumpuPool(html, source, id) {
  if (!outokumpuPoolUrl(id)) throw new Error(`Not an Outokumpu pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Outolamminkatu 1", "Outokumpu address");
  requireText(lines, "Uintiaika loppuu 15 minuuttia ennen sulkemisaikaa.", "Outokumpu swim end");
  requireText(lines, "Lipunmyynti/kassa sulkeutuu aina puoli tuntia ennen illan aukioloajan päättymistä.", "Outokumpu kassa");
  requireText(lines, "Sunnuntaiaukiolot tammikuun alusta viikolle 10 saakka.", "Outokumpu Sunday season");
  const head = lines.findIndex((line, index) => line === "Aukioloajat" &&
    (lines[index + 1] ?? "").startsWith("ma–pe"));
  if (head < 0) throw new Error("Outokumpu hours block changed");
  const weekLines = ["ma–pe14.30–19.30", "ti ja to6.00–8.15", "la11.00–17.00", "susuljettu"];
  if (JSON.stringify(lines.slice(head + 1, head + 5)) !== JSON.stringify(weekLines)) {
    throw new Error("Outokumpu weekday timetable changed");
  }
  const evening = parseInterval("14.30-19.30"), morning = parseInterval("6-8.15");
  const week = [[evening], [morning, evening], [evening], [morning, evening],
    [evening], [parseInterval("11-17")], []];
  if (!weekIsFull(week)) throw new Error("Incomplete Outokumpu weekday timetable");
  const rows = [
    ["21.12. maanantai 12.00–19.30", "2026-12-21", ["12-19.30"]],
    ["22.12. tiistai 6.00–8.15 ja 12.00–19.30", "2026-12-22", ["6-8.15", "12-19.30"]],
    ["23.12. keskiviikko 12.00–17.30, kynttiläuinti 15.00 alkaen", "2026-12-23", ["12-17.30"]],
    ["jouluna 24.–27.12. suljettu", null, null],
    ["28.12. maanantai 12.00–19.30", "2026-12-28", ["12-19.30"]],
    ["29.12. tiistai 6.00–8.15 ja 12.00–19.30", "2026-12-29", ["6-8.15", "12-19.30"]],
    ["30.12. keskiviikko 12.00–19.30", "2026-12-30", ["12-19.30"]],
    ["31.12. torstai 6.00–8.15 ja 12.00–17.30", "2026-12-31", ["6-8.15", "12-17.30"]],
    ["1.1.2027 perjantai suljettu", "2027-01-01", null],
    ["2.1. lauantai 11.00–17.00", "2027-01-02", ["11-17"]],
    ["3.1. sunnuntai 12.00–16.00", "2027-01-03", ["12-16"]],
    ["4.1. maanantai 12.00–19.30", "2027-01-04", ["12-19.30"]],
    ["5.1. tiistai 6.00–8.15 ja 12.00–17.30, kynttiläuinti 15.00 alkaen", "2027-01-05", ["6-8.15", "12-17.30"]],
    ["6.1. keskiviikko suljettu", "2027-01-06", null],
  ];
  const exHead = lines.findIndex(line => line === "POIKKKEAVAT AUKIOLOAJAT");
  if (exHead < 0 || JSON.stringify(lines.slice(exHead + 1, exHead + 15)) !==
      JSON.stringify(rows.map(([line]) => line))) {
    throw new Error("Outokumpu Christmas programme changed");
  }
  const swimDated = new Map();
  for (const [, day, intervals] of rows) {
    if (day) swimDated.set(day, applyOffset(intervals ? intervals.map(parseInterval) : [], -15));
  }
  for (let day = 24; day <= 27; day += 1) swimDated.set(`2026-12-${day}`, []);
  for (const day of ["2027-01-10", "2027-01-17", "2027-01-24", "2027-01-31"]) {
    swimDated.set(day, "unconfirmed");
  }
  checkWeekday("ma", "2026-12-21");
  checkWeekday("su", "2027-01-03");
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -15)), editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null),
  };
}

// --- Kuortaneen Uintikeskus (Sporttikylpylä): kuortane.com/uintikeskus.html
// (raw-verified 2026-12-12; no canonical, single h1 "KUORTANEEN
// SPORTTIKYLPYLÄ"; weekday lines carry zero-width spaces). Public
// yleisövuoro week Ma/Ti/To/Pe 8-11 + 17-21, Ke 7-11 + 17-21,
// La 11-21, Su 11-16; uintiaika ends 15 min before the session ends.
// No kassa/entry rule is published, so no entry programme. Christmas
// block pinned: 24.12 8-11, 25.12 closed, 26.12 13-17, 27.12 11-16,
// 31.12-1.1 closed, 6.1 11-16; 23.12 is absent and stays
// unconfirmed. The dated Wed 9.12 session (15-21) is pinned too.
export function kuortanePoolUrl(id) {
  return id === "fi-kuortaneen-uintikeskus-oy"
    ? "https://www.kuortane.com/uintikeskus.html" : undefined;
}
export function parseKuortanePool(html, source, id) {
  if (!kuortanePoolUrl(id)) throw new Error(`Not a Kuortane pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html).map(line => line.replace(/​/gu, ""));
  requireText(lines, "Kuortaneen Uintikeskus eli Kuortaneen Sporttikylpylä", "Kuortane identity");
  requireText(lines, "Uintiaika päättyy aina 15min ennen yleisövuoron tai ryhmävarauksen päättymistä.", "Kuortane swim end");
  const first = lines.findIndex(line => /^MAANANTAI\s/u.test(line));
  if (!lines.includes("AUKIOLOAJAT") || first < 0) throw new Error("Kuortane hours block changed");
  const names = ["MAANANTAI", "TIISTAI", "KESKIVIIKKO", "TORSTAI", "PERJANTAI", "LAUANTAI", "SUNNUNTAI"];
  const week = Array(7).fill(null);
  names.forEach((name, day) => {
    const match = new RegExp(`^${name}\\s+(.+)$`, "u").exec(lines[first + day] ?? "");
    if (!match) throw new Error(`Kuortane weekday line changed: ${lines[first + day]}`);
    week[day] = match[1].split(" ja ").map(parseInterval);
  });
  if (!weekIsFull(week)) throw new Error("Incomplete Kuortane weekday timetable");
  const rows = [
    "KESKIVIIKKO 9.12. Yleisövuoro 15:00-21:00",
    "JOULUN POIKKEAVAT AUKIOLOT UINTIKESKUKSESSA:",
    "6.12. uintikeskus on yleisövuorolta suljettu",
    "24.12. klo 8:00-11:00", "25.12. suljettu", "26.12. klo 13:00-17:00",
    "27.12. klo 11:00-16:00", "31.12.2026 -1.1.2027 suljettu",
    "6.1. yleisövuoro & wibit 11:00-16:00",
  ];
  if (JSON.stringify(lines.slice(first + 8, first + 17)) !== JSON.stringify(rows)) {
    throw new Error("Kuortane Christmas programme changed");
  }
  const swimDated = new Map([
    ["2026-12-09", applyOffset([parseInterval("15-21")], -15)],
    ["2026-12-23", "unconfirmed"],
    ["2026-12-24", applyOffset([parseInterval("8-11")], -15)],
    ["2026-12-25", []],
    ["2026-12-26", applyOffset([parseInterval("13-17")], -15)],
    ["2026-12-27", applyOffset([parseInterval("11-16")], -15)],
    ["2026-12-31", []], ["2027-01-01", []],
    ["2027-01-06", applyOffset([parseInterval("11-16")], -15)],
  ]);
  checkWeekday("ke", "2026-12-09");
  checkWeekday("to", "2026-12-24");
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -15)), editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null),
  };
}

// --- Virkistyskylpylä Kiannon Kuohut, Suomussalmi: suomussalmi.fi
// .../kylpyla-kiannon-kuohut/aukioloajat (raw-verified 2026-12-12;
// canonical exact, single h1 "Aukioloajat"). Winter week
// 31.8.2026-23.5.2027: Ma/Ke/Pe/La 12-20.30, Ti/To 8-20.30,
// Su 10-18. Lippukassa, kahvio ja altaat close 30 min before the
// spa, so swim and entry both end at close-30, entry start = open.
// Christmas/New Year/Epiphany pairs pinned in full; unlisted days
// (27.-30.12, 2.-4.1) keep ordinary hours.
export function kiannonPoolUrl(id) {
  return id === "fi-virkistyskylpyla-kiannon-kuohut"
    ? "https://suomussalmi.fi/fi/kulttuuri-vapaa-aika-ja-nuoret/kylpyla-kiannon-kuohut/aukioloajat" : undefined;
}
export function parseKiannonPool(html, source, id) {
  if (!kiannonPoolUrl(id)) throw new Error(`Not a Kiannon Kuohut pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kylpylän talviaukioloajat 31.8.2026-23.5.2027:", "Kiannon winter edition");
  requireText(lines, "Lippukassa, kahvio ja altaat suljetaan puoli tuntia ennen kylpylän sulkemisaikaa.", "Kiannon close rule");
  requireText(lines, "Kylpylä on suljettu itsenäisyyspäivänä 6.12. sekä jouluaattona ja joulupäivänä 24.-25.12.2026.", "Kiannon closures");
  const head = lines.findIndex(line => line === "Kylpylän talviaukioloajat 31.8.2026-23.5.2027:");
  if (head < 0) throw new Error("Kiannon hours block changed");
  const week = Array(7).fill(null);
  for (let day = 0; day < 7; day += 1) {
    const label = lines[head + 1 + day * 2] ?? "";
    const index = finWeekdaysLong.indexOf(label.toLowerCase());
    if (index !== day) throw new Error(`Kiannon weekday label changed: ${label}`);
    week[day] = [parseInterval(lines[head + 2 + day * 2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Kiannon weekday timetable");
  const rows = [
    ["Keskiviikko 23.12.", "10.00-18.00", "2026-12-23", "ke"],
    ["Torstai 24.12.", "SULJETTU", "2026-12-24", "to"],
    ["Perjantai 25.12.", "SULJETTU", "2026-12-25", "pe"],
    ["Lauantai 26.12.", "10.00-18.00", "2026-12-26", "la"],
    ["Torstai 31.12.", "10.00-18.00", "2026-12-31", "to"],
    ["Perjantai 1.1.2027", "SULJETTU", "2027-01-01", "pe"],
    ["Tiistai 5.1.", "12.00-20.30", "2027-01-05", "ti"],
    ["Keskiviikko 6.1.", "10.00-18.00", "2027-01-06", "ke"],
  ];
  const exHead = lines.findIndex(line => line === "Kylpylän aukioloajat joulun, uudenvuoden ja loppiaisen aikaan");
  if (exHead < 0) throw new Error("Kiannon Christmas block changed");
  const swimDated = new Map(), entryDated = new Map();
  rows.forEach(([label, value, day, short], index) => {
    if (lines[exHead + 1 + index * 2] !== label || lines[exHead + 2 + index * 2] !== value) {
      throw new Error(`Kiannon exception changed: ${label}`);
    }
    checkWeekday(short, day);
    const hall = value === "SULJETTU" ? [] : [parseInterval(value)];
    swimDated.set(day, applyOffset(hall, -30));
    entryDated.set(day, applyOffset(hall, -30));
  });
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Closures (renovation). Return shape mirrors DK Lyngby/Bov; the FI
// branch in prepare-nordic-catalogue.mjs does not yet apply parsed.closure
// (shared-infra hook for Codex), so the pilot-catalogue seed is the
// operative mechanism until then.
export function keuruuPoolUrl(id) {
  return id === "fi-keuruun-uimahalli" ? "https://keuruu.fi/vapaa-aika-ja-matkailu/uimahalli/" : undefined;
}
export function parseKeuruuClosure(html, source, id) {
  if (!keuruuPoolUrl(id)) throw new Error(`Not a Keuruu pool: ${id}`);
  const lines = mainLines(html);
  requireText(lines, "Syys-kevätkausi 2026-2027 uimahallin allastilat ovat remontissa ja avautuvat elokuussa 2027.", "Keuruu closure");
  // The 18.6.2026 start sentence left the page by 2026-12-12 (worker-a
  // r90); the season sentence above is the operative anchor.
  return { hours: [], exceptions: [], closure: {
    from: "2026-06-18", to: "2027-07-31", url: source.url,
    text: "Uimahallin allastilat ovat suljettuina remontin vuoksi 18.6.2026 alkaen. Arvioitu avaus on elokuussa 2027." } };
}
export function ivaloPoolUrl(id) {
  return id === "fi-ivalon-uimahalli"
    ? "https://www.inari.fi/fi/palvelut/sivistyspalvelut/liikuntapalvelut-ja-nuorisotyo/liikuntapalvelut/uimahalli" : undefined;
}
export function parseIvaloClosure(html, source, id) {
  if (!ivaloPoolUrl(id)) throw new Error(`Not an Ivalo pool: ${id}`);
  const lines = mainLines(html).map(l => l.replace(/​/gu, ""));
  requireText(lines, "IVALON UIMAHALLI, toistaiseksi suljettu remontin vuoksi", "Ivalo closure");
  if (!lines.some(l => l.includes("peruskorjaus käynnistyi helmikuussa 2026. Arvion mukaan uimahalli avataan uudelleen käyttäjille loppukesästä 2027.")))
    throw new Error("Ivalo renovation dates changed");
  return { hours: [], exceptions: [], closure: { url: source.url,
    text: "Uimahalli on suljettu remontin vuoksi. Arvioitu avaus on loppukesällä 2027." } };
}

// --- Vetelin uimahalli: veteli.fi/vapaa-aika-ja-matkailu/liikuntakeskus/
// (raw-verified 2026-12-12; canonical exact, single h1). Hall week
// Ma 6.30-8.30+16-19.30, Ti 16-20, Ke 6.30-8.30+16-20, To 16-19.30,
// Pe-La closed, Su 10-13. No swim-end/kassa offset is published
// ("poistuttava aukioloaikojen ... mukaisesti"), so swim = hall hours
// and no entry programme. Christmas block pinned; the page's
// "TO 31.1. – SU 3.1." is a typo for 31.12 (weekday TO + range prove
// it) and is pinned literally.
export function veteliPoolUrl(id) {
  return id === "fi-vetelin-uimahalli" ? "https://veteli.fi/vapaa-aika-ja-matkailu/liikuntakeskus/" : undefined;
}
export function parseVeteliPool(html, source, id) {
  if (!veteliPoolUrl(id)) throw new Error(`Not a Veteli pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Vetelin liikuntakeskus ja uimahalli", "Veteli identity");
  const head = lines.findIndex(l => l === "Liikuntakeskus avoinna:");
  const block = ["MA klo 6.30-8.30, 16-19.30", "TI klo 16-20", "KE klo 6.30-8.30, 16-20",
    "TO klo 16-19.30", "PE-LA suljettu", "SU klo 10-13"];
  if (head < 0 || JSON.stringify(lines.slice(head + 1, head + 7)) !== JSON.stringify(block))
    throw new Error("Veteli weekday timetable changed");
  const christmas = ["Vuodenvaihteen poikkeusaukioloajat:", "Itsenäisyyspäivä 6.12. suljettu",
    "Tiistaihin 22.12. saakka avoinna normaalisti", "KE 23.12. – SU 27.12. suljettu",
    "MA 28.12. – KE 30.12. klo 14-18", "TO 31.1. – SU 3.1. suljettu",
    "MA 4.1. alkaen normaalit aukioloajat (HUOM! Ke 6.1. suljettu loppiaisen vuoksi)"];
  const exHead = lines.findIndex(l => l === christmas[0]);
  if (exHead < 0 || JSON.stringify(lines.slice(exHead, exHead + 7)) !== JSON.stringify(christmas))
    throw new Error("Veteli Christmas programme changed");
  const week = [[parseInterval("6.30-8.30"), parseInterval("16-19.30")], [parseInterval("16-20")],
    [parseInterval("6.30-8.30"), parseInterval("16-20")], [parseInterval("16-19.30")], [], [],
    [parseInterval("10-13")]];
  const swimDated = new Map();
  for (let d = 23; d <= 27; d++) swimDated.set(`2026-12-${d}`, []);
  for (let d = 28; d <= 30; d++) swimDated.set(`2026-12-${d}`, [parseInterval("14-18")]);
  for (const d of ["2026-12-31", "2027-01-01", "2027-01-02", "2027-01-03", "2027-01-06"]) swimDated.set(d, []);
  checkWeekday("ke", "2026-12-23"); checkWeekday("to", "2026-12-31"); checkWeekday("su", "2027-01-03");
  return { hours: [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null) };
}

// --- Lylyn Pisara, Toholampi: lylynpisara.fi/uimahalli-toholampi/ +
// home page Christmas block as extraUrl (raw-verified 2026-12-12;
// canonical exact). Pool Ma-Pe 9-20.30, La 12-18; the venue/footer
// hours Ma-Pe 8-20.30 are NOT pool hours (31.12 note proves the split:
// venue 8-15, uimahalli 9-15). Sunday is never mentioned, so week[6]
// stays null (unknown, not closed). No swim-end/entry rule published.
// Christmas venue days equal to ordinary venue hours (21-22.12,
// 28-30.12) keep ordinary pool hours; explicit closures pinned.
export function lylynPoolUrl(id) {
  return id === "fi-lylyn-pisara" ? "https://lylynpisara.fi/uimahalli-toholampi/" : undefined;
}
export const lylynExtraUrl = "https://lylynpisara.fi/";
export function parseLylynPool(html, source, id, extraHtml) {
  if (!lylynPoolUrl(id)) throw new Error(`Not a Lylyn Pisara pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Lylyntie 30, 69410 SYKÄRÄINEN", "Lylyn address");
  const open = lines.findIndex(l => l === "AVOINNA");
  if (open < 0 || lines[open + 1] !== "MA-PE KLO 9.00-20.30" || lines[open + 2] !== "LA KLO 12.00-18.00")
    throw new Error("Lylyn pool hours changed");
  const foot = lines.findIndex(l => l === "AUKIOLOAJAT");
  if (foot < 0 || lines[foot + 1] !== "MA-PE KLO 8.00-20.30" || lines[foot + 2] !== "LA KLO 12.00-18.00")
    throw new Error("Lylyn venue hours changed");
  const home = mainLines(extraHtml ?? "");
  const xmas = ["Joulun & uudenvuoden ajan aukioloajat", "la 19.12. suljettu",
    "21-22.12. klo 8.00-20.30", "23-27.12. suljettu", "28-30.12. klo 8.00-20.30",
    "31.12. klo 8.00-15.00 (uimahalli klo 9-15.00)", "1-2.1. suljettu"];
  const exHead = home.findIndex(l => l === xmas[0]);
  if (exHead < 0 || JSON.stringify(home.slice(exHead, exHead + 7)) !== JSON.stringify(xmas))
    throw new Error("Lylyn Christmas programme changed");
  const weekday = [parseInterval("9-20.30")];
  const week = [weekday, weekday, weekday, weekday, weekday, [parseInterval("12-18")], null];
  const swimDated = new Map([["2026-12-19", []], ["2026-12-21", weekday], ["2026-12-22", weekday],
    ["2026-12-28", weekday], ["2026-12-29", weekday], ["2026-12-30", weekday],
    ["2026-12-31", [parseInterval("9-15")]], ["2027-01-01", []], ["2027-01-02", []]]);
  for (let d = 23; d <= 27; d++) swimDated.set(`2026-12-${d}`, []);
  checkWeekday("la", "2026-12-19"); checkWeekday("to", "2026-12-31");
  return { hours: [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null) };
}

// --- Tropiclandia, Vaasa: tropiclandia.fi/hinnat-aukioloajat/aukioloajat/
// + official WP REST calendar as extraUrl (raw-verified 2026-12-12;
// canonical exact). Spa Ma-Pe 8-20, La-Su 10-20; allasosasto closes
// 30 min before the spa, so swim ends at close-30. Calendar colours:
// #88c4e1 weekday 8-20, #fee700 weekend 10-20, #d0681c special
// 11-15 (24-25.12, swim ends 14.30 per page note). Every edition
// holiday's colour is pinned via the REST ranges; a recoloured or
// missing range throws instead of publishing guessed hours.
export function tropiclandiaPoolUrl(id) {
  return id === "fi-tropiclandia" ? "https://www.tropiclandia.fi/hinnat-aukioloajat/aukioloajat/" : undefined;
}
export const tropiclandiaExtraUrl = "https://www.tropiclandia.fi/wp-json/tro/v1/opening-hours/";
export function parseTropiclandiaPool(html, source, id, extraJson) {
  if (!tropiclandiaPoolUrl(id)) throw new Error(`Not a Tropiclandia pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kylpylä avoinna ma-pe klo 8-20, la-su klo 10-20.", "Tropiclandia week");
  requireText(lines, "Allasosasto suljetaan puoli tuntia ennen kylpylän sulkemista", "Tropiclandia pool close");
  const current=dateIn(source)>="2026-12-31";
  if(current) {
    // The operator removed the elapsed Christmas text, but the same
    // published colour legend, water cutoff and full daily calendar remain.
    if(reviewedArticleFingerprint(html,source.url).digest!=="778b31927373f326598bad1a62938d000e376b974eef0851247b014b02bcd560")
      throw Error("Tropiclandia current timetable needs review");
  } else requireText(lines, "HUOM. Kylpylä avoinna 24-25.12. klo 11-15. Uintiaika päättyy klo 14.30.", "Tropiclandia Christmas");
  let calendar;
  try { calendar = JSON.parse(extraJson ?? ""); } catch { throw new Error("Tropiclandia calendar changed"); }
  const colourOf = iso => {
    const [y, m, d] = iso.split("-").map(Number);
    const stamp = y * 10000 + m * 100 + d;
    const hits = calendar.filter(e => {
      const [sd, sm, sy] = e.start.split("/").map(Number);
      const [ed, em, ey] = e.end.split("/").map(Number);
      return stamp >= sy * 10000 + sm * 100 + sd && stamp <= ey * 10000 + em * 100 + ed;
    });
    if (hits.length !== 1 || current && hits[0].title!=="Opened") throw new Error(`Tropiclandia calendar changed: ${iso}`);
    return hits[0].color;
  };
  const swim = { "#88c4e1": [parseInterval("8-19.30")], "#fee700": [parseInterval("10-19.30")],
    "#d0681c": [parseInterval("11-14.30")] };
  const expected = { "2026-12-23": "#88c4e1", "2026-12-24": "#d0681c", "2026-12-25": "#d0681c",
    "2026-12-26": "#fee700", "2026-12-31": "#88c4e1", "2027-01-01": "#fee700", "2027-01-06": "#fee700" };
  if(current) {
    // Calendar dates are primary: do not infer weekdays with missing or
    // changed colour. December 31 and every January day are covered.
    for(let d=new Date("2026-12-31T12:00:00Z");d<=new Date("2027-01-31T12:00:00Z");d.setUTCDate(d.getUTCDate()+1)) {
      const day=d.toISOString().slice(0,10);
      const colour=[0,6].includes(d.getUTCDay())||["2027-01-01","2027-01-06"].includes(day)?"#fee700":"#88c4e1";
      if(colourOf(day)!==colour)throw Error(`Tropiclandia calendar changed: ${day}`);
    }
  }
  const swimDated = new Map();
  for (const [day, colour] of Object.entries(expected).filter(([day])=>!current || day>="2026-12-31")) {
    if (colourOf(day) !== colour) throw new Error(`Tropiclandia calendar changed: ${day}`);
    swimDated.set(day, swim[colour]);
  }
  const week = [...Array.from({ length: 5 }, () => swim["#88c4e1"]),
    swim["#fee700"], swim["#fee700"]];
  checkWeekday("to", "2026-12-24"); checkWeekday("ke", "2027-01-06");
  return { hours: [hoursEntry("Yleisöuinti", "swim", week, current?"2026-12-31":editionStart, editionUntil, source)],
    exceptions: datedExceptions(swimDated, null).filter(e=>!current || e.from>="2026-12-31"), ...(current&&{hoursSupplement:{url:tropiclandiaExtraUrl,checkedAt:source.checkedAt}}) };
}

export function ownsTropiclandiaPrevious(section,result,now) {
  if(result.hours[0].validFrom!=="2026-12-31")return true;
  const source=section.sources?.hours,supplement=section.sources?.hoursSupplement;
  if(section.id!=="fi-tropiclandia" || section.name!=="Tropiclandia" || section.website!=="https://www.tropiclandia.fi/" ||
    section.address!=="Kesäpolku 1, 65170 Vaasa" || section.environment!=="indoor" ||
    section.closure || section.holidays?.length || section.sources?.specialHours || section.memberSwimming || section.reservationOnly ||
    section.nonPublicAccess || source?.url!==tropiclandiaPoolUrl(section.id) || !Number.isFinite(Date.parse(source.checkedAt)) ||
    Date.parse(source.checkedAt)>+new Date(now) || section.hours.some(h=>h.source?.url!==source.url || h.source?.checkedAt!==source.checkedAt)) return false;
  const old=finnishPreviousProgramme(section);
  return old==="3ce684b31a5326ea9e2d65a1a802f2bd8a3390620de86a42aca1bbeede66872b" && !supplement ||
    old===finnishPreviousProgramme(result) && supplement?.url===tropiclandiaExtraUrl && supplement.checkedAt===source.checkedAt;
}

// Siilashalli, Sodankylä: municipal resident sessions Tue-Sat in the
// garrison pool, season from 1.9.2026 (no end date; except summer).
// Printed session times are swim times; "Uintiaika on 1,5 tuntia" is a
// duration limit, no entry cutoff published. Tue 17-18 Elo family
// session is restricted, excluded. No Christmas programme published ->
// edition holidays unconfirmed; a holiday notice throws for re-review.
export function siilashalliPoolUrl(id) {
  return id === "fi-siilashallin-uimahalli"
    ? "https://www.sodankyla.fi/vapaa-aika-ja-hyvinvointi/liikunta/sisaliikuntapaikat/"
    : undefined;
}
export function parseSiilashalliPool(html, source, id) {
  if (!siilashalliPoolUrl(id)) throw new Error(`Not a Siilashalli pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Sodankylän kunta vuokraa Jääkäriprikaatin omistamaa uimahallia (Siilashalli).", "Siilashalli identity");
  requireText(lines, "Kuntalaisille on varattu tiistaista lauantaihin uintivuorot.", "Siilashalli public sessions");
  requireText(lines, "Vuorot jatkuvat 1.9.2026 alkaen.", "Siilashalli season start");
  requireText(lines, "Uintiaika on 1,5 tuntia.", "Siilashalli swim duration");
  requireText(lines, "Elo perheiden uintivuoro ti klo 17-18", "Siilashalli family session");
  requireText(lines, "Ulkomaalaisten tulee aina anoa vierailulupa sotilaskohteeseen", "Siilashalli permit rule");
  const joined = lines.join(" ");
  if (/joulu|uudenvuoden|loppiais/iu.test(joined))
    throw new Error("Siilashalli holiday programme published - review");
  const m = /Aamu-uinnit 1\.9\.2026 alkaen tiistai klo ([\d.]+-[\d.]+) torstai klo ([\d.]+-[\d.]+) Iltauinnit 1\.9\.2026 alkaen tiistai klo ([\d.]+-[\d.]+) keskiviikko klo ([\d.]+-[\d.]+) torstai klo ([\d.]+-[\d.]+) perjantai klo ([\d.]+-[\d.]+) lauantai klo ([\d.]+-[\d.]+)/u.exec(joined);
  if (!m) throw new Error("Siilashalli timetable changed");
  const [, tueAm, thuAm, tuePm, wedPm, thuPm, friPm, sat] = m;
  const week = [[], [parseInterval(tueAm), parseInterval(tuePm)], [parseInterval(wedPm)],
    [parseInterval(thuAm), parseInterval(thuPm)], [parseInterval(friPm)], [parseInterval(sat)], []];
  return { hours: [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)],
    exceptions: exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "swim") };
}

const exactlyOne = (lines, re, what) => {
  const hits = lines.map(l => re.exec(l)).filter(Boolean);
  if (hits.length !== 1) throw new Error(`${what} not found exactly once`);
  return hits[0];
};

// --- Kärkölä: karkola.fi …/uimahalli/ (raw-verified 2026-12-12; canonical
// exact, h1 "Uimahalli"). Table cells concatenate in cheerio text, so each
// fused week+exception line is anchored exactly once. Hall week from
// 26.8.2025; swim (allasaika) ends 30 min before close, ticket sales 60 min
// before close. "Poikkeukset 2026" January dates are 2027 (weekday-checked).
export function karkolaPoolUrl(id) {
  return id === "fi-karkolan-uimahalli" ? "https://karkola.fi/vapaa-aika/liikunta/uimahalli/" : undefined;
}
export function parseKarkolaPool(html, source, id) {
  if (!karkolaPoolUrl(id)) throw new Error(`Not a Kärkölä pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "AUKIOLOAJAT26.8.2025 alkaenPoikkeukset 2026", "Kärkölä hours heading");
  requireText(lines, "Lipunmyynti päättyy 1 h ennen sulkemista.", "Kärkölä ticket cutoff");
  requireText(lines, "Allasaika ja kuntohuoneen käyttö päättyvät 1/2 h ennen sulkemista.", "Kärkölä pool cutoff");
  const tueThu = [parseInterval(exactlyOne(lines, /^TI-TO(\d{1,2}[.:]\d{2}-\d{1,2}[.:]\d{2})/u, "Kärkölä Tue-Thu")[1])];
  const friM = exactlyOne(lines, /^PE(\d{1,2}[.:]\d{2}-\d{1,2}[.:]\d{2})31\.10\. Suljettu \(pyhäinpäivä\)$/u, "Kärkölä Fri");
  const satM = exactlyOne(lines, /^LA(\d{1,2}[.:]\d{2}-\d{1,2}[.:]\d{2})11\.12 Avoinna klo (\d{1,2}:\d{2}-\d{1,2})$/u, "Kärkölä Sat");
  exactlyOne(lines, /^SU-MAsuljettu12\.12 Suljettu$/u, "Kärkölä Sun-Mon");
  exactlyOne(lines, /^23\.-26\.12\. Suljettu \(joulutauko\)$/u, "Kärkölä Christmas closure");
  const dec31 = [parseInterval(exactlyOne(lines, /^31\.12\. Avoinna klo (\d{1,2}[.:]\d{2}-\d{1,2}[.:]\d{2})\. \(uudenvuodenaatto\)$/u, "Kärkölä 31.12")[1])];
  exactlyOne(lines, /^1\.1\. – 2\.1\. Suljettu$/u, "Kärkölä New Year closure");
  const jan5 = [parseInterval(exactlyOne(lines, /^5\.1\. Avoinna klo (\d{1,2}[.:]\d{2}-\d{1,2}[.:]\d{2})\.$/u, "Kärkölä 5.1")[1])];
  exactlyOne(lines, /^6\.1\. Suljettu$/u, "Kärkölä Epiphany closure");
  const dec11 = [parseInterval(satM[2])];
  const week = [[], tueThu, tueThu, tueThu, [parseInterval(friM[1])], [parseInterval(satM[1])], []];
  if (!weekIsFull(week)) throw new Error("Incomplete Kärkölä weekday timetable");
  checkWeekday("pe", "2026-12-11"); checkWeekday("la", "2026-12-12");
  checkWeekday("ke", "2026-12-23"); checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31"); checkWeekday("pe", "2027-01-01");
  checkWeekday("la", "2027-01-02"); checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map([
    ["2026-12-11", dec11], ["2026-12-12", []],
    ["2026-12-23", []], ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []],
    ["2026-12-31", dec31], ["2027-01-01", []], ["2027-01-02", []],
    ["2027-01-05", jan5], ["2027-01-06", []],
  ]);
  const swimDated = new Map([...dated].map(([d, s]) => [d, applyOffset(s, -30)]));
  const entryDated = new Map([...dated].map(([d, s]) =>
    [d, s.map(slot => ({ start: slot.start, end: slot.end - 60 }))]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)), editionStart, editionUntil, source),
      hoursEntry("Lipunmyynti", "entry",
        week.map(s => s.map(slot => ({ start: slot.start, end: slot.end - 60 }))),
        editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Lieksa: lieksa.fi/uimahalli/ + city Christmas news page as extraUrl
// (raw-verified 2026-12-12; canonicals exact, h1 "Uimahalli"). Raw HTML is
// full of soft hyphens; mainLines/normalized strips them. No swim-end or
// entry cutoff is published ("Uintiaika on 2 tuntia" is a stay limit), so
// printed week = swim week and no entry programme is emitted (Kokemäki/
// Veteli precedent). Christmas block pinned exactly on the news page.
export function lieksaPoolUrl(id) {
  return id === "fi-lieksan-uimahalli" ? "https://www.lieksa.fi/uimahalli/" : undefined;
}
export const lieksaChristmasUrl = "https://www.lieksa.fi/joulunajan-aukioloajat-kaupungin-toimipaikoissa/";
export function parseLieksaPool(html, source, id, christmasHtml) {
  if (!lieksaPoolUrl(id)) throw new Error(`Not a Lieksa pool: ${id}`);
  assertEdition(source);
  if (!christmasHtml) throw new Error("Lieksa Christmas page missing");
  const lines = mainLines(html);
  requireText(lines, "Uimahallin aukioloajat", "Lieksa hours heading");
  requireText(lines, "Juhlapyhien aattona uimahalli suljetaan klo 17.", "Lieksa holiday-eve rule");
  requireText(lines, "Uintiaika on 2 tuntia.", "Lieksa swim duration");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const m = /^(\S+) (\d{1,2}) — (\d{1,2})$/u.exec(line);
    const closed = /^(\S+) suljettu$/u.exec(line);
    const name = (m ?? closed)?.[1]?.toLowerCase();
    const index = finWeekdaysLong.indexOf(name);
    if (index < 0) continue;
    if (week[index] !== null) throw new Error("Duplicate Lieksa weekday");
    week[index] = m ? [parseInterval(`${m[2]}-${m[3]}`)] : [];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Lieksa weekday timetable");
  const xmas = mainLines(christmasHtml);
  const head = xmas.findIndex((l, i) => l === "Uimahalli" && xmas[i + 1] === "Kainuuntie 7");
  const block = [
    "keskiviikko 23.12.", "klo 8 – 20",
    "torstai 24.12 jouluaatto", "suljettu",
    "perjantai 25.12. joulupäivä", "suljettu",
    "lauantai 26.12. tapaninpäivä", "klo 11 – 17",
    "torstai 31.12.2026 uudenvuodenaatto", "klo 8 – 17",
    "perjantai 1.1.2027 uudenvuodenpäivä", "suljettu",
    "tiistai 5.1. loppiaisaatto", "klo 6 – 17",
    "keskiviikko 6.1. loppiainen", "suljettu",
  ];
  if (head < 0 || JSON.stringify(xmas.slice(head + 2, head + 18)) !== JSON.stringify(block))
    throw new Error("Lieksa Christmas block changed");
  const at = i => [parseInterval(block[i].replace(/^klo /u, ""))];
  const dec23 = at(1), dec26 = at(7), dec31 = at(9), jan5 = at(13);
  if (JSON.stringify(dec23) !== JSON.stringify(week[2]))
    throw new Error("Lieksa 23.12 drifted from normal Wednesday");
  if (dec31[0].end !== 17 * 60 || jan5[0].end !== 17 * 60)
    throw new Error("Lieksa holiday-eve close drifted from klo 17");
  checkWeekday("ke", "2026-12-23"); checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25"); checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31"); checkWeekday("pe", "2027-01-01");
  checkWeekday("ti", "2027-01-05"); checkWeekday("ke", "2027-01-06");
  const swimDated = new Map([
    ["2026-12-23", dec23], ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", dec26], ["2026-12-31", dec31], ["2027-01-01", []],
    ["2027-01-05", jan5], ["2027-01-06", []],
  ]);
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)],
    exceptions: exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
  };
}

// --- Tervakoski (Janakkala): janakkala.fi …/tervakosken-uimahalli/
// Hall week 31.8.2026–30.5.2027; entry ends 60 min and swim 30 min before
// closing. Sunday is absent from the Mon–Sat list (summer block states
// "La, su Suljettu") = closed. Wed 9.30/10.15 vesijumpat are class-only
// (entry from 9.00 for participants), NOT public swim/entry — not encoded.
// 23.12 is not listed in POIKKEUS- JA ERIKOISPÄIVÄT and the page warns
// one-off exceptions are announced separately → unconfirmed, never guessed.
// Raw-verified 2026-12-12 (h1 "Tervakosken uimahalli", canonical = url).
// February 2027 (checked 2026-12-12, C r12): printed season to
// 30.5.2027; the season exception list's only February item is
// pe 19.2.2027 Vesidisko (event inside ordinary hours, no hours change
// stated), then vko 9 talviloma starts 1.3 (March, not claimed) and
// spring rows 25.3/26.-29.3/31.3/5.5/6.5. No FI holiday in February, so
// the standing week holds every February date. Edition therefore ends
// 2027-02-28 for this parser only. Because the page warns one-off
// exceptions are announced separately, the spring list from 19.2 is
// pinned line-exact and any other February date token in the list
// throws — a new February row fails closed, never silently ignored.
const tervakoskiUntil = "2027-02-28";
export function tervakoskiPoolUrl(id) {
  return id === "fi-tervakosken-uimahalli"
    ? "https://www.janakkala.fi/vapaa-aika-ja-matkailu/liikunta/tervakosken-uimahalli/"
    : undefined;
}
export function parseTervakoskiPool(html, source, id) {
  if (!tervakoskiPoolUrl(id)) throw new Error(`Not a Tervakoski pool: ${id}`);
  assertEdition(source, tervakoskiUntil);
  const lines = mainLines(html);
  requireText(lines, "Sisäänpääsy päättyy tuntia ennen sulkemisaikaa, uinti-, kuntosali- ja kahvioaika päättyy puoli tuntia ennen sulkemisaikaa.", "Tervakoski exit rule");
  const head = lines.findIndex(line => line === "Uimahallin aukioloajat Ma 31.8.2026- Su 30.5.2027");
  const tail = lines.findIndex(line => line.startsWith("Sisäänpääsy päättyy tuntia"));
  if (head < 0 || tail < 0 || tail <= head) throw new Error("Tervakoski hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, tail)) {
    const match = /^(ma|ti|ke|to|pe|la)\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)(?:, vesijumpat klo 9:30 – 10:00 ja 10:15-10:45)?$/iu.exec(line);
    if (!match) throw new Error(`Tervakoski weekday timetable changed: ${line}`);
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Tervakoski weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (week[6] === null) week[6] = []; // Sunday not listed = closed
  if (!weekIsFull(week)) throw new Error("Incomplete Tervakoski weekday timetable");
  requireText(lines, "To 24.12- Su 27.12. suljettu", "Tervakoski 24-27.12");
  requireText(lines, "Ma-Ke 28.-30.12. aukiolo 14.00-20.00", "Tervakoski 28-30.12");
  requireText(lines, "To 31.12. aukiolo 12.00-18.00", "Tervakoski 31.12");
  requireText(lines, "Pe 1.1. 2027 suljettu", "Tervakoski 1.1");
  requireText(lines, "Ti 5.1.2027 aukiolo 6.00- 18.00", "Tervakoski 5.1");
  requireText(lines, "Ke 6.1.2027 suljettu", "Tervakoski 6.1");
  // Spring span pinned line-exact from the only February item. The
  // talviloma sub-item may render merged into the Vko 9 line (nested
  // list item) or as its own line; both exact forms are accepted,
  // anything else throws.
  const listHead = lines.findIndex(line => line === "POIKKEUS- JA ERIKOISPÄIVÄT kaudella 2026-2027");
  if (listHead < 0) throw new Error("Tervakoski exception list changed");
  const spring = [
    "Pe 19.2.2027 Vesidisko",
    "Vko 9 1.3.- 7.3.2027 koululaisten talviloma, poikkeavat aukioloajat mahdollisia.",
    "To 25.3.2027 aukiolo 6.00- 18.00",
    "Pe 26.3.- Ma 29.3.2027 suljettu",
    "Ke 31.3.2027 ohjaustoiminta peruttu 8.00-12.00, huoltotyöt.",
    "Ke 5.5.2027 aukiolo 15-18.00",
    "To 6.5.2027 suljettu",
    "Kesäsulku alkaa ke 23.6.2027->",
  ];
  const talvilomaNote = "Viikon aikana uimahallikäynnin yhteydessä maksuton uimamatkamerkkien suoritus ja maksuttomat merkit, hyppytunnit ke klo 18.30-19.30 & pe klo 18.00-19.00";
  const springAt = lines.indexOf(spring[0], listHead);
  if (springAt < 0) throw new Error("Tervakoski spring exceptions changed");
  const tailLines = lines.slice(springAt, springAt + spring.length + 1);
  const merged = [spring[0], `${spring[1]} ${talvilomaNote}`, ...spring.slice(2)];
  const separate = [spring[0], spring[1], talvilomaNote, ...spring.slice(2)];
  if (JSON.stringify(tailLines.slice(0, merged.length)) !== JSON.stringify(merged) &&
      JSON.stringify(tailLines.slice(0, separate.length)) !== JSON.stringify(separate)) {
    throw new Error("Tervakoski spring exceptions changed");
  }
  // 19.2 vesidisko is the only February date allowed in the list; a new
  // February row anywhere in it (even past the pinned slice) throws.
  for (const line of lines.slice(listHead)) {
    for (const match of line.matchAll(/\b(\d{1,2})\.2\./gu)) {
      if (match[1] !== "19" || !line.startsWith("Pe 19.2.2027 Vesidisko")) {
        throw new Error(`Tervakoski February exception appeared: ${line}`);
      }
    }
  }
  checkWeekday("to", "2026-12-24"); checkWeekday("su", "2026-12-27");
  checkWeekday("ma", "2026-12-28"); checkWeekday("ke", "2026-12-30");
  checkWeekday("to", "2026-12-31"); checkWeekday("pe", "2027-01-01");
  checkWeekday("ti", "2027-01-05"); checkWeekday("ke", "2027-01-06");
  // Pinned spring rows (proof of span only, not emitted): 19.2 Fri,
  // talviloma Mon 1.3, 25.3 Thu, 26.3 Fri-29.3 Mon, 31.3 Wed, 5.5 Wed,
  // 6.5 Thu, kesäsulku Wed 23.6.
  checkWeekday("pe", "2027-02-19"); checkWeekday("ma", "2027-03-01");
  checkWeekday("to", "2027-03-25"); checkWeekday("pe", "2027-03-26");
  checkWeekday("ma", "2027-03-29"); checkWeekday("ke", "2027-03-31");
  checkWeekday("ke", "2027-05-05"); checkWeekday("to", "2027-05-06");
  checkWeekday("ke", "2027-06-23");
  const hallDated = new Map([
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []], ["2026-12-27", []],
    ["2026-12-28", [parseInterval("14-20")]], ["2026-12-29", [parseInterval("14-20")]],
    ["2026-12-30", [parseInterval("14-20")]], ["2026-12-31", [parseInterval("12-18")]],
    ["2027-01-01", []], ["2027-01-05", [parseInterval("6-18")]], ["2027-01-06", []],
  ]);
  const swimDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -30)]));
  const entryDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -60)]));
  const hours = [
    hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, tervakoskiUntil, source),
    hoursEntry("Sisäänpääsy", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, tervakoskiUntil, source),
  ];
  return { hours, exceptions: datedExceptions(swimDated, entryDated, tervakoskiUntil) };
}

// --- Mänttä (Mänttä-Vilppula): manttavilppula.fi …/uimahalli/
// Week is "start – ticketClose (hallClose)": the page states ticket sales
// close 1 h and pool areas 30 min before hall closing, and the parenthesis
// is exactly mainEnd+60 on every open day (asserted; cafe week same shape).
// So entry = start–mainEnd, swim = start–(paren−30). Mon closed for public
// swim (vesijumpat only, autumn last 30.11.2026, spring from 11.1.2027) —
// classes not encoded as swim. Year-end exceptions are ONLY in the linked
// .docx (Vuodenvaihteen-26-27-viikkojen-aukioloajat.docx, extracted raw
// 2026-12-12); the parser guards the exact href, so a replaced document
// throws for re-review instead of publishing stale Christmas hours.
// Raw-verified 2026-12-12 (h1 "Uimahalli", canonical = url).
export function manttaPoolUrl(id) {
  return id === "fi-mantan-uimahalli"
    ? "https://manttavilppula.fi/kulttuuri-ja-vapaa-aika/liikuntapalvelut/uimahalli/"
    : undefined;
}
export function parseManttaPool(html, source, id) {
  if (!manttaPoolUrl(id)) throw new Error(`Not a Mänttä pool: ${id}`);
  assertEdition(source);
  if (!html.includes("https://manttavilppula.fi/wp-content/uploads/2026/12/Vuodenvaihteen-26-27-viikkojen-aukioloajat.docx"))
    throw new Error("Finnish timetable changed: Mänttä year-end document");
  const lines = mainLines(html);
  requireText(lines, "Lipunmyynti suljetaan tunti ennen uimahallin sulkemista", "Mänttä ticket rule");
  requireText(lines, "Allastilat suljetaan 30 minuuttia ennen uimahallin sulkemista", "Mänttä pool rule");
  const head = lines.findIndex(line => line === "Aukioloajat (ei koske poikkeusaukioloaikoja):");
  if (head < 0) throw new Error("Mänttä hours block changed");
  const week = Array(7).fill(null); // hall-close intervals
  for (const line of lines.slice(head + 1, head + 8)) {
    const closed = /^(maanantai|sunnuntai)\s+\(?suljettu\)?\*?$/iu.exec(line);
    if (closed) { week[finWeekdaysLong.indexOf(closed[1].toLowerCase())] = []; continue; }
    const match = /^(tiistai|keskiviikko|torstai|perjantai|lauantai)\s*(\d{1,2}(?:[.:]\d{2})?)\s*[–—−-]\s*(\d{1,2}(?:[.:]\d{2})?)\s*\((\d{1,2})\)$/iu.exec(line);
    if (!match) throw new Error(`Mänttä weekday timetable changed: ${line}`);
    const index = finWeekdaysLong.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Mänttä weekday");
    const start = parseClock(match[2]), ticketEnd = parseClock(match[3]), hallEnd = parseClock(match[4]);
    if (hallEnd !== ticketEnd + 60) throw new Error(`Mänttä parenthesis changed: ${line}`);
    week[index] = [{ start, end: hallEnd }];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Mänttä weekday timetable");
  // .docx year-end weeks (ticket-window (hallClose) → hall interval):
  // Mon 14./21./28.12 + 4.1 10-17(18), Wed 23.12 10-17(18),
  // 24.–26.12 closed, Wed 30.12 12-20(21), 31.12–1.1 closed, 6.1 closed.
  // 29.12/2.1/5.1/7.–8.1 are ordinary days in the document; Sundays absent.
  const hallDated = new Map([
    ["2026-12-14", [parseInterval("10-18")]], ["2026-12-21", [parseInterval("10-18")]],
    ["2026-12-23", [parseInterval("10-18")]],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []],
    ["2026-12-28", [parseInterval("10-18")]], ["2026-12-30", [parseInterval("12-21")]],
    ["2026-12-31", []], ["2027-01-01", []],
    ["2027-01-04", [parseInterval("10-18")]], ["2027-01-06", []],
  ]);
  const swimDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -30)]));
  const entryDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -60)]));
  const hours = [
    hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
    hoursEntry("Lipunmyynti", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
  ];
  return { hours, exceptions: datedExceptions(swimDated, entryDated) };
}

// --- Vuokatti (Sotkamo): vuokattiareena.fi/aukioloajat/ + /uimahalli/
// The pool page has NO hours table; it links "Katso aukioloajat TÄÄLTÄ" to
// /aukioloajat/, whose UIMAHALLI block (31.8.2026–31.5.2027) is distinct
// from the AREENA block above it — parse only after the UIMAHALLI head.
// Pool page states pools close 30 min before closing; no entry cutoff is
// stated anywhere → swim only, no entry programme invented. 23.12 is not
// in POIKKEUKSET → unconfirmed. School swimming weekday mornings ~9–13
// closes monitoimiallas+slide only (25 m pool stays public) — note, not
// encoded as a closure. Raw-verified 2026-12-12 (aukioloajat h1
// "Olemme avoinna", pool h1 "Uimahalli", canonicals = urls).
export function vuokattiPoolUrl(id) {
  return id === "fi-vuokatin-uimahalli" ? "https://vuokattiareena.fi/aukioloajat/" : undefined;
}
export const vuokattiHallUrl = "https://vuokattiareena.fi/uimahalli/";
export function parseVuokattiPool(html, source, id, hallHtml) {
  if (!vuokattiPoolUrl(id)) throw new Error(`Not a Vuokatti pool: ${id}`);
  assertEdition(source);
  if (!hallHtml) throw new Error("Vuokatti pool page missing");
  requireText(mainLines(hallHtml), "Altaat suljetaan 30min ennen sulkemisaikaa.", "Vuokatti pool exit rule");
  requireText(mainLines(hallHtml), "Katso aukioloajat TÄÄLTÄ", "Vuokatti hours link");
  const lines = mainLines(html);
  const head = lines.findIndex(line => line === "UIMAHALLI");
  if (head < 0 || lines[head + 1] !== "31.8.2026 – 31.5.2027") throw new Error("Vuokatti hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 2, head + 5)) {
    const match = /^(ma-pe|la|su)\s+klo\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) throw new Error(`Vuokatti weekday timetable changed: ${line}`);
    const days = match[1].toLowerCase() === "ma-pe" ? [0, 1, 2, 3, 4]
      : [finWeekdaysShort.indexOf(match[1].toLowerCase())];
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Vuokatti weekday");
      week[index] = [parseInterval(match[2])];
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Vuokatti weekday timetable");
  if (lines[head + 5] !== "POIKKEUKSET:") throw new Error("Vuokatti exceptions changed");
  const expected = [
    "24.12. Jouluaatto – suljettu",
    "25.12. Joulupäivä klo 10.00–18.00",
    "26.12. Tapaninpäivä klo 11.00–19.00",
    "31.12. Uudenvuodenaatto klo 8.00–18.00",
    "1.1.2027 Uudenvuodenpäivä klo 10.00–18.00",
    "6.1.2027 Loppiainen klo 10.00–18.00",
  ];
  expected.forEach((line, i) => {
    if (lines[head + 6 + i] !== line) throw new Error(`Vuokatti exception changed: ${lines[head + 6 + i]}`);
  });
  const hallDated = new Map([
    ["2026-12-24", []], ["2026-12-25", [parseInterval("10-18")]],
    ["2026-12-26", [parseInterval("11-19")]], ["2026-12-31", [parseInterval("8-18")]],
    ["2027-01-01", [parseInterval("10-18")]], ["2027-01-06", [parseInterval("10-18")]],
  ]);
  const swimDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -30)]));
  const hours = [hoursEntry("Yleisöuinti", "swim",
    week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source)];
  return { hours, exceptions: datedExceptions(swimDated, null) };
}


// --- Kaarina: kaarina.fi …/liikunta/kaarinan-uimahalli + exceptions page
// as extraUrl (raw-verified 2026-12-12; canonicals = urls, h1s "Kaarinan
// uimahalli" / "Liikuntapaikkojen poikkeavat aukioloajat"). Kassa (entry)
// week is explicit; swim ends 30 min after kassa closes on weekdays
// (20.00→20.30) and weekends (17.00→17.30, swim start = kassa start
// stated), so swim = kassa start → kassa end + 30. Dated kassa windows
// on the exceptions page get the same +30 swim end. 1.1/6.1.2027 are
// not in the 2026 list → unconfirmed, never guessed.
export function kaarinaPoolUrl(id) {
  return id === "fi-kaarinan-uimahalli"
    ? "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/kaarinan-uimahalli" : undefined;
}
export const kaarinaExceptionsUrl =
  "https://kaarina.fi/fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikkojen-poikkeavat-aukioloajat";
export function parseKaarinaPool(html, source, id, exceptionsHtml) {
  if (!kaarinaPoolUrl(id)) throw new Error(`Not a Kaarina pool: ${id}`);
  assertEdition(source);
  if (!exceptionsHtml) throw new Error("Kaarina exceptions page missing");
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy kello 20.30. Uimahallista on oltava ulkona kello 21.00.", "Kaarina weekday swim end");
  requireText(lines, "Uima-aika kello 12.00-17.30. Uimahallista on oltava ulkona kello 17.45.", "Kaarina weekend swim");
  const grab = (re, what) => [parseInterval(exactlyOne(lines, re, what)[1])];
  const monWedFri = grab(/^Maanantaisin, keskiviikkoisin ja perjantaisin kello (\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/u, "Kaarina Mon/Wed/Fri");
  const tue = grab(/^Tiistaisin kello (\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/u, "Kaarina Tue");
  const thu = grab(/^Torstaisin kello (\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/u, "Kaarina Thu");
  const weekend = grab(/^Lauantaisin ja sunnuntaisin kello (\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/u, "Kaarina weekend");
  const entryWeek = [monWedFri, tue, monWedFri, thu, monWedFri, weekend, weekend];
  if (monWedFri[0].end + 30 !== 20 * 60 + 30 || weekend[0].end + 30 !== 17 * 60 + 30)
    throw new Error("Kaarina swim-end offset drifted from kassa close + 30");
  const xlines = mainLines(exceptionsHtml);
  const head = xlines.indexOf("Kaarinan uimahalli ja Kuntokoulu");
  const tail = xlines.indexOf("Keskusliikuntapuisto");
  if (head < 0 || tail <= head) throw new Error("Kaarina exceptions section changed");
  const section = xlines.slice(head + 1, tail);
  const xgrab = (re, what) => exactlyOne(section, re, what);
  const dec22 = xgrab(/^ti 22\.12\. Uimahalli ja Kuntokoulu avautuu vasta klo (\d{1,2})$/u, "Kaarina 22.12");
  const dec23 = xgrab(/^ke 23\.12\. Jouluaaton aatto, kassa avoinna klo (\d{1,2}-\d{1,2})$/u, "Kaarina 23.12");
  xgrab(/^to 24\.12\.-la 26\.12\. Joulu, suljettu$/u, "Kaarina Christmas closure");
  const dec31 = xgrab(/^to 31\.12\. Uudenvuoden aatto, kassa avoinna klo (\d{1,2}-\d{1,2})$/u, "Kaarina 31.12");
  checkWeekday("ti", "2026-12-22"); checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24"); checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31");
  const entryDated = new Map([
    ["2026-12-22", [{ start: parseClock(dec22[1]), end: tue[0].end }]],
    ["2026-12-23", [parseInterval(dec23[1])]],
    ["2026-12-24", []], ["2026-12-25", []], ["2026-12-26", []],
    ["2026-12-31", [parseInterval(dec31[1])]],
  ]);
  const swimDated = new Map([...entryDated].map(([d, s]) => [d, applyOffset(s, 30)]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", entryWeek.map(s => applyOffset(s, 30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Kangasala Kuohu: kangasalanuimahalli.fi/uimahalli/hinnat-ja-aukioloajat/
// (raw-verified 2026-12-12; canonical = url, h1 "Hinnat ja aukioloajat").
// Hall week; entry ends 75 min and pool area 30 min before closing.
// June variant below the week is pinned only to keep it out. Generic
// exception rules only: holiday eves close 18.00 (31.12 + 5.1 derived),
// tapaninpäivä/loppiainen 10-18, jouluaatto/joulupäivä/uudenvuodenpäivä
// closed. 23.12 has no rule → unconfirmed, never guessed.
export function kangasalaPoolUrl(id) {
  return id === "fi-kangasalan-uimahalli-kuohu"
    ? "https://kangasalanuimahalli.fi/uimahalli/hinnat-ja-aukioloajat/" : undefined;
}
export function parseKangasalaPool(html, source, id) {
  if (!kangasalaPoolUrl(id)) throw new Error(`Not a Kangasala pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  const head = lines.findIndex(l => l.startsWith("Sisäänpääsy päättyy 75 minuuttia"));
  if (head < 0 || lines[head] !== "Sisäänpääsy päättyy 75 minuuttia ennen sulkemista. Allasosasto, kahvila ja lipunmyynti sulkeutuvat 30 minuuttia ennen sulkemista.")
    throw new Error("Kangasala exit rule changed");
  const names = ["Maanantaina", "Tiistaina", "Keskiviikkona", "Torstaina", "Perjantaina", "Lauantaina", "Sunnuntai"];
  if (lines[head + 1] !== "Aukioloajat:") throw new Error("Kangasala hours block changed");
  const week = names.map((name, day) => {
    const m = new RegExp(`^${name} klo (\\d{1,2}\\.\\d{2}\\s*[–-]\\s*\\d{1,2}\\.\\d{2})$`, "u").exec(lines[head + 2 + day] ?? "");
    if (!m) throw new Error(`Kangasala weekday timetable changed: ${lines[head + 2 + day]}`);
    return [parseInterval(m[1])];
  });
  if (!weekIsFull(week)) throw new Error("Incomplete Kangasala weekday timetable");
  const tail = [
    "Aukioloajat kesäkuussa pl. huoltotauko (yleensä juhannukselta heinäkuun loppuun):",
    "Maanantaina klo 6.00–19.30", "Tiistaina klo 6.00–19.30",
    "Keskiviikkona klo 11.00–19.30", "Torstaina klo 6.00–19.30",
    "Perjantaina klo 6.00–19.30", "Lauantaina klo 10.00–18.00",
    "Sunnuntaina suljettu", "Poikkeavat aukioloajat",
    "Arkipyhien aattopäivät: Kuohu suljetaan klo 18.",
    "Pääsiäinen to-ma: Aukiolo klo 10-18.",
    "Helatorstai, tapaninpäivä, loppiainen: Aukiolo klo 10-18.",
    "Kesäkuu: Aukiolo ark. klo 19:30 saakka, la klo 10-18, su suljettu. Huoltotauko yleensä juhannukselta alkaen 5-7 vko.",
    "Uudenvuodenpäivä, vappupäivä, juhannusaatto, juhannuspäivä, itsenäisyyspäivä, jouluaatto, joulupäivä: Kuohu on suljettu.",
  ];
  if (JSON.stringify(lines.slice(head + 9, head + 9 + tail.length)) !== JSON.stringify(tail))
    throw new Error("Kangasala June/exceptions block changed");
  const eve = day => [{ start: week[day][0].start, end: 18 * 60 }];
  const hallDated = new Map([
    ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", [parseInterval("10-18")]],
    ["2026-12-31", eve(3)], ["2027-01-01", []],
    ["2027-01-05", eve(1)], ["2027-01-06", [parseInterval("10-18")]],
  ]);
  const swimDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -30)]));
  const entryDated = new Map([...hallDated].map(([d, s]) => [d, applyOffset(s, -75)]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)), editionStart, editionUntil, source),
      hoursEntry("Sisäänpääsy", "entry", week.map(s => applyOffset(s, -75)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(swimDated, entryDated),
  };
}

// --- Nivala Uikko: liikunta.nivala.fi/aukioloajat/ + /liikuntakeskus-uikko/
// uimala/ as extraUrl for the ticket rule (raw-verified 2026-12-12;
// canonicals = urls, h1s "Liikuntakeskus Uikon aukioloajat" / "Uikko
// Uimala kutsuu polskimaan"). Uimala week only — kahvio/kuntosali and
// keilahalli weeks below it are pinned out by the exact block. Swim
// ends 30 min, ticket sales 60 min before closing. No Christmas
// programme is published → every edition holiday unconfirmed; a
// holiday word appearing on the hours page throws for re-review.
export function nivalaPoolUrl(id) {
  return id === "fi-nivalan-uimahalli-uikko"
    ? "https://liikunta.nivala.fi/aukioloajat/" : undefined;
}
export const nivalaHallUrl = "https://liikunta.nivala.fi/liikuntakeskus-uikko/uimala/";
export function parseNivalaPool(html, source, id, hallHtml) {
  if (!nivalaPoolUrl(id)) throw new Error(`Not a Nivala pool: ${id}`);
  assertEdition(source);
  if (!hallHtml) throw new Error("Nivala hall page missing");
  requireText(mainLines(hallHtml),
    "Uintiaika päättyy puolituntia ennen varsinaista sulkemisaikaa. Lipunmyynti lopetetaan tunti ennen sulkemisaikaa.",
    "Nivala exit rules");
  const lines = mainLines(html);
  if (/joulu|uudenvuod|loppiai/iu.test(lines.join(" ")))
    throw new Error("Nivala holiday programme published - review");
  const head = lines.indexOf("Uimalan aukioloajat");
  const block = ["Ma-ti 14.00-21.00", "Ke 8.00-21.00", "To 14.00-21.00",
    "Pe 6.00-20.00", "La 11.00-18.00", "Su 12.00-17.00",
    "Uintiaika loppuu 30min ennen sulkemista!"];
  if (head < 0 || JSON.stringify(lines.slice(head + 1, head + 1 + block.length)) !== JSON.stringify(block))
    throw new Error("Nivala Uimala timetable changed");
  const at = i => [parseInterval(block[i].replace(/^\S+ /u, ""))];
  const week = [at(0), at(0), at(1), at(2), at(3), at(4), at(5)];
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)), editionStart, editionUntil, source),
      hoursEntry("Lipunmyynti", "entry", week.map(s => applyOffset(s, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(new Map(), new Map()),
  };
}

// --- Orimattila: orimattila.fi …/sisaliikuntapaikat/uimahalli/
// (raw-verified 2026-12-12; canonical = url, h1 "Uimahalli"). The hours
// block sits in the right sidebar, OUTSIDE <main>, so mainLines cannot
// see it; the tag-stripped page text is anchored instead. Edition
// 1.1.–14.6. + 10.8.–31.12.2026 → validTo 2026-12-31 and the parser
// throws after it. Swim ends 30 min before closing; no entry cutoff is
// stated → swim only, no entry invented. 23.–26.12 + 31.12 closed
// (page prints "ke 31.12", a weekday typo — 31.12.2026 is Thursday;
// pinned literally, not weekday-checked). 1.1/6.1.2027 fall outside
// the edition → no programme, never guessed.
export function orimattilaPoolUrl(id) {
  return id === "fi-orimattilan-uimahalli"
    ? "https://orimattila.fi/vapaa-aika-ja-hyvinvointi/liikuntapalvelut/liikuntapaikat/sisaliikuntapaikat/uimahalli/"
    : undefined;
}
export function parseOrimattilaPool(html, source, id) {
  if (!orimattilaPoolUrl(id)) throw new Error(`Not an Orimattila pool: ${id}`);
  assertEdition(source, "2026-12-31");
  const text = html.replace(/<[^>]+>/gu, " ").replace(/&nbsp;/gu, " ").replace(/\s+/gu, " ");
  const m = /Uimahallin aukioloajat 1\.1\.-14\.6\. ja 10\.8\.-31\.12\.2026 Ma klo (\d{1,2}–\d{1,2}) Ti klo (\d{1,2}–\d{1,2}) Ke klo (\d{1,2})\s*–(\d{1,2}) To klo (\d{1,2}–\d{1,2}) Pe klo (\d{1,2}–\d{1,2}) La klo (\d{1,2}–\d{1,2}) Su klo (\d{1,2}–\d{1,2}) Uintiaika päättyy 30min ennen uimahallin sulkeutumista\. Kahvio sulkeutuu tuntia ennen uimahallin sulkeutumista! Poikkeavat aukioloajat uimahallissa:/u.exec(text);
  if (!m) throw new Error("Orimattila hours block changed");
  for (const line of ["ke 23.12.- la 26.12. Joulu , SULJETTU",
    "ke 31.12. Uuden vuoden aatto , SULJETTU", "Uimahallin huoltotauko 15.6.-9.8.2026"])
    if (!text.includes(line)) throw new Error(`Orimattila exceptions changed: ${line}`);
  checkWeekday("ke", "2026-12-23"); checkWeekday("la", "2026-12-26");
  const week = [m[1], m[2], `${m[3]}-${m[4]}`, m[5], m[6], m[7], m[8]]
    .map(value => [parseInterval(value)]);
  const swimDated = new Map([
    ["2026-12-23", []], ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", []], ["2026-12-31", []],
  ]);
  return {
    hours: [hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)),
      editionStart, "2026-12-31", source)],
    exceptions: exceptionListForKind(swimDated, finHolidayDays, editionStart, "2026-12-31", "swim"),
  };
}

// --- Pyhäjärvi: pyhajarvi.fi/fi/aukioloajat (raw-verified 2026-12-12;
// canonical http://www.pyhajarvi.fi/fi/aukioloajat, h1 "Aukioloajat").
// Printed UIMAHALLIN week = swim week (Kokemäki/Veteli precedent; no
// swim-end offset is published, none invented), ticket sales end 60
// min earlier → entry programme. Gym week below is pinned out.
// Exceptions defer to Ajankohtaista and none are published for
// Christmas → every edition holiday unconfirmed; a holiday word
// appearing on this page throws for re-review.
export function pyhajarviPoolUrl(id) {
  return id === "fi-pyhajarven-uimahalli"
    ? "https://www.pyhajarvi.fi/fi/aukioloajat" : undefined;
}
export function parsePyhajarviPool(html, source, id) {
  if (!pyhajarviPoolUrl(id)) throw new Error(`Not a Pyhäjärvi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  if (/joulu|uudenvuod|loppiai/iu.test(lines.join(" ")))
    throw new Error("Pyhäjärvi holiday programme published - review");
  const head = lines.indexOf("UIMAHALLIN AUKIOLOAJAT");
  if (head < 0 || lines[head - 1] !== "Huom. Poikkeusaukioloajat löydät Ajankohtaista- välilehdeltä.")
    throw new Error("Pyhäjärvi hours block changed");
  const week = Array(7).fill(null);
  for (const line of lines.slice(head + 1, head + 8)) {
    const closed = /^(\S+) SULJETTU$/u.exec(line);
    const open = /^(\S+) (\d{1,2}:\d{2} - \d{1,2}:\d{2})$/u.exec(line);
    const index = finWeekdaysLong.indexOf((closed ?? open)?.[1]?.toLowerCase());
    if (index < 0 || week[index] !== null) throw new Error(`Pyhäjärvi weekday timetable changed: ${line}`);
    week[index] = closed ? [] : [parseInterval(open[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Pyhäjärvi weekday timetable");
  if (lines[head + 8] !== "Lipunmyynti sulkeutuu (1) tuntia aikaisemmin." ||
      lines[head + 9] !== "KUNTOSALIN AUKIOLOAJAT")
    throw new Error("Pyhäjärvi ticket rule changed");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source),
      hoursEntry("Lipunmyynti", "entry", week.map(s => applyOffset(s, -60)), editionStart, editionUntil, source),
    ],
    exceptions: datedExceptions(new Map(), new Map()),
  };
}

// --- Oulainen Lähde: oulainen.fi/uimahalli-lahde (raw-verified
// 2026-12-12; canonical http://www.oulainen.fi/uimahalli-lahde, h1 x2
// "Uimahalli Lähde"). Text edition 7.9.–13.12.2026 (Thu 6.30-8.00
// morning swim wristband-only → swim slot with no entry slot), then
// four dated weeks 14.12.2026–10.1.2027 transcribed 2026-12-12 from
// the official JOULU 2026 poster image on the same page (sha256
// 788fd740…a12a2; parser anchors the poster filename, digest cannot
// be checked from HTML). Ticket sales end 60 min, swim 30 min before
// closing. Normal hours resume 11.1.2027 (contents unpublished), so
// the parser throws from 11.1 — recheck by 2027-01-08.
export function oulainenPoolUrl(id) {
  return id === "fi-uimahalli-lahde" ? "https://www.oulainen.fi/uimahalli-lahde" : undefined;
}
export function parseOulainenPool(html, source, id) {
  if (!oulainenPoolUrl(id)) throw new Error(`Not an Oulainen pool: ${id}`);
  assertEdition(source, "2027-01-10");
  if (!html.includes("/sites/oulainen.fi/files/Uimahalli%20L%C3%A4hde/JOULU%202026%20(1).jpg"))
    throw new Error("Oulainen Christmas poster changed; re-transcribe before wiring");
  const lines = mainLines(html);
  const head = lines.indexOf("7.9 - 13.12.2026");
  const block = ["MA14.00-21.00", "TI6.30-21.00", "KE14.00-21.00",
    "TO*6.30-8.00", "14.00-21.00", "PE14.00-20.00", "LA11.00-18.00",
    "SUSULJETTU", "*Torstain aamu-uinti vain omalla rannekkeella.",
    "Lipunmyynti ja kahvio suljetaan tuntia ennen, uintiaika päättyy puoli tuntia ennen sulkemisaikaa.",
    "Arkipyhien aattoina suljemme 20.00. Juhlapyhät olemme kiinni."];
  if (head < 0 || lines[head - 1] !== "Aukioloajat" ||
      JSON.stringify(lines.slice(head + 1, head + 1 + block.length)) !== JSON.stringify(block))
    throw new Error("Oulainen timetable changed");
  const at = i => [parseInterval(block[i].replace(/^[A-ZÅÄÖ*]+/u, ""))];
  const week = [at(0), at(1), at(2), [...at(3), ...at(4)], at(5), at(6), []];
  const swimWeek = week.map(s => applyOffset(s, -30));
  const entryWeek = week.map((s, day) =>
    applyOffset(day === 3 ? s.slice(1) : s, -60));
  const christmas = [
    ["2026-12-14", "2026-12-20", ["14-21","14-21","14-21","14-21","14-20","11-18",null]],
    ["2026-12-21", "2026-12-27", ["12-20","12-20","11-18",null,null,null,null]],
    ["2026-12-28", "2027-01-03", ["12-20","12-20","12-20","11-18",null,"11-18",null]],
    ["2027-01-04", "2027-01-10", ["12-20","12-20",null,"12-20","12-20","11-18",null]],
  ];
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, "2026-12-13", source),
      hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, "2026-12-13", source),
      ...christmas.flatMap(([from, to, ranges]) => {
        const datedWeek = ranges.map(range => range ? [parseInterval(range)] : []);
        return [
          hoursEntry("Yleisöuinti", "swim", datedWeek.map(slots => applyOffset(slots, -30)), from, to, source),
          hoursEntry("Lipunmyynti", "entry", datedWeek.map(slots => applyOffset(slots, -60)), from, to, source),
        ];
      }),
    ],
    exceptions: [
      ...exceptionListForKind(new Map(), finHolidayDays, editionStart, "2026-12-13", "swim"),
      ...exceptionListForKind(new Map(), finHolidayDays, editionStart, "2026-12-13", "entry"),
    ],
  };
}

// --- Kuhmo: kuhmo.fi .../uimahalli/ (raw-verified 2026-12-12; h1
// "Uimahalli", canonical = url). NO standing week: five dated week blocks
// 7.12.2026-10.1.2027, each pinned verbatim and emitted as its own dated
// swim+entry programme (sequential validFrom/validTo). Pool area exit and
// outer-door/cashier lock are both 30 min before hall closing, so swim and
// entry end at the same instant (close-30); no offset is invented. The
// 14.-20.12. block lists ma-la only: Sunday 20.12 is unconfirmed, never
// guessed closed, so that block ends 19.12 and 20.12 is an unconfirmed
// exception. Edition cliff 2027-01-10: after it the parser throws and
// last-good is kept until the next blocks are reviewed (~7.1 recheck).
// Supersedes the unwired round-5 dated-record draft (21.-27.12. only).
export function kuhmoPoolUrl(id) {
  return id === "fi-kuhmon-uimahalli"
    ? "https://www.kuhmo.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli/"
    : undefined;
}
const kuhmoBlocks = [
  ["Aukioloajat 7.-13.12.", "2026-12-07", "2026-12-13"],
  ["Aukioloajat 14.-20.12.", "2026-12-14", "2026-12-19"],
  ["Aukioloajat 21.-27.12.", "2026-12-21", "2026-12-27"],
  ["Aukioloajat 28.12.26.-3.1.27.", "2026-12-28", "2027-01-03"],
  ["Aukioloajat 4.1.-10.1.", "2027-01-04", "2027-01-10"],
];
// Parentheticals are part of the pin: a new note (closure, event) throws.
const kuhmoNotes = new Map([
  ["2026-12-14", "tonttu-uinti klo 16.30-19.30"],
  ["2026-12-18", "henkilökunnan koulutus"],
  ["2026-12-19", "tunnelmallinen joulu-uinti"],
  ["2026-12-24", "jouluaatto"], ["2026-12-25", "joulupäivä"],
  ["2026-12-26", "tapaninpäivä"], ["2026-12-31", "uudenvuodenaatto"],
  ["2027-01-01", "uudenvuodenpäivä"], ["2027-01-06", "loppiainen"],
]);
export function parseKuhmoPool(html, source, id) {
  if (!kuhmoPoolUrl(id)) throw new Error(`Not a Kuhmo pool: ${id}`);
  assertEdition(source, "2027-01-10");
  const lines = mainLines(html);
  requireText(lines, "Ulko-ovi menee lukkoon puoli tuntia ennen hallin sulkemisaikaa.", "Kuhmo entry cutoff");
  requireText(lines, "Allastilasta on poistuttava viimeistään 30 minuuttia ennen sulkemisaikaa", "Kuhmo pool cutoff");
  const hours = [];
  for (const [header, from, to] of kuhmoBlocks) {
    const head = lines.indexOf(header);
    if (head < 0 || lines.lastIndexOf(header) !== head)
      throw new Error(`Kuhmo week block changed: ${header}`);
    const week = Array(7).fill(null);
    let day = from;
    for (let i = head + 1; ; i += 1) {
      const m = /^(ma|ti|ke|to|pe|la|su) – (?:klo (\d{1,2}(?:\.\d{2})?-\d{1,2}(?:\.\d{2})?)|suljettu)(?: \((.+)\))?$/u.exec(lines[i] ?? "");
      if (!m) break;
      const index = finWeekdaysShort.indexOf(m[1]);
      checkWeekday(m[1], day);
      if (week[index] !== null || day > to) throw new Error(`Kuhmo day out of block: ${day}`);
      if ((m[3] ?? null) !== (kuhmoNotes.get(day) ?? null))
        throw new Error(`Kuhmo day note changed: ${day}`);
      week[index] = m[2] ? [parseInterval(m[2])] : [];
      day = new Date(Date.parse(`${day}T00:00:00Z`) + 864e5).toISOString().slice(0, 10);
    }
    if (day <= to) throw new Error(`Kuhmo week block incomplete: ${header}`);
    // Unlisted weekdays inside the validity window would be a guess.
    for (let d = from; d <= to; d = new Date(Date.parse(`${d}T00:00:00Z`) + 864e5).toISOString().slice(0, 10))
      if (week[(new Date(`${d}T00:00:00Z`).getUTCDay() + 6) % 7] === null)
        throw new Error(`Kuhmo weekday unlisted inside block: ${d}`);
    for (let i = 0; i < 7; i += 1) week[i] ??= [];
    hours.push(
      hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)), from, to, source),
      hoursEntry("Sisäänpääsy", "entry", week.map(s => applyOffset(s, -30)), from, to, source),
    );
  }
  const unconfirmed = new Map([["2026-12-20", "unconfirmed"]]);
  return { hours, exceptions: [
    ...exceptionListForKind(unconfirmed, [], "2026-12-07", "2027-01-10", "swim"),
    ...exceptionListForKind(unconfirmed, [], "2026-12-07", "2027-01-10", "entry"),
  ] };
}

// --- Vesimaailma Louhi (Lempäälä): vesimaailmalouhi.fi/ (raw-verified
// 2026-12-12; h1 "Tervetuloa Vesimaailma Louheen!", canonical = url).
// Standing week ma/ke/to/pe 6-20, ti 10-20, la-su + arkipyhät 11-18;
// ticket sales end 60 min and pools close 30 min before closing. The
// footer generic rules are pinned verbatim: close 18.00 on
// uudenvuodenaatto/juhannusaaton aatto/jouluaaton aatto; closed
// juhannusaatto/-päivä, jouluaatto, joulupäivä, uudenvuodenpäivä. Body
// (arkipyhä rule) and footer (la-su only) week lines are both pinned.
// 5.1 has no rule: ordinary Tuesday 10-20. Tunnelmauinnit are atmosphere
// sessions inside ordinary hours, not encoded. The dynamic "avoinna
// tänään" banner is never anchored.
export function louhiPoolUrl(id) {
  return id === "fi-vesimaailma-louhi" ? "https://vesimaailmalouhi.fi/" : undefined;
}
export function parseLouhiPool(html, source, id) {
  if (!louhiPoolUrl(id)) throw new Error(`Not a Louhi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Lipun myynti päättyy 1 h ennen Louhen sulkeutumista.", "Louhi ticket cutoff");
  requireText(lines, "Altaat sulkeutuvat 30 min ennen Louhen sulkeutumista.", "Louhi pool cutoff");
  const body = lines.indexOf("Aukioloajat:");
  if (body < 0 || JSON.stringify(lines.slice(body + 1, body + 4)) !== JSON.stringify([
    "ma, ke, to ja pe klo 6-20", "ti klo 10-20", "la-su ja arkipyhinä klo 11-18.",
  ])) throw new Error("Louhi body week changed");
  const foot = lines.lastIndexOf("Aukioloajat");
  // The footer now restates the exact weekday-holiday hours in the
  // main calendar. A different restatement must still stop publication.
  const restated = lines[foot + 6] === "Arkipyhinä klo 11-18";
  if (foot < 0 || JSON.stringify(lines.slice(foot + 1, foot + (restated ? 17 : 16))) !== JSON.stringify([
    "Ma, ke, to, pe klo 6–20", "Ti klo 10–20", "La–su klo 11–18",
    "Lipun myynti päättyy 1 h ennen Louhen sulkeutumista.",
    "Altaat sulkeutuvat 30 min ennen Louhen sulkeutumista.",
    ...(restated ? ["Arkipyhinä klo 11-18"] : []),
    "Louhi sulkeutuu klo 18 seuraavina päivinä:",
    "Uudenvuoden aattona", "Juhannusaaton aattona", "Jouluaaton aattona",
    "Suljettu:", "Juhannusaattona", "Juhannuspäivänä", "Jouluaattona",
    "Joulupäivänä", "Uudenvuodenpäivänä",
  ])) throw new Error("Louhi footer rules changed");
  const weekday = [parseInterval("6-20")], tue = [parseInterval("10-20")];
  const weekend = [parseInterval("11-18")];
  const week = [weekday, tue, weekday, weekday, weekday, weekend, weekend];
  checkWeekday("ke", "2026-12-23"); checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25"); checkWeekday("la", "2026-12-26");
  checkWeekday("to", "2026-12-31"); checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  const hallDated = new Map([
    // 23+31.12 HELD unconfirmed 2026-12-12: footer generic rule (close 18)
    // conflicts with Ideapark tunnelmauinnit 6-20 "koko aukioloajan" both
    // days. Do not pick a winner; recheck ~20.12.
    ["2026-12-23", "unconfirmed"],
    ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", weekend], // arkipyhä rule
    ["2026-12-31", "unconfirmed"],
    ["2027-01-01", []],
    ["2027-01-06", weekend], // arkipyhä rule
  ]);
  const swimDated = new Map([...hallDated].map(([d, s]) => [d, s === "unconfirmed" ? s : applyOffset(s, -30)]));
  const entryDated = new Map([...hallDated].map(([d, s]) => [d, s === "unconfirmed" ? s : applyOffset(s, -60)]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)), editionStart, editionUntil, source),
      hoursEntry("Lipunmyynti", "entry", week.map(s => applyOffset(s, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Vierumäen uimahalli (Heinola): vierumaki.fi FI pool page.
// Printed hours are pool hours ("Allastilat suljetaan aikataulussa
// merkityn ajan mukaisesti"); ticket sales and entry close 30 min earlier,
// so swim = printed, entry = printed with end -30. Maintenance closure
// 14.-17.12.2026 and the full Christmas table are exact-matched; a changed
// page throws. Catalogue website is the EN-slug URL; this FI page is the
// collector source (canonical == itself, verified 2026-12-12).
export function vierumakiPoolUrl(id) {
  return id === "fi-vierumaen-uimahalli"
    ? "https://vierumaki.fi/liikuntapalveluiden-paasivu/liikuntatilat-ja-liikuntapaikat/uimahalli"
    : undefined;
}
export function parseVierumakiPool(html, source, id) {
  if (!vierumakiPoolUrl(id)) throw new Error(`Not a Vierumäki pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uimahalli | Aukioloajat", "Vierumäki hours heading");
  requireText(lines, "Lipunmyynti loppuu puoli tuntia ennen hallin sulkeutumista. Allastilat suljetaan aikataulussa merkityn ajan mukaisesti", "Vierumäki pool-close rule");
  requireText(lines, "Uimahallin sisäänpääsy sulkeutuu puoli tuntia ennen uimahallin sulkemista.", "Vierumäki entry rule");
  requireText(lines, "Uimahalli on suljettu 14.–17.12.2026 huoltotoimenpiteiden vuoksi.", "Vierumäki maintenance closure");
  requireText(lines, "Uimahalli avataan jälleen perjantaina 18.12.2026 normaalien aukioloaikojen mukaisesti.", "Vierumäki reopening");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^((?:ma|ti|ke|to|pe|la|su)(?:-(?:ma|ti|ke|to|pe|la|su))?) klo (\d{1,2}-\d{1,2})$/u.exec(line);
    if (!match) continue;
    const [first, last] = match[1].split("-");
    const start = parseDayGroup(first)[0];
    const end = last ? parseDayGroup(last)[0] : start;
    if (end < start) throw new Error(`Vierumäki weekday range changed: ${line}`);
    for (let day = start; day <= end; day += 1) {
      if (week[day] !== null) throw new Error("Duplicate Vierumäki weekday");
      week[day] = [parseInterval(match[2])];
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Vierumäki weekday timetable");
  for (const line of [
    "Uimahallin aukioloajat joulun aikaan:",
    "ke 23.12. klo 13–20",
    "jouluaatto 24.12. klo 8–15",
    "joulupäivä 25.12. klo 11–20",
    "tapaninpäivä 26.12. klo 10-20",
    "su-ke 27.–30.12. klo 10-21",
    "uudenvuodenaatto 31.12. klo 10–21",
    "pe-ma 1.-4.1. klo 10-21",
    "ti 5.1. klo 13-20",
    "loppiainen 6.1. klo 10-17",
  ]) requireText(lines, line, `Vierumäki Christmas ${line.slice(0, 24)}`);
  checkWeekday("ke", "2026-12-23"); checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25"); checkWeekday("la", "2026-12-26");
  checkWeekday("su", "2026-12-27"); checkWeekday("ke", "2026-12-30");
  checkWeekday("to", "2026-12-31"); checkWeekday("pe", "2027-01-01");
  checkWeekday("ma", "2027-01-04"); checkWeekday("ti", "2027-01-05");
  checkWeekday("ke", "2027-01-06");
  const swimDated = new Map([
    ["2026-12-14", []], ["2026-12-15", []], ["2026-12-16", []],
    ["2026-12-17", []],
    ["2026-12-23", [parseInterval("13-20")]],
    ["2026-12-24", [parseInterval("8-15")]],
    ["2026-12-25", [parseInterval("11-20")]],
    ["2026-12-26", [parseInterval("10-20")]],
    ["2026-12-27", [parseInterval("10-21")]],
    ["2026-12-28", [parseInterval("10-21")]],
    ["2026-12-29", [parseInterval("10-21")]],
    ["2026-12-30", [parseInterval("10-21")]],
    ["2026-12-31", [parseInterval("10-21")]],
    ["2027-01-01", [parseInterval("10-21")]],
    ["2027-01-02", [parseInterval("10-21")]],
    ["2027-01-03", [parseInterval("10-21")]],
    ["2027-01-04", [parseInterval("10-21")]],
    ["2027-01-05", [parseInterval("13-20")]],
    ["2027-01-06", [parseInterval("10-17")]],
  ]);
  const entryDated = new Map(
    [...swimDated].map(([day, slots]) => [day, applyOffset(slots, -30)]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source),
      hoursEntry("Sisäänpääsy", "entry", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}
