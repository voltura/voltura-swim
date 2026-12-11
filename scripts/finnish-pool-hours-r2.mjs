// Round-2 Finnish gap-fill pool adapters (2026-12-08/09).
// Status 2026-12-09: 6 venues in this file are WIRED via scripts/finnish-pool-hours-registry.mjs
// (PikkuSaimaa, Seinäjoki, Somero, Wintteri, Savitaipale, Ilomantsi); the rest in this file are NOT wired —
// see the registry for the wired list. Live raw-HTML validation on Lenovo
// is still outstanding. Strict, fail-closed: an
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
  asDate, weekdayOf, assertEdition, parseClock, parseInterval,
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
// closure lines — no Christmas exceptions are published, so all dated
// holidays stay unconfirmed; the parser throws if any Christmas line
// appears there.
export function someroPoolUrl(id) {
  return id === "fi-someron-uimahalli-loiske"
    ? "https://somero.fi/vapaa-aika-ja-matkailu/someron-uimahalli-loiske/aukioloajat/"
    : undefined;
}
export function parseSomeroPool(html, source, id) {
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
  const exceptions = [
    ...exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(new Map(), finHolidayDays, editionStart, editionUntil, "entry"),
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
export function savitaipalePoolUrl(id) {
  return id === "fi-savitaipaleen-uimahalli"
    ? "https://savitaipale.fi/uimahalli"
    : undefined;
}
export function parseSavitaipalePool(html, source, id) {
  if (!savitaipalePoolUrl(id)) throw new Error(`Not a Savitaipale pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 30 min ennen uimahallin sulkemisaikaa.", "Savitaipale swim exit rule");
  const head = lines.findIndex(line => line.toLowerCase().startsWith("savitaipaleen uimahallin aukioloajat"));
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
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map();
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", applyOffset([parseInterval("12-16")], -30));
  if (newYear[0].includes("2027")) dated.set("2027-01-01", []);
  dated.set("2027-01-06", []);
  dated.set("2027-03-26", []);
  dated.set("2027-03-29", []);
  dated.set("2027-05-01", []);
  dated.set("2027-05-06", []);
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// --- Kitee VesPeli: kitee.fi/vespeli
// UNVALIDATED. The raw HTML fetched 2026-12-09 contains NO pool hours:
// "Aukioloajat" is a Liferay tab link and the hours load via JS/portlets,
// so this adapter needs the Playwright browser source in
// finnish-kitee-browser-source.mjs (same pattern as karlskrona-browser-source).
// The miunhyvinvointi.fi mirror contains only PTV service-point data.
// Edition window ends 2027-01-01. Friday public session closed for the rest
// of 2026 (staff shortage), so Friday is closed for the whole window.
// The week/exceptions below reproduce an earlier rendering of the VesPeli
// block and MUST be re-confirmed on Lenovo before wiring. The parser
// requires the VesPeli week lines, so a page without them throws instead
// of publishing service-point hours.
export function kiteePoolUrl(id) {
  return id === "fi-kiteen-uimahalli-vespeli"
    ? "https://www.kitee.fi/vespeli"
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
