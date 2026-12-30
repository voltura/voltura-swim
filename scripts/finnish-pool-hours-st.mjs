// Finnish batch-2 pool-hour adapters: Tuusula, Salo, Siuntio,
// Suonenjoki, Sysmä, Tornio (batch S–T, 2026-12-08/09).
// Status 2026-12-09: the 6 venues in this file are WIRED into
// scripts/prepare-nordic-catalogue.mjs via scripts/finnish-pool-hours-registry.mjs
// (batch-2 registry). Strict, fail-closed: an exact exit rule, exactly 7
// weekdays covered, dated exceptions only from an allow-list, a dated edition
// window. Selectors were corrected 2026-12-09 against live raw HTML fetched
// on the build VM where the validation report says PASS (see
// ../raw-html-validation-2026-12-09/finland.md); live validation on Lenovo
// is still outstanding. A changed page must throw, never publish wrong hours.
// See README.md for per-venue status.
//
// Edition window: 2026-12-08 → 2027-01-31. Re-review before 2027-01-31.
// Pool facts, contacts, amenities and spa are NOT returned here (except where
// noted). Those go via the reviewed seed.
import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";
import {
  editionStart, editionUntil, finHolidayDays, finWeekdaysLong, dateIn,
  asDate, weekdayOf, assertEdition, parseClock, parseInterval,
  parseDayGroup, hoursEntry, mainLines, findTable, requireText, checkWeekday,
  exceptionListForKind, applyOffset,
} from "./finnish-pool-hours-shared.mjs";

const weekIsFull = week => week.every(slots => slots !== null);

