// Round-2 Finnish gap-fill pool adapters (2026-12-08/09).
// DRAFT: NOT wired into scripts/prepare-nordic-catalogue.mjs and NOT verified
// against live raw HTML on the Lenovo publisher. Strict, fail-closed: an
// exact exit rule, exactly 7 weekdays covered, dated exceptions only from an
// allow-list, a dated edition window. A changed page must throw, never
// publish wrong hours. See ../README.md for per-venue status.
//
// Edition window: 2026-12-08 → 2027-01-31 (Kitee ends 2027-01-01, see its
// parser). Re-review before the window ends.
// Pool facts, contacts, amenities and spa are NOT returned here (except
// where noted). Those go via the reviewed seed.
//
// On merge, copy this file into scripts/ beside
// finnish-pool-hours-shared.mjs; the import below already uses the local
// path. The shared module in this directory is a verbatim copy of the
// round-1 file (same content, 2026-12-08) so this directory is
// self-contained; do not merge two copies into scripts/.
import {
  editionStart, editionUntil, finHolidayDays, finWeekdaysShort, finWeekdaysLong,
  normalized, dateIn, asDate, weekdayOf, assertEdition, parseClock, parseInterval,
  parseDayGroup, hoursEntry, mainLines, findTable, tableAfterHeading,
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

// One weekday's interval, or "" when closed. "6.30–21.00", "6-21", "12:00-21:00".
const intervalOrClosed = cell => {
  const text = normalized(cell).replace(/\*/gu, "");
  if (/^suljettu$/iu.test(text)) return null;
  return parseInterval(text);
};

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

// --- Kotka Karhula: Suomi.fi directory (week + exceptions) + the shared
// Kotka rules page (cutoffs). Week from Suomi.fi, NOT kotka.fi — flag in
// README. The eve-close derivation (23.12/31.12 close 18:00) is the shared
// Kotka rule, verified on the Katariina page only; confirm it applies to
// Karhula on Lenovo. The feed lists 6.12.2027 (not 2026) — no 6.12.2026
// record exists; the feed was last updated 1.12.2025.
export function karhulaPoolUrl(id) {
  return id === "fi-karhulan-uimahalli"
    ? "https://suomi.fi/palvelut/palvelupiste/karhulan-uimahalli-kotkan-kaupunki/7e06efb5-bd57-492e-820a-f35450a5912f"
    : undefined;
}
export const karhulaRulesUrl = "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/";
export function parseKarhulaPool(directoryHtml, rulesHtml, source, id) {
  if (!karhulaPoolUrl(id)) throw new Error(`Not a Karhula pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(directoryHtml);
  const joined = lines.join(" ");
  const weekMatch = /maanantai\s+(\S+),\s*tiistai\s+(\S+),\s*keskiviikko\s+(\S+),\s*torstai-perjantai\s+(\S+),\s*lauantai-sunnuntai\s+(\S+)/iu.exec(joined);
  if (!weekMatch) throw new Error("Karhula week not found");
  const hall = [1, 2, 3, 4, 5].map(n => [parseInterval(weekMatch[n])]);
  const week = [hall[0], hall[1], hall[2], hall[3], hall[3], hall[4], hall[4]];
  if (!weekIsFull(week)) throw new Error("Incomplete Karhula weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  requireText(lines, "24.12.2026 jouluaatto, Suljettu, 25.12.2026 joulupäivä, Suljettu, 26.12.2026 tapaninpäivä, Suljettu, 1.1.2027 uudenvuodenpäivä, Suljettu", "Karhula Christmas exceptions");
  const dated = new Map();
  const excLine = lines.find(line => line.toLowerCase().includes("24.12.2026 jouluaatto"));
  for (const match of excLine.matchAll(/(\d{1,2})\.(\d{1,2})\.(\d{4})\s+[^,]*,\s*suljettu/giu)) {
    dated.set(asDate(+match[1], +match[2], +match[3]), []);
  }
  const ruleLines = mainLines(rulesHtml);
  requireText(ruleLines, "Kassa menee kiinni tuntia ennen uimahallin sulkeutumista.", "Karhula kassa cutoff");
  requireText(ruleLines, "Uintiaika päättyy 30 min ennen", "Karhula swim exit rule");
  // Shared Kotka eve rule (see header): 23.12 (Wed) and 31.12 (Thu) close 18:00.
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
// swim ends, exit 30 min after swim end, swim time 2 h. Entry start is NOT
// printed; the entry week below assumes ticket sales open when swimming
// opens — flagged in README. 26.12 and 6.1 are not in the page's exception
// list (normal hours by that reading); the adapter still emits them as
// unconfirmed per the fail-closed contract.
// Week/exception line wordings below reproduce the 2026-12-08 research
// notes, not byte-exact page text — Lenovo must confirm the raw HTML.
export function pikkuSaimaaPoolUrl(id) {
  return id === "fi-uimahalli-pikkusaimaa"
    ? "https://savonlinna.fi/asukas/liikunta-ja-ulkoilu/uimahalli/"
    : undefined;
}
export function parsePikkuSaimaaPool(html, source, id) {
  if (!pikkuSaimaaPoolUrl(id)) throw new Error(`Not a PikkuSaimaa pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika on 2 tuntia.", "PikkuSaimaa swim time");
  requireText(lines, "Lipunmyynti päättyy 30 minuuttia ennen uintiajan päättymistä.", "PikkuSaimaa ticket cutoff");
  const joined = lines.join(" ");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate PikkuSaimaa weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete PikkuSaimaa weekday timetable");
  const swimWeek = week;
  const entryWeek = week.map(slots => applyOffset(slots, -30).map(slot => ({ start: slots[0].start, end: slot.end })));
  requireText(lines, "6.12. suljettu", "PikkuSaimaa 6.12");
  requireText(lines, "23.-25.12. suljettu", "PikkuSaimaa 23-25.12");
  requireText(lines, "31.12. klo 13.30-18", "PikkuSaimaa 31.12");
  requireText(lines, "1.1.2027 suljettu", "PikkuSaimaa 1.1");
  const swimDated = new Map();
  swimDated.set("2026-12-06", []);
  swimDated.set("2026-12-23", []);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-31", [parseInterval("13.30-18")]);
  swimDated.set("2027-01-01", []);
  const entryDated = new Map();
  entryDated.set("2026-12-06", []);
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
// Hall week; swim ends 15 min before close, entry ends 45 min before close.
// The 11.12 candle swim (18–20) is an event, not an hours change: it is
// deliberately NOT encoded and NOT required (the line may disappear after
// the event). Week/exception line wordings reproduce the 2026-12-08 research
// notes, not byte-exact page text — Lenovo must confirm the raw HTML.
export function seinajokiPoolUrl(id) {
  return id === "fi-seinajoen-uimahalli"
    ? "https://www.seinajoki.fi/kulttuuri-ja-vapaa-aika/liikunta/liikuntapaikat/uimahalli-urheilutalo/"
    : undefined;
}
export function parseSeinajokiPool(html, source, id) {
  if (!seinajokiPoolUrl(id)) throw new Error(`Not a Seinäjoki pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 15 minuuttia ennen sulkemisaikaa.", "Seinäjoki swim exit rule");
  requireText(lines, "Sisäänpääsy päättyy 45 minuuttia ennen sulkemisaikaa.", "Seinäjoki entry cutoff");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*)\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const slots = [parseInterval(match[2])];
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Seinäjoki weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Seinäjoki weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -15));
  const entryWeek = week.map(slots => applyOffset(slots, -45).map(slot => ({ start: slots[0].start, end: slot.end })));
  requireText(lines, "23.12. suljetaan klo 18", "Seinäjoki 23.12");
  requireText(lines, "24.-26.12. suljettu", "Seinäjoki 24-26.12");
  requireText(lines, "31.12. suljetaan klo 18", "Seinäjoki 31.12");
  requireText(lines, "1.1. suljettu", "Seinäjoki 1.1");
  requireText(lines, "5.1. suljetaan klo 18", "Seinäjoki 5.1");
  requireText(lines, "6.1. suljettu", "Seinäjoki 6.1");
  const close18 = day => {
    const index = weekdayOf(day);
    return [{ start: week[index][0].start, end: 18 * 60 }];
  };
  const swimDated = new Map();
  swimDated.set("2026-12-23", applyOffset(close18("2026-12-23"), -15));
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", []);
  swimDated.set("2026-12-31", applyOffset(close18("2026-12-31"), -15));
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-05", applyOffset(close18("2027-01-05"), -15));
  swimDated.set("2027-01-06", []);
  const entryDated = new Map();
  entryDated.set("2026-12-23", close18("2026-12-23").map(({ start }) => ({ start, end: 18 * 60 - 45 })));
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", []);
  entryDated.set("2026-12-31", close18("2026-12-31").map(({ start }) => ({ start, end: 18 * 60 - 45 })));
  entryDated.set("2027-01-01", []);
  entryDated.set("2027-01-05", close18("2027-01-05").map(({ start }) => ({ start, end: 18 * 60 - 45 })));
  entryDated.set("2027-01-06", []);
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

// --- Somero Loiske: somero.fi …/someron-uimahalli-loiske/
// Hall week; pool/service close 30 min before close. Entry is NOT encoded:
// entry 6–8 is wristband-only and the general entry week is non-uniform.
// The 11.12 big-pool-closes-20 line is a partial closure, deliberately NOT
// encoded and NOT required. The 2026-12-08 text crawl renders only the
// contact sidebar — the hours/exceptions below reproduce the 2026-12-08
// research notes, not byte-exact page text; Lenovo must confirm raw HTML.
export function someroPoolUrl(id) {
  return id === "fi-someron-uimahalli-loiske"
    ? "https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/"
    : undefined;
}
export function parseSomeroPool(html, source, id) {
  if (!someroPoolUrl(id)) throw new Error(`Not a Somero pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Allasosasto suljetaan 30 minuuttia ennen sulkemisaikaa.", "Somero swim exit rule");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*)\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const slots = [parseInterval(match[2])];
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Somero weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Somero weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  requireText(lines, "6.12. suljettu", "Somero 6.12");
  requireText(lines, "12.12. suljettu", "Somero 12.12");
  requireText(lines, "23.12. suljetaan klo 16", "Somero 23.12");
  requireText(lines, "24.-26.12. suljettu", "Somero 24-26.12");
  requireText(lines, "31.12. suljetaan klo 16", "Somero 31.12");
  requireText(lines, "1.1. suljettu", "Somero 1.1");
  requireText(lines, "6.1. suljettu", "Somero 6.1");
  // 23.12 (Wed) and 31.12 (Thu): hall closes 16:00, service/pool closes
  // 15:30 — the exception line states the service time, which is the swim end.
  const dated = new Map();
  dated.set("2026-12-06", []);
  dated.set("2026-12-12", []);
  dated.set("2026-12-23", [{ start: week[2][0].start, end: 15 * 60 + 30 }]);
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", []);
  dated.set("2026-12-31", [{ start: week[3][0].start, end: 15 * 60 + 30 }]);
  dated.set("2027-01-01", []);
  dated.set("2027-01-06", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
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
  const weekMatch = /aukiolot,\s*ma:\s*([0-9.:]+[–—−-][0-9.:]+),\s*ti:\s*([0-9.:]+[–—−-][0-9.:]+),\s*ke:\s*([0-9.:]+[–—−-][0-9.:]+),\s*to:\s*([0-9.:]+[–—−-][0-9.:]+),\s*pe:\s*([0-9.:]+[–—−-][0-9.:]+),\s*la:\s*([0-9.:]+[–—−-][0-9.:]+),\s*su:\s*([0-9.:]+[–—−-][0-9.:]+)/iu.exec(joined);
  if (!weekMatch) throw new Error("Wintteri week not found");
  const hall = [1, 2, 3, 4, 5, 6, 7].map(n => [parseInterval(weekMatch[n])]);
  if (!weekIsFull(hall)) throw new Error("Incomplete Wintteri weekday timetable");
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
  requireText(lines, "Uimahalli auki poikkeusajoin syksy 2026: 26.12. 12.00 - 17.30", "Wintteri 26.12");
  requireText(lines, "Uimahalli suljettu: 23.-25.12. Joulunaika", "Wintteri 23-25.12");
  requireText(lines, "31.12. Uudenvuodenaatto, 1.1. Uudenvuodenpäivä", "Wintteri 31.12-1.1");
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
// Hall week; swim ends 30 min before close, swim time 1.5 h. The week
// itself is NOT in the 2026-12-08 text crawl (exceptions, prices, services
// and accessibility are) — the week lines below reproduce the 2026-12-08
// research notes; Lenovo must confirm the raw HTML. The page's "pe 1.1.2026"
// is a typo: Friday matches 1.1.2027, which is what is encoded.
export function savitaipalePoolUrl(id) {
  return id === "fi-savitaipaleen-uimahalli"
    ? "https://savitaipale.fi/uimahalli"
    : undefined;
}
export function parseSavitaipalePool(html, source, id) {
  if (!savitaipalePoolUrl(id)) throw new Error(`Not a Savitaipale pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.", "Savitaipale swim exit rule");
  const joined = lines.join(" ");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)$/iu.exec(line);
    if (!match) continue;
    const index = finWeekdaysShort.indexOf(match[1].toLowerCase());
    if (week[index] !== null) throw new Error("Duplicate Savitaipale weekday");
    week[index] = [parseInterval(match[2])];
  }
  // Sunday is closed: the week line "Su suljettu" carries no interval.
  if (week[6] === null) week[6] = [];
  if (!weekIsFull(week)) throw new Error("Incomplete Savitaipale weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  requireText(lines, "to-pe 24.-25.12.2026 suljettu, joulu", "Savitaipale 24-25.12");
  requireText(lines, "la 26.12.2026 tapaninpäivä, avoinna klo 12-16", "Savitaipale 26.12");
  requireText(lines, "pe 1.1.2026 suljettu, uudenvuodenpäivä", "Savitaipale 1.1");
  requireText(lines, "ke 6.1.2027 suljettu, loppiainen", "Savitaipale 6.1");
  requireText(lines, "pe 26.3.2027 suljettu, pitkäperjantai", "Savitaipale 26.3");
  requireText(lines, "ma 29.3.2027 suljettu, 2.pääsiäispäivä", "Savitaipale 29.3");
  requireText(lines, "la 1.5.2027 suljettu, vappu", "Savitaipale 1.5");
  requireText(lines, "to 6.5.2027 suljettu, helatorstai", "Savitaipale 6.5");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map();
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", applyOffset([parseInterval("12-16")], -30));
  dated.set("2027-01-01", []);
  dated.set("2027-01-06", []);
  dated.set("2027-03-26", []);
  dated.set("2027-03-29", []);
  dated.set("2027-05-01", []);
  dated.set("2027-05-06", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// Shared table shape for the two Äänekoski halls: rows are
// [weekday (long form), hall hours, kassa hours]; a cell is one interval,
// two intervals joined by "ja", or SULJETTU. Rows with an empty first cell
// (footnotes) are skipped.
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

// --- Äänekoski VesiVelho: aanekoski.fi …/uimahalli-vesivelho-aanekoski
// Hall + kassa table; swim ends 30 min before close. The contact line says
// Tue kassa 7–20:30, but the table + the morning-swim note say Tue morning
// has no kassa — the table wins and the contact line is never read.
// 26.12 is not in the exceptions line (normal Saturday by that reading);
// the adapter still emits it as unconfirmed per the fail-closed contract.
export function vesiVelhoPoolUrl(id) {
  return id === "fi-aanekosken-uimahalli-vesivelho"
    ? "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-vesivelho-aanekoski"
    : undefined;
}
export function parseVesiVelhoPool(html, source, id) {
  if (!vesiVelhoPoolUrl(id)) throw new Error(`Not a VesiVelho pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kassapalvelut suljetaan 30 min ennen sulkemisaikaa.", "VesiVelho kassa cutoff");
  requireText(lines, "Kertalippujen myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen sulkemisaikaa, mutta kassalta voi ostaa muita tuotteita kassan aukioloajan.", "VesiVelho single-ticket cutoff");
  requireText(lines, "Tiistain ja perjantain aamu-uinnilla lippukassa on suljettu.", "VesiVelho morning-swim kassa rule");
  requireText(lines, "Allastilasta poistuttava 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.", "VesiVelho swim exit rule");
  requireText(lines, "Poikkeusaukioloaikoja: su 6.12. itsenäisyyspäivänä suljettu, joulun aikaan ke-pe 23.-25.12. suljettu, uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.", "VesiVelho exceptions");
  const { week, entryWeek } = parseAanekoskiTable(html, "VesiVelho hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  checkWeekday("su", "2026-12-06");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("to", "2026-12-31");
  checkWeekday("pe", "2027-01-01");
  const dated = new Map();
  dated.set("2026-12-06", []);
  dated.set("2026-12-23", []);
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-31", []);
  dated.set("2027-01-01", []);
  dated.set("2027-01-06", []);
  const exceptions = [
    ...exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Kassapalvelut", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Äänekoski Suolahti: aanekoski.fi …/uimahalli-suolahti
// Hall + kassa table; swim ends 30 min before close. Christmas exceptions
// are NOT separately confirmed for Suolahti (the VesiVelho exceptions may
// cover both halls, but that is unconfirmed), so every holiday day is
// emitted as unconfirmed. If Lenovo confirms the shared exceptions apply,
// copy the dated records from parseVesiVelhoPool.
export function suolahtiPoolUrl(id) {
  return id === "fi-suolahden-uimahalli"
    ? "https://www.aanekoski.fi/kulttuuri-ja-liikunta/sisaliikunta/uimahalli-suolahti"
    : undefined;
}
export function parseSuolahtiPool(html, source, id) {
  if (!suolahtiPoolUrl(id)) throw new Error(`Not a Suolahti pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Lippukassa ja ulko-ovi suljetaan 30 min ennen hallin sulkemisaikaa", "Suolahti kassa cutoff");
  requireText(lines, "Kertalipun myynti samalle päivälle uimahalliin tai kuntosalille loppuu 60 min ennen uimahallin sulkemisaikaa", "Suolahti single-ticket cutoff");
  requireText(lines, "Uintiaika loppuu 30 min ennen sulkemisaikaa. Uinti- ja pukeutumisaika on yhteensä 1,5 h.", "Suolahti swim exit rule");
  const { week, entryWeek } = parseAanekoskiTable(html, "Suolahti hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const exceptions = [
    ...exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Kassapalvelut", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Kitee VesPeli: miunhyvinvointi.fi …/urheilutalo-uimahalli-vespeli/
// Secondary feed only — no Christmas hours on kitee.fi itself. Edition
// window ends 2027-01-01. Friday public session closed for the rest of 2026
// (staff shortage), so Friday is closed for the whole window. WARNING: the
// 2026-12-08 text crawl of this URL renders only the Kesälahden
// asiointipiste block, NOT the VesPeli block — the week/exceptions below
// reproduce an earlier rendering of the VesPeli block and MUST be
// re-confirmed on Lenovo. The parser requires the VesPeli week lines, so a
// page without them throws instead of publishing service-point hours.
export function kiteePoolUrl(id) {
  return id === "fi-kiteen-uimahalli-vespeli"
    ? "https://miunhyvinvointi.fi/palvelu/urheilutalo-uimahalli-vespeli/"
    : undefined;
}
export function parseKiteePool(html, source, id) {
  if (!kiteePoolUrl(id)) throw new Error(`Not a Kitee pool: ${id}`);
  assertEdition(source, "2027-01-01");
  const lines = mainLines(html);
  requireText(lines, "Lipunmyynti päättyy klo 19.00 arkisin.", "Kitee ticket cutoff");
  requireText(lines, "Allas suljetaan 30 minuuttia ennen sulkemisaikaa.", "Kitee swim exit rule");
  requireText(lines, "Perjantain yleisövuoro on suljettu loppuvuoden 2026 henkilöstövajeen vuoksi.", "Kitee Friday closure");
  const joined = lines.join(" ");
  const week = Array(7).fill(null);
  const weekMatch = /ma[–—−-]to\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)/iu.exec(joined);
  if (!weekMatch) throw new Error("Kitee week not found");
  const main = [parseInterval(weekMatch[1])];
  for (const index of [0, 1, 2, 3]) week[index] = main;
  const morningMatch = /aamu-uinti\s+ti\s+ja\s+to\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)/iu.exec(joined);
  if (!morningMatch) throw new Error("Kitee morning swim not found");
  const morning = [parseInterval(morningMatch[1])];
  week[1] = [...morning, ...main];
  week[3] = [...morning, ...main];
  const satMatch = /la\s+(\d{1,2}(?:[.:]\d{2})?\s*[–—−-]\s*\d{1,2}(?:[.:]\d{2})?)/iu.exec(joined);
  if (!satMatch) throw new Error("Kitee Saturday not found");
  week[5] = [parseInterval(satMatch[1])];
  week[4] = [];
  week[6] = [];
  if (!weekIsFull(week)) throw new Error("Incomplete Kitee weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  requireText(lines, "24.12. suljettu", "Kitee 24.12");
  requireText(lines, "25.12. suljettu", "Kitee 25.12");
  requireText(lines, "26.12. suljettu", "Kitee 26.12");
  requireText(lines, "1.1.2027 suljettu", "Kitee 1.1");
  const dated = new Map();
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", []);
  dated.set("2027-01-01", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, "2027-01-01", "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, "2027-01-01", source)];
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
  requireText(lines, "Uintiaika on 1½ h. Lipunmyynti päättyy tuntia ennen uimahallin sulkeutumista. Suljemme allasoston 30 min ja saunatilat 15 min ennen aukioloajan päättymistä.", "Ilomantsi cutoffs");
  requireText(lines, "Suljettu itsenäisyyspäivänä, uudenvuodenpäivänä, loppiaisena, vappuna ja helatorstaina.", "Ilomantsi holiday closures");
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
  const xmasMatch = /jouluviikolla avoinna:\s*21\.12\.\s*ma\s+klo\s+(\S+)\s+22\.12\.\s*ti\s+klo\s+(\S+)\s+23\.12\.\s*ke\s+klo\s+(\S+)\s+\(lipun myynti sulkeutuu klo\s+(\S+)\)\s+24\.-25\.12\.\s+suljettu\s+26\.12\.\s*la\s+klo\s+(\S+)/iu.exec(joined);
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

// --- Ikaalinen: hours page + Christmas programme page.
// Week (hall): Mon–Sat 8–21, Sun 8–19; pool −30, sauna −15, entry −60.
// The programme times (24.12 8:00–20:00, 25/26.12 8:00–21:00) are read as
// HALL hours — the programme does not say whether they are hall or pool
// times. Flagged in README. 23.12/31.12/1.1/6.1 exact hours unknown.
export function ikaalinenPoolUrl(id) {
  return id === "fi-ikaalisten-kylpyla"
    ? "https://ikaalinenspa.fi/vesitropiikki/vesitropiikki/aukioloajat-ja-hinnasto"
    : undefined;
}
export const ikaalinenChristmasUrl = "https://ikaalinenspa.fi/tapahtumat-keikat/sesongit/joulu-kylpylassa";
export function parseIkaalinenPool(hoursHtml, christmasHtml, source, id) {
  if (!ikaalinenPoolUrl(id)) throw new Error(`Not an Ikaalinen pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(hoursHtml);
  requireText(lines, "Allas suljetaan 30 minuuttia ennen sulkemisaikaa.", "Ikaalinen swim exit rule");
  requireText(lines, "Lipunmyynti päättyy tuntia ennen sulkemisaikaa.", "Ikaalinen entry cutoff");
  const joined = lines.join(" ");
  const weekMatch = /maanantai[–—−-]lauantai\s+klo\s+(\S+)\s+sunnuntai\s+klo\s+(\S+)/iu.exec(joined);
  if (!weekMatch) throw new Error("Ikaalinen week not found");
  const monSat = [parseInterval(weekMatch[1])];
  const sun = [parseInterval(weekMatch[2])];
  const week = [monSat, monSat, monSat, monSat, monSat, monSat, sun];
  if (!weekIsFull(week)) throw new Error("Incomplete Ikaalinen weekday timetable");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = week.map(slots => applyOffset(slots, -60).map(slot => ({ start: slots[0].start, end: slot.end })));
  const xmasLines = mainLines(christmasHtml);
  requireText(xmasLines, "JOULU KYLPYLÄSSÄ - Jouluohjelma", "Ikaalinen Christmas programme");
  const xmasDay = (heading, day) => {
    const rows = tableAfterHeading(christmasHtml, heading, `Ikaalinen ${day}`);
    const row = rows.find(cells => normalized(cells[0] ?? "").toLowerCase() === "vesitropiikki");
    if (!row) throw new Error(`Ikaalinen Vesitropiikki row not found for ${day}`);
    return parseInterval(row[1]);
  };
  const dec24 = xmasDay("Jouluaatto 24.12.", "2026-12-24");
  const dec25 = xmasDay("Joulupäivä 25.12.", "2026-12-25");
  const dec26 = xmasDay("tapaninpäivä 26.12.", "2026-12-26");
  const swimDated = new Map();
  swimDated.set("2026-12-24", applyOffset([dec24], -30));
  swimDated.set("2026-12-25", applyOffset([dec25], -30));
  swimDated.set("2026-12-26", applyOffset([dec26], -30));
  const entryDated = new Map();
  entryDated.set("2026-12-24", [{ start: dec24.start, end: dec24.end - 60 }]);
  entryDated.set("2026-12-25", [{ start: dec25.start, end: dec25.end - 60 }]);
  entryDated.set("2026-12-26", [{ start: dec26.start, end: dec26.end - 60 }]);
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
// "YLEISET VUOROT 2026" — Lenovo must confirm they run into Jan 2027.
export function luumakiPoolUrl(id) {
  return id === "fi-luumaen-palvelukeskuksen-allasosasto"
    ? "https://luumaki.fi/fi/palvelut/palvelukeskus/allasosasto"
    : undefined;
}
export function parseLuumakiPool(html, source, id) {
  if (!luumakiPoolUrl(id)) throw new Error(`Not a Luumäki pool: ${id}`);
  assertEdition(source);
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
  const exceptions = exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", week, editionStart, editionUntil, source)];
  return { hours, exceptions };
}