// --- Tuusula: tuusula.fi …/uimahallin-yhteystiedot-ja-aukioloajat/
// Full weekday names + "kello"; swim ends 20 min before close, ticket sales
// 1 h before. Christmas exceptions dated; public holidays follow Sunday hours.
export function tuusulaPoolUrl(id) {
  return id === "fi-tuusulan-uimahalli"
    ? "https://tuusula.fi/etusivu/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/uimahallin-yhteystiedot-ja-aukioloajat/"
    : undefined;
}
export function parseTuusulaPool(html, source, id) {
  if (!tuusulaPoolUrl(id)) throw new Error(`Not a Tuusula pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 20 minuuttia ennen sulkemisaikaa.", "Tuusula swim exit rule");
  requireText(lines, "Lipunmyynti loppuu tunti ennen sulkemisaikaa.", "Tuusula ticket cutoff");
  requireText(lines, "Arkipyhinä noudatamme sunnuntain aukioloaikoja.", "Tuusula public-holiday rule");
  const weekPattern = new RegExp(`^(${finWeekdaysLong.join("|")})\\s+kello\\s+(.+)$`, "u");
  const week = Array(7).fill(null);
  for (const line of lines) {
    const match = weekPattern.exec(line);
    if (!match) continue;
    const index = finWeekdaysLong.indexOf(match[1]);
    if (week[index] !== null) throw new Error("Duplicate Tuusula weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Tuusula weekday timetable");
  const head = lines.findIndex(line => line === "Joulun ajan aukioloajat:");
  if (head < 0) throw new Error("Tuusula Christmas exceptions not found");
  const tail = lines.findIndex((line, index) => index > head && line.startsWith("Arkipyhinä "));
  if (tail < 0) throw new Error("Tuusula Christmas exceptions block changed");
  const exceptionLines = lines.slice(head + 1, tail);
  const dated = new Map();
  const exceptionPattern = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.(\d{1,2})\.?\s+(?:klo\s+)?(.+)$/u;
  for (const line of exceptionLines) {
    const match = exceptionPattern.exec(line.toLowerCase());
    if (!match) throw new Error(`Tuusula Christmas timetable changed: ${line}`);
    const [, short, d, m, value] = match;
    const year = +m === 12 ? 2026 : 2027;
    const iso = asDate(d, m, year);
    checkWeekday(short, iso);
    if (dated.has(iso)) throw new Error(`Duplicate Tuusula exception: ${iso}`);
    dated.set(iso, value === "suljettu" ? [] : [parseInterval(value)]);
  }
  if (dated.size !== 7) throw new Error("Incomplete Tuusula Christmas exceptions");
  const swimDated = new Map([...dated].map(([day, slots]) => [day, applyOffset(slots, -20)]));
  const entryDated = new Map([...dated].map(([day, slots]) => [day, applyOffset(slots, -60)]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -20)), editionStart, editionUntil, source),
      hoursEntry("Lipunmyynti", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Salo: salo.fi …/uimahalli/
// Weekday groups ("Ma, ti, to ja pe 6.00-21.00"); swim ends 30 min before
// close, kassa 1 h before. Legionella: the city notice of 2.12.2026 says
// legionella was found in the SHOWER water; the pool stays OPEN for
// healthy users, no closure, no illness. The parser therefore throws only
// if "legionella" appears NEAR a closure word ("suljettu"/"suljetaan"/
// "kiinni") — the notice title alone must not block publication.
export function saloPoolUrl(id) {
  return id === "fi-salon-uimahalli"
    ? "https://salo.fi/vapaa-aika-ja-matkailu/liikunta/sisaliikuntapaikat/uimahalli/"
    : undefined;
}
export function parseSaloPool(html, source, id) {
  if (!saloPoolUrl(id)) throw new Error(`Not a Salo pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  // Whole-page guard (not just <main>): a legionella notice can sit in a
  // site-wide alert banner outside the main content. Throw only on a
  // legionella CLOSURE, not on the 2.12.2026 shower-water notice itself.
  if (/(legionella.{0,200}(suljettu|suljetaan|kiinni)|(suljettu|suljetaan|kiinni).{0,200}legionella)/iu.test(html)) {
    throw new Error("Salo legionella closure requires review");
  }
  requireText(lines, "Kassa suljetaan aina tuntia ennen sulkemisaikaa.", "Salo ticket cutoff");
  requireText(lines, "Harjoitteluaika päättyy puoli tuntia ennen hallin sulkemista.", "Salo swim exit rule");
  const weekPattern = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*(?:\s+ja\s+(?:ma|ti|ke|to|pe|la|su))?)\s+(.+)$/u;
  const week = Array(7).fill(null);
  // Scope the week scan to the block under "Aukioloajat": water-gym lines
  // ("Ma klo 07.00-07.30") later on the page would otherwise cause
  // duplicate-weekday throws.
  const weekHead = lines.findIndex(line => line === "Aukioloajat");
  const weekTail = lines.findIndex((line, index) => index > weekHead && line === "Uimahallin esteettömyystiedot");
  if (weekHead < 0 || weekTail < 0) throw new Error("Salo hours block changed");
  for (const line of lines.slice(weekHead + 1, weekTail)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) continue;
    const slots = [parseInterval(match[2])];
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Salo weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Salo weekday timetable");
  const head = lines.findIndex(line => line === "Poikkeavat aukioloajat");
  if (head < 0) throw new Error("Salo exceptions not found");
  const tail = lines.findIndex((line, index) => index > head && line.startsWith("Kassa suljetaan aina "));
  if (tail < 0) throw new Error("Salo exceptions block changed");
  const exceptionLines = lines.slice(head + 1, tail);
  if (exceptionLines.length !== 7) throw new Error("Salo exceptions block changed");
  const dated = new Map();
  const closedPattern = /^(\d{1,2})\.(\d{1,2})\.?\s*(?:(\d{4})\s+)?suljettu(?:[,\s].*)?$/u;
  const rangeClosedPattern = /^(\d{1,2})\.-(\d{1,2})\.(\d{1,2})\.?\s+suljettu(?:[,\s].*)?$/u;
  const openPattern = /^(\d{1,2})\.(\d{1,2})\.?\s+(?:avoinna\s+)?klo\s+(.+)$/u;
  const earlyPattern = /^(\d{1,2})\.(\d{1,2})\.?\s+Uimahalli suljetaan klo (\d{1,2}), kassa klo (\d{1,2})\. Joulusauna klo \d{1,2}-\d{1,2} \(liput ennakkoon uimahallin kassalta 1\.12 alkaen\)\.$/u;
  const addDay = (iso, slots) => {
    if (iso < editionStart || iso > editionUntil) return;
    if (dated.has(iso)) throw new Error(`Duplicate Salo exception: ${iso}`);
    dated.set(iso, slots);
  };
  for (const line of exceptionLines) {
    let match = earlyPattern.exec(line);
    if (match) {
      const [, d, m, hallClose, kassaClose] = match;
      const iso = asDate(d, m, 2026);
      const open = week[weekdayOf(iso)][0].start;
      addDay(iso, { swim: [{ start: open, end: +hallClose * 60 - 30 }], entry: [{ start: open, end: +kassaClose * 60 }] });
      continue;
    }
    match = rangeClosedPattern.exec(line);
    if (match) {
      const [, d1, d2, m] = match;
      for (let day = +d1; day <= +d2; day += 1) addDay(asDate(day, m, 2026), { swim: [], entry: [] });
      continue;
    }
    match = closedPattern.exec(line);
    if (match) {
      const [, d, m, y] = match;
      addDay(asDate(d, m, y ?? 2026), { swim: [], entry: [] });
      continue;
    }
    match = openPattern.exec(line);
    if (match) {
      const [, d, m, value] = match;
      const slots = [parseInterval(value)];
      addDay(asDate(d, m, 2026), { swim: applyOffset(slots, -30), entry: applyOffset(slots, -60) });
      continue;
    }
    throw new Error(`Salo exceptions block changed: ${line}`);
  }
  // r323 conflict: pool page 23.12 12-18 vs official decision 27.1.2026
  // 23.12 6-14. Do not pick a winner: 23.12 stays unconfirmed, recheck 20-22.12.
  dated.delete("2026-12-23");
  const swimDated = new Map([...dated].map(([day, value]) => [day, value.swim]));
  const entryDated = new Map([...dated].map(([day, value]) => [day, value.entry]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Siuntio: siuntio.fi …/uimahalli/
// Uniform week "Ma–su 7.00–21.00"; swim ends 30 min before close, kassa 1 h
// before. Christmas exceptions are dated sub-headings with a weekday + hours
// line. The page repeats the service-hours block twice — both copies must
// agree, else throw. 23.12 and 6.1 are NOT in the exception list: unconfirmed.
export function siuntioPoolUrl(id) {
  return id === "fi-siuntion-uimahalli"
    ? "https://www.siuntio.fi/vapaa-aika-ja-liikunta/liikunta-ja-ulkoilu/uimahalli/"
    : undefined;
}
export function parseSiuntioPool(html, source, id) {
  if (!siuntioPoolUrl(id)) throw new Error(`Not a Siuntio pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kassa suljetaan tuntia ennen uimahallin sulkeutumista.", "Siuntio ticket cutoff");
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkemista.", "Siuntio swim exit rule");
  const weekPattern = /^ma–su\s+(.+)$/u;
  const found = new Set();
  for (const line of lines) {
    const match = weekPattern.exec(line.toLowerCase());
    if (match) found.add(match[1]);
  }
  if (found.size !== 1) throw new Error("Siuntio weekday timetable changed");
  const slots = [parseInterval([...found][0])];
  const week = Array(7).fill(slots);
  const headPattern = /^(jouluaatto|joulupäivä|tapaninpäivä|uudenvuoden aatto|uudenvuodenpäivä)\s+(\d{1,2})\.(\d{1,2})\.(\d{4})$/u;
  const valuePattern = /^(ma|ti|ke|to|pe|la|su)\s+(.+)$/u;
  const pairs = new Map();
  for (let index = 0; index < lines.length; index += 1) {
    const head = headPattern.exec(lines[index].toLowerCase());
    if (!head) continue;
    const [, , d, m, y] = head;
    const iso = asDate(d, m, y);
    const valueLine = lines[index + 1];
    if (valueLine === undefined) throw new Error(`Siuntio exception without hours: ${iso}`);
    if (valueLine.toLowerCase() === "suljettu") {
      if (pairs.has(iso) && pairs.get(iso) !== "closed") throw new Error(`Conflicting Siuntio exception: ${iso}`);
      pairs.set(iso, "closed");
      continue;
    }
    const value = valuePattern.exec(valueLine.toLowerCase());
    if (!value) throw new Error(`Siuntio exception changed: ${valueLine}`);
    checkWeekday(value[1], iso);
    const parsed = [parseInterval(value[2])];
    if (pairs.has(iso) && JSON.stringify(pairs.get(iso)) !== JSON.stringify(parsed)) {
      throw new Error(`Conflicting Siuntio exception: ${iso}`);
    }
    pairs.set(iso, parsed);
  }
  const expected = new Map([
    ["2026-12-24", [parseInterval("10.00–16.00")]],
    ["2026-12-25", [parseInterval("8.00–20.00")]],
    ["2026-12-26", [parseInterval("7.00–21.00")]],
    ["2026-12-31", [parseInterval("7.00–21.00")]],
    ["2027-01-01", "closed"],
  ]);
  if (pairs.size !== expected.size) throw new Error("Incomplete Siuntio Christmas exceptions");
  for (const [iso, value] of expected) {
    if (JSON.stringify(pairs.get(iso)) !== JSON.stringify(value)) throw new Error(`Siuntio exception changed: ${iso}`);
  }
  const swimDated = new Map([...pairs].map(([day, value]) => [day, value === "closed" ? [] : applyOffset(value, -30)]));
  const entryDated = new Map([...pairs].map(([day, value]) => [day, value === "closed" ? [] : applyOffset(value, -60)]));
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(s => applyOffset(s, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(s => applyOffset(s, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Suonenjoki: suonenjoki.fi …/lintharjun-liikuntakeskus/uimahalli/
// Week + Tue/Thu morning swim 6–8; wristband sales end 19.15 weekdays /
// 18.15 weekends; pool closes 30 min before hall close. Christmas exceptions
// live in the "Ajankohtaista" news list — that list changes often, so the
// parser allow-lists every captured line and throws on any new one. Entry
// cutoff is NOT printed for exception days: those entry exceptions are
// unconfirmed, never derived. Morning-swim entry cutoff is not printed either:
// the regular entry week covers the main opening only.
export function suonenjokiPoolUrl(id) {
  return id === "fi-suonenjoen-uimahalli"
    ? "https://suonenjoki.fi/vapaa-aika/liikunta/lintharjun-liikuntakeskus/uimahalli/"
    : undefined;
}
const suonenjokiNews = [
  { pattern: /^kynttiläuinti 2\.0 22\.12\. uimahalli ja kahvio auki klo 11-23 \(klo 20-23 k16\)$/u, day: "2026-12-22", slots: [parseInterval("11-23")] },
  { pattern: /^ilmaisuintipäivä 23\.12\. uimahalli ja kahvio auki klo 12-19$/u, day: "2026-12-23", slots: [parseInterval("12-19")] },
  { pattern: /^joulu 24\.-27\.12\.2026 uimahalli ja kahvio on suljettu$/u, days: ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27"], slots: [] },
  { pattern: /^29\.12\.2026 tiistaina ei ole aamu-uintia\. muuten normaalit aukioloajat$/u, day: "2026-12-29", noMorning: true },
  { pattern: /^uudenvuoden aatto 31\.12\.2026 uimahalli auki klo 6-16, kahvio auki klo 9-16$/u, day: "2026-12-31", slots: [parseInterval("6-16")] },
  { pattern: /^uudenvuodenpäivä 1\.1\.2027 uimahalli ja kahvio auki klo 12-19$/u, day: "2027-01-01", slots: [parseInterval("12-19")] },
  { pattern: /^5\.1\.2027 tiistaina ei ole aamu-uintia\. muuten normaalit aukioloajat\.$/u, day: "2027-01-05", noMorning: true },
  { pattern: /^loppiainen 6\.1\.2027 uimahalli ja kahvio auki klo 12-19$/u, day: "2027-01-06", slots: [parseInterval("12-19")] },
  { pattern: /^kansalaisopiston ryhmäliikuntatunnit joulutauolla 30\.11\.2026 – 6\.1\.2027$/u, none: true },
  { pattern: /^liikuntapalveluiden ryhmäliikuntatunnit joulutauolla 21\.12\.2026 – 10\.1\.2027$/u, none: true },
];
export function parseSuonenjokiPool(html, source, id) {
  if (!suonenjokiPoolUrl(id)) throw new Error(`Not a Suonenjoki pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uimahalliin rannekkeenmyynti sulkeutuu arkisin klo 19.15 ja viikonloppuisin klo 18.15.", "Suonenjoki ticket cutoff");
  requireText(lines, "Allastila sulkeutuu 30 minuuttia ennen sulkeutumisaikaa.", "Suonenjoki swim exit rule");
  const weekPattern = /^(ma|ti|ke|to|pe|la|su)-(ma|ti|ke|to|pe|la|su)\s+klo\s+(.+)$/u;
  const week = Array(7).fill(null);
  // Week lines only under "Uimahalli avoinna": the "Liikuntakeskus avoinna"
  // block below has the same shape with different hours.
  const hallHead = lines.findIndex(line => line.toLowerCase() === "uimahalli avoinna");
  if (hallHead < 0) throw new Error("Suonenjoki hall hours not found");
  const hallTail = lines.findIndex((line, index) => index > hallHead && line.toLowerCase().startsWith("liikuntakeskus avoinna"));
  if (hallTail < 0) throw new Error("Suonenjoki hall hours block changed");
  for (const line of lines.slice(hallHead, hallTail)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) continue;
    const slots = [parseInterval(match[3])];
    for (const index of parseDayGroup(`${match[1]}-${match[2]}`)) {
      if (week[index] !== null) throw new Error("Duplicate Suonenjoki weekday");
      week[index] = slots;
    }
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Suonenjoki weekday timetable");
  const morningPattern = /^aamu-uinnit tiistaisin ja torstaisin klo (\d{1,2}(?:[.:]\d{2})?)\s*[-–]\s*(\d{1,2}(?:[.:]\d{2})?)(.*)$/u;
  const morning = lines.map(line => morningPattern.exec(line.toLowerCase())).find(Boolean);
  if (!morning || !/^\.?( tiistai aamuina ei ole saunoja lämpimänä\.)?$/u.test(morning[3])) {
    throw new Error("Suonenjoki morning swim not found");
  }
  const morningSlots = [{ start: parseClock(morning[1]), end: parseClock(morning[2]) }];
  const swimWeek = week.map((slots, index) => {
    const base = applyOffset(slots, -30);
    return index === 1 || index === 3 ? [...applyOffset(morningSlots, -30), ...base] : base;
  });
  const entryWeek = week.map((slots, index) => {
    const end = index < 5 ? 19 * 60 + 15 : 18 * 60 + 15;
    return [{ start: slots[0].start, end }];
  });
  const head = lines.findIndex(line => line.toLowerCase() === "ajankohtaista");
  if (head < 0) throw new Error("Suonenjoki news section not found");
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase().startsWith("poikkeavat allasvaraukset:"));
  if (tail < 0) throw new Error("Suonenjoki news section changed");
  const swimDated = new Map();
  const entryDated = new Map();
  for (const line of lines.slice(head + 1, tail)) {
    // New section heading inside the news list — not a news item.
    if (line.toLowerCase() === "tulevat poikkeusaukioloajat") continue;
    const found = suonenjokiNews.find(item => item.pattern.test(line.toLowerCase()));
    if (!found) throw new Error(`Suonenjoki news changed: ${line}`);
    if (found.none) continue;
    const days = found.days ?? [found.day];
    for (const day of days) {
      if (found.noMorning) {
        swimDated.set(day, applyOffset(week[weekdayOf(day)], -30));
        continue;
      }
      swimDated.set(day, applyOffset(found.slots, -30));
      entryDated.set(day, found.slots.length ? "unconfirmed" : []);
    }
  }
  if (swimDated.size !== 11) throw new Error("Incomplete Suonenjoki Christmas exceptions");
  // Optional teaching-pool reservation list: if present, every line must be
  // one of the captured dates; if absent, fine.
  const resHead = lines.findIndex(line => line.toLowerCase().startsWith("poikkeavat allasvaraukset:"));
  const resLines = lines.slice(resHead + 1).filter(line => /^(ma|ti|ke|to|pe|la|su)\s+\d{1,2}\.\d{1,2}\./u.test(line.toLowerCase()));
  const resAllowed = new Set(["ke 2.12.", "ma 7.12.", "ke 9.12.", "ma 14.12.", "ke 16.12."]);
  for (const line of resLines) {
    const match = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.(\d{1,2})\./u.exec(line.toLowerCase());
    if (!match || !resAllowed.has(`${match[1]} ${match[2]}.${match[3]}.`)) throw new Error(`Suonenjoki pool reservation changed: ${line}`);
    checkWeekday(match[1], asDate(match[2], match[3], 2026));
  }
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
      hoursEntry("Rannekkeenmyynti", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Sysmä: sysma.fi/uimahalli/
// Morning/evening table (door hours); swim ends 30 min before doors close,
// ticket sales + cafe 1 h before. Mon + Sun + public holidays closed. Friday
// has a diving hour 17–18.30 for under-15s between the two evening slots —
// that gap is NOT public swim. Christmas 2026 exceptions come from the
// 9.12.2026 news linked from the hall page (anchor required, see below).
export function sysmaPoolUrl(id) {
  return id === "fi-sysman-uimahalli" ? "https://sysma.fi/uimahalli/" : undefined;
}
export function parseSysmaPool(html, source, id) {
  if (!sysmaPoolUrl(id)) throw new Error(`Not a Sysmä pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Maanantaisin halli on suljettu, silloin ei ole yleisöuintia. Sunnuntaisin ja arkipyhinä halli on suljettu.", "Sysmä closure rule");
  // Christmas 2026 news (9.12.2026) linked from the hall page; if the link
  // disappears the dated exceptions below must be re-reviewed, so fail closed.
  requireText(lines, "Joulunajan aukioloajat", "Sysmä Christmas news link");
  requireText(lines, "Uintiaika päättyy eli allas sulkeutuu puoli tuntia ennen ovien sulkeutumista eli 19.30 (lauantaisin 14.30).", "Sysmä swim exit rule");
  requireText(lines, "Uimahallin lipunmyynti päättyy ja kahvio suljetaan tuntia ennen uimahallin sulkeutumista eli 19 (lauantaisin klo 14), silloin sulkeutuu myös ulko-ovi.", "Sysmä ticket cutoff");
  const rows = findTable(html, cell => cell.toLowerCase() === "viikonpäivä", "Sysmä hours");
  if (rows.length !== 6) throw new Error("Sysmä hours table changed");
  const doorWeek = Array(7).fill(null);
  const expectedDays = ["tiistai", "keskiviikko", "torstai", "perjantai", "lauantai"];
  const eveningPattern = /^(\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?)(?:\s+ja\s+(\d{1,2}(?:[.:]\d{2})?\s*[-–]\s*\d{1,2}(?:[.:]\d{2})?))?(?:\s+hyppytunti\s+(\d{1,2}(?:[.:]\d{2})?)\s*[-–]\s*(\d{1,2}(?:[.:]\d{2})?)\s+alle 15v\.)?$/u;
  for (let row = 1; row < rows.length; row += 1) {
    const [day, morning, evening] = rows[row];
    if (day.toLowerCase() !== expectedDays[row - 1]) throw new Error(`Sysmä hours table changed: ${day}`);
    const index = finWeekdaysLong.indexOf(day);
    const slots = [];
    if (morning !== "ei aamu-uintia") slots.push(parseInterval(morning));
    const match = eveningPattern.exec(evening);
    if (!match) throw new Error(`Sysmä evening hours changed: ${evening}`);
    slots.push(parseInterval(match[1]));
    if (match[2]) {
      const second = parseInterval(match[2]);
      if (match[3] === undefined) throw new Error(`Sysmä Friday diving hour changed: ${evening}`);
      const diving = { start: parseClock(match[3]), end: parseClock(match[4]) };
      if (diving.start !== slots.at(-1).end || diving.end !== second.start) {
        throw new Error(`Sysmä Friday diving hour does not fill the gap: ${evening}`);
      }
      slots.push(second);
    }
    slots.sort((a, b) => a.start - b.start);
    doorWeek[index] = slots;
  }
  doorWeek[0] = [];
  doorWeek[6] = [];
  if (!weekIsFull(doorWeek)) throw new Error("Incomplete Sysmä weekday timetable");
  const swimWeek = doorWeek.map(slots => applyOffset(slots, -30));
  const entryWeek = doorWeek.map(slots => {
    if (!slots.length) return [];
    // Ticket sales end 1 h before the door close of each session. The morning
    // session has no printed sales cutoff, so it is excluded: a slot ending
    // before noon with a later slot the same day is a morning session.
    return slots
      .filter((slot, index) => !(slot.end <= 12 * 60 && index < slots.length - 1))
      .map(slot => ({ start: slot.start, end: slot.end - 60 }));
  });
  // Christmas 2026 (news 9.12.2026): 23.12 door 7-9 + 13-16; 24-27.12 and
  // 31.12-3.1 closed; 28.12 + 4.1 cafe/tickets only, no swim. Swim -30 min,
  // entry -60 min, morning entry excluded as in the weekly programme.
  const closed = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-28",
    "2026-12-31", "2027-01-01", "2027-01-02", "2027-01-04", "2027-01-06"];
  const swimDated = new Map(closed.map(day => [day, []]));
  const entryDated = new Map(closed.map(day => [day, []]));
  swimDated.set("2026-12-23", applyOffset(
    [{ start: 7 * 60, end: 9 * 60 }, { start: 13 * 60, end: 16 * 60 }], -30));
  entryDated.set("2026-12-23", [{ start: 13 * 60, end: 15 * 60 }]);
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
      hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Tornio: tornio.fi …/uimahalli/
// Week table; kassa 1 h before close, pool 30 min before. The page carries
// rotating dated one-off lines above the table (e.g. "Ke 9.12.klo 10-21");
// each must be a captured line or pre-window, else throw — this page needs
// frequent re-review. The Christmas edition also carries a year-qualified
// New Year's Day closure without a weekday.
export function tornioPoolUrl(id) {
  return id === "fi-tornion-uimahalli-kylpyla"
    ? "https://www.tornio.fi/kulttuuri-ja-vapaa-aika/liikunta/uimahalli/"
    : undefined;
}
export const tornioExceptionsUrl =
  "https://tornio.oncloudos.com/cgi/DREQUEST.PHP?page=meetingitem&id=F479F959XAB06X444EX9F14X3A69578DFA4C-7";

// On 30 December the hall removed the holiday banner. The city's approved
// 18 August decision (§81) still gives the exceptions. Pin both sources.
// Only the five course-sale reminders may disappear without a new review.
function checkTornioWinter(html, source, id, decisionHtml) {
  if (source.url !== tornioPoolUrl(id) || !decisionHtml) throw Error("Missing Tornio holiday decision");
  const decision = nordicPageFingerprint(decisionHtml, tornioExceptionsUrl);
  const pool = nordicPageFingerprint(html.replaceAll("(myynti alkaa 4.1 kl0 13)", ""), source.url);
  if (decision.digest !== "6d897220c46c235cddaa6977a2b5e071985abaa8edc9f93f8f05c1a09313994f" ||
      pool.digest !== "417a5ca63fda510ca203edafc03dfa9014b708bdcf65ca92d36706c33fa7b88e") {
    throw Error("Tornio timetable or approved holiday decision changed");
  }
}

export function parseTornioPool(html, source, id, decisionHtml) {
  if (!tornioPoolUrl(id)) throw new Error(`Not a Tornio pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Kassa sulkeutuu 1 tunti ennen sulkemisaikaa", "Tornio ticket cutoff");
  requireText(lines, "Allastilat suljetaan 30 minuuttia ennen", "Tornio swim exit rule");
  const rows = findTable(html, cell => cell.toLowerCase() === "maanantai", "Tornio hours");
  if (rows.length !== 7) throw new Error("Tornio hours table changed");
  const week = Array(7).fill(null);
  for (let row = 0; row < rows.length; row += 1) {
    const [day, value] = rows[row];
    if (day.toLowerCase() !== finWeekdaysLong[row]) throw new Error(`Tornio hours table changed: ${day}`);
    week[row] = [parseInterval(value)];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Tornio weekday timetable");
  const overridePattern = /^(ma|ti|ke|to|pe|la|su)\s+(\d{1,2})\.(\d{1,2})\.?\s*(?:klo\s*)?(.+)$/u;
  const winter = dateIn(source) >= "2026-12-30";
  const christmas = lines.includes("*Muina aikoina normaalit aukioloajat");
  const allowed = winter || christmas ? new Map([
    ["2026-12-21", [parseInterval("10-21")]], ["2026-12-22", [parseInterval("7-21")]],
    ["2026-12-23", [parseInterval("7-15")]], ["2026-12-24", []], ["2026-12-25", []],
    ["2026-12-26", []], ["2026-12-27", []], ["2026-12-31", [parseInterval("7-15")]],
    ["2027-01-01", []],
  ]) : new Map([["2026-12-09", [parseInterval("10-21")]]]);
  const swimDated = new Map();
  const entryDated = new Map();
  if (winter) {
    checkTornioWinter(html, source, id, decisionHtml);
    // The minutes mislabel the weekday for 1 January. The dated closure
    // agrees with the hall's earlier explicit notice. Epiphany is closed.
    allowed.set("2027-01-06", []);
    for (const [iso, slots] of allowed) {
      swimDated.set(iso, applyOffset(slots, -30));
      entryDated.set(iso, applyOffset(slots, -60));
    }
  }
  for (const line of lines) {
    const match = overridePattern.exec(line.toLowerCase());
    const qualified = /^(\d{1,2})\.(\d{1,2})\.(20\d\d) (.+)$/u.exec(line.toLowerCase());
    if (!match && !qualified) {
      // Exercise classes below the pool hours use clock ranges such as
      // 19.50-20.20. A dotted date or an additional closure requires review.
      if (/(?:^|\s)\d{1,2}\.\d{1,2}(?:\.|\s+(?:klo|suljettu))|\bsuljettu\b/iu.test(line))
        throw new Error(`Tornio dated notice needs review: ${line}`);
      continue;
    }
    const iso = qualified ? asDate(qualified[1], qualified[2], qualified[3]) :
      asDate(match[2], match[3], Number(match[3]) === 1 ? 2027 : 2026);
    const value = (qualified ?? match)[4];
    if (match) checkWeekday(match[1], iso);
    if (iso < editionStart) continue;
    const expected = allowed.get(iso);
    if (!expected || swimDated.has(iso)) throw new Error(`Tornio dated notice needs review: ${line}`);
    if (value === "suljettu") {
      if (expected.length) throw new Error(`Tornio dated notice changed: ${line}`);
      swimDated.set(iso, []);
      entryDated.set(iso, []);
    } else {
      if (JSON.stringify([parseInterval(value)]) !== JSON.stringify(expected)) {
        throw new Error(`Tornio dated notice changed: ${line}`);
      }
      swimDated.set(iso, applyOffset(expected, -30));
      entryDated.set(iso, applyOffset(expected, -60));
    }
  }
  if (swimDated.size !== allowed.size) throw new Error("Tornio dated notice incomplete");
  return {
    ...(winter && { hoursSupplement: { url: tornioExceptionsUrl, checkedAt: source.checkedAt } }),
    hours: [
      hoursEntry("Yleisöuinti", "swim", week.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}
