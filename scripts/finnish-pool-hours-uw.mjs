// Finnish batch-2 pool-hour adapters: Vaasa, Ylivieska, Ylöjärvi,
// Valkeakoski, Kouvola (Inkeroinen, Kuusankoski, Valkeala + Valkeala
// rantasauna) (batches U–Ö and K–M, 2026-12-08/09).
// Status 2026-12-09: Vaasa, Ylivieska, Ylöjärvi, Valkeakoski and Kouvola
// are WIRED into scripts/prepare-nordic-catalogue.mjs via
// scripts/finnish-pool-hours-registry.mjs (batch-2 registry); Valkeala
// rantasauna is NOT wired (kind "sauna", no catalogue section id). Strict,
// fail-closed: an exact exit rule, exactly 7 weekdays covered, dated
// exceptions only from an allow-list, a dated edition window. Selectors were
// corrected 2026-12-09 against live raw HTML fetched on the build VM where
// the validation report says PASS (see
// ../raw-html-validation-2026-12-09/finland.md); live validation on Lenovo
// is still outstanding. A changed page must throw, never publish wrong hours.
// See README.md for per-venue status.
//
// Edition window: 2026-12-08 → 2027-01-31 (Ylivieska ends 2027-01-10, see its
// parser). Re-review before the window ends.
// Pool facts, contacts, amenities and spa are NOT returned here (except where
// noted). Those go via the reviewed seed.
import { load } from "cheerio";
import {
  editionStart, editionUntil, finHolidayDays, finWeekdaysShort, finWeekdaysLong, dateIn, normalized,
  asDate, weekdayOf, assertEdition, parseClock, parseInterval,
  parseDayGroup, hoursEntry, mainLines, tableAfterHeading,
  requireText, checkWeekday, exceptionListForKind, applyOffset,
} from "./finnish-pool-hours-shared.mjs";

const weekIsFull = week => week.every(slots => slots !== null);

// --- Vaasa: vaasa.fi …/aukioloajat-ja-yhteystiedot/
// Week list with explicit per-day kassa hours; swim ends 30 min before close.
// Dated exception blocks run to May 2027; blocks entirely after the edition
// window are parsed (heading + body shape) but not applied. Any in-window
// block that is not a closure or an early close throws.
export function vaasaPoolUrl(id) {
  return id === "fi-vaasan-uimahalli"
    ? "https://www.vaasa.fi/liikunta/uimahalli/aukioloajat-ja-yhteystiedot/"
    : undefined;
}
const vaasaReasonLines = new Set([
  "lyhyen radan sm-kisat.", "wasa winter games.", "kvarken games.", "uudenvuodenaatto.",
  "koulujen hiihtolomalla seikkaillaan wibit-vesiesteradalla 50 m altaassa, radat 1a-4a.",
  "alkaen ma 1.3. klo 10 ja loppuu pe 5.3. klo 18.", "sisäänpääsymaksulla.",
  "klo 18.30-20.30, 25 m allas syvä pää, on varattu folkhälsans förbund rf kurssille.",
  "uimahyppyaika klo 18.30-18.50 on peruttu.",
  "klo 10.15-12.15, 25 m allas syvä pää, on varattu folkhälsans förbund rf kurssille.",
  "toukokuun uinnit",
]);
function vaasaHeading(line) {
  const match = /^(?:(ma|ti|ke|to|pe|la|su)(?:-(ma|ti|ke|to|pe|la|su))?\s+)?(.+)$/u.exec(line.toLowerCase());
  if (!match) return null;
  const [, firstDay, lastDay, rest] = match;
  const yearFor = (month, explicit) => {
    if (explicit) {
      if ((+month >= 9 && +explicit !== 2026) || (+month < 9 && +explicit !== 2027)) return null;
      return +explicit;
    }
    return +month >= 9 ? 2026 : 2027;
  };
  let from;
  let to;
  const single = /^(\d{1,2})\.(\d{1,2})\.?(?:(\d{4}))?$/u.exec(rest);
  const rangeA = /^(\d{1,2})\.-(\d{1,2})\.(\d{1,2})\.?(?:(\d{4}))?$/u.exec(rest);
  const rangeB = /^(\d{1,2})-(\d{1,2})\.(\d{1,2})\.?(?:(\d{4}))?$/u.exec(rest);
  const rangeC = /^(\d{1,2})\.(\d{1,2})\.?-(\d{1,2})\.(\d{1,2})\.?(?:(\d{4}))?$/u.exec(rest);
  if (single) {
    const year = yearFor(single[2], single[3]);
    if (year === null) return null;
    from = asDate(single[1], single[2], year);
    to = from;
  } else if (rangeA) {
    const year = yearFor(rangeA[3], rangeA[4]);
    if (year === null) return null;
    from = asDate(rangeA[1], rangeA[3], year);
    to = asDate(rangeA[2], rangeA[3], year);
  } else if (rangeB) {
    const year = yearFor(rangeB[3], rangeB[4]);
    if (year === null) return null;
    from = asDate(rangeB[1], rangeB[3], year);
    to = asDate(rangeB[2], rangeB[3], year);
  } else if (rangeC) {
    const year = yearFor(rangeC[2], rangeC[5]);
    if (year === null) return null;
    from = asDate(rangeC[1], rangeC[2], year);
    to = asDate(rangeC[3], rangeC[4], year);
  } else {
    return null;
  }
  if (firstDay) checkWeekday(firstDay, from);
  if (lastDay) checkWeekday(lastDay, to);
  if (from > to) throw new Error(`Vaasa exception heading changed: ${line}`);
  return { from, to };
}
export function parseVaasaPool(html, source, id) {
  if (!vaasaPoolUrl(id)) throw new Error(`Not a Vaasa pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Aukioloajat 1.9.2026-31.5.2027", "Vaasa season");
  requireText(lines, "Uinti- ja kuntosaliaika loppuu puoli tuntia ennen uimahallin sulkemisaikaa.", "Vaasa swim exit rule");
  for (const note of [
    "merkintä A ratanumeron perässä tarkoittaa 25 metrin mittaista syvän pään rataa.",
    "merkintä B ratanumeron perässä tarkoittaa 25 metrin mittaista rataa matalassa päässä.",
    "merkintä AB ratanumeron perässä tarkoittaa 50 metrin mittaista rataa",
    "Huom. 17.8.-31.12.2026 50 m altaassa on vain 25 m ratoja.",
  ]) requireText(lines, note, "Vaasa lane note");
  const weekPattern = new RegExp(`^(${finWeekdaysLong.join("|")})\\s+klo\\s+(\\S+)\\s+\\(kassa auki klo\\s+(\\S+)\\)$`, "u");
  const hallWeek = Array(7).fill(null);
  const entryWeek = Array(7).fill(null);
  for (const line of lines) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) continue;
    const index = finWeekdaysLong.indexOf(match[1]);
    if (hallWeek[index] !== null) throw new Error("Duplicate Vaasa weekday");
    hallWeek[index] = [parseInterval(match[2])];
    entryWeek[index] = [parseInterval(match[3])];
  }
  if (!weekIsFull(hallWeek) || !weekIsFull(entryWeek)) throw new Error("Incomplete Vaasa weekday timetable");
  // Bottom contact-card summary must agree with the week list.
  const summaryPattern = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*(?:\s+ja\s+(?:ma|ti|ke|to|pe|la|su))?)\s+klo\s+(.+)$/u;
  for (const line of lines) {
    const match = summaryPattern.exec(line.toLowerCase());
    if (!match) continue;
    const slots = [parseInterval(match[2])];
    for (const index of parseDayGroup(match[1])) {
      if (JSON.stringify(hallWeek[index]) !== JSON.stringify(slots)) throw new Error("Vaasa summary hours disagree with week list");
    }
  }
  const head = lines.findIndex(line => line.toLowerCase() === "ke 16.12.");
  if (head < 0) throw new Error("Vaasa exceptions not found");
  const blocks = [];
  let current = null;
  for (const line of lines.slice(head)) {
    const heading = vaasaHeading(line);
    if (heading) {
      current = { ...heading, body: [] };
      blocks.push(current);
      continue;
    }
    if (!current) throw new Error(`Vaasa exceptions changed: ${line}`);
    if (/^(puhelin|sähköposti|osoite|vaasan uimahalli|aukioloajat|hietalahdenkatu|ratojen varaustilanne)/iu.test(line)) break;
    current.body.push(line);
  }
  if (blocks.length !== 21) throw new Error("Vaasa exceptions block changed");
  const swimDated = new Map();
  const entryDated = new Map();
  const closedPattern = /^(?:uimahalli ja kuntosali on suljettu|suljettu(?: \([^)]+\)))\.?$/u;
  const earlyPattern = /^uimahalli suljetaan klo (\d{1,2})\.? \(altaat, kuntosali klo (\d{1,2}[.:]\d{2}) ja kassa (?:klo )?(\d{1,2}[.:]\d{2})\)\.?$/u;
  for (const block of blocks) {
    const inWindow = block.to >= editionStart && block.from <= editionUntil;
    // Vaasa lists the candlelight swim within the Wednesday programme
    // ahead of the actual hall, pool and ticket-office closing times.
    if (block.from === "2026-12-23" && block.to === block.from &&
        block.body[0] === "Kynttiläuinti klo 06.30-8." && hallWeek[2][0].start === 390 &&
        earlyPattern.test(block.body[1]?.toLowerCase() ?? "")) block.body.shift();
    const first = block.body[0];
    if (first === undefined) throw new Error(`Vaasa exception without body: ${block.from}`);
    const closed = closedPattern.test(first.toLowerCase());
    const early = earlyPattern.exec(first.toLowerCase());
    if (!closed && !early) {
      // Out-of-window non-hours blocks (Wibit event, Folkhälsan reservations,
      // "Toukokuun uinnit") must still match the captured lines exactly.
      if (inWindow) throw new Error(`Vaasa exception changed: ${first}`);
      for (const line of block.body) {
        if (!vaasaReasonLines.has(line.toLowerCase())) throw new Error(`Vaasa exception changed: ${line}`);
      }
      continue;
    }
    for (const line of block.body.slice(1)) {
      if (!vaasaReasonLines.has(line.toLowerCase())) throw new Error(`Vaasa exception changed: ${line}`);
    }
    if (!inWindow) continue;
    for (let time = Date.parse(block.from); time <= Date.parse(block.to); time += 86400000) {
      const day = new Date(time).toISOString().slice(0, 10);
      const index = weekdayOf(day);
      if (closed) {
        swimDated.set(day, []);
        entryDated.set(day, []);
      } else {
        const poolClose = parseClock(early[2]);
        const kassaClose = parseClock(early[3]);
        if (poolClose !== +early[1] * 60 - 30) throw new Error(`Vaasa early close changed: ${first}`);
        swimDated.set(day, [{ start: hallWeek[index][0].start, end: poolClose }]);
        entryDated.set(day, [{ start: entryWeek[index][0].start, end: kassaClose }]);
      }
    }
  }
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", hallWeek.map(slots => applyOffset(slots, -30)), editionStart, editionUntil, source),
      hoursEntry("Kassa", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Ylivieska: ylivieska.fi …/uimahalli/
// Regular week table valid "viikolle 51 saakka" (through 20.12.2026) + dated
// week-by-week tables for weeks 52, 53 and 1 (21.12.2026–10.1.2027). Morning
// swim Wed/Fri 6.30–8.30, paused weeks 52–1. Pool closes 30 min before close;
// no kassa rule is printed, so swim only. Edition window ends 2027-01-10,
// the last dated row — after that the page must be re-reviewed.
export function ylivieskaPoolUrl(id) {
  return id === "fi-ylivieskan-liikuntakeskuksen-uimahalli"
    ? "https://www.ylivieska.fi/vapaa-ajan-palvelut/liikuntapalvelut/uimahalli/"
    : undefined;
}
const ylivieskaUntil = "2027-01-10";
export function parseYlivieskaPool(html, source, id) {
  if (!ylivieskaPoolUrl(id)) throw new Error(`Not a Ylivieska pool: ${id}`);
  assertEdition(source, ylivieskaUntil);
  const lines = mainLines(html);
  requireText(lines, "AAMU-UINNIT TAUOLLA VIIKOT 52-1", "Ylivieska morning-swim pause");
  requireText(lines, "Allasosasto suljetaan puoli tuntia ennen sulkemisaikaa.", "Ylivieska swim exit rule");
  requireText(lines, "Pyhäpäivien aattona (esimerkiksi pitkäperjantaita edeltävä torstai, helatorstaita edeltävä keskiviikko) uimahalli suljetaan kello 18:00.", "Ylivieska holiday-eve rule");
  const parseCell = value => {
    if (value.toLowerCase() === "suljettu") return [];
    return value.split(/\s+/u).map(parseInterval);
  };
  const weekRows = tableAfterHeading(html, "Uimahallin aukioloajat (viikolle 51 saakka)", "Ylivieska hours");
  if (weekRows.length !== 7) throw new Error("Ylivieska hours table changed");
  const doorWeek = Array(7).fill(null);
  for (let row = 0; row < weekRows.length; row += 1) {
    const [day, value] = weekRows[row];
    if (day.toLowerCase() !== finWeekdaysLong[row]) throw new Error(`Ylivieska hours table changed: ${day}`);
    doorWeek[row] = parseCell(value);
  }
  if (!weekIsFull(doorWeek)) throw new Error("Incomplete Ylivieska weekday timetable");
  // The live heading carries the parenthetical on the next line
  // ("(viikot 10 & 43)"); <br> concatenates it with no space, so the
  // exact heading text is "...loma-aikoina(viikot 10 & 43)".
  const holidayRows = tableAfterHeading(html, "Aukioloajat koulujen loma-aikoina(viikot 10 & 43)", "Ylivieska school-holiday hours");
  const holidayExpected = [
    ["Maanantai", "12:00-21:00"], ["Tiistai", "12:00-21:00"], ["Keskiviikko", "12:00-21:00"],
    ["Torstai", "12:00-21:00"], ["Perjantai", "12:00-20:00"], ["Lauantai", "12:00-18:00"], ["Sunnuntai", "12:00-16:00"],
  ];
  if (JSON.stringify(holidayRows) !== JSON.stringify(holidayExpected)) throw new Error("Ylivieska school-holiday table changed");
  const swimDated = new Map();
  for (const [heading, start] of [["Viikko 52", "2026-12-21"], ["Viikko 53", "2026-12-28"], ["Viikko 1", "2027-01-04"]]) {
    const rows = tableAfterHeading(html, heading, `Ylivieska ${heading}`);
    if (rows.length !== 7) throw new Error(`Ylivieska ${heading} table changed`);
    for (let row = 0; row < rows.length; row += 1) {
      const [dateCell, value] = rows[row];
      const expected = new Date(Date.parse(start) + row * 86400000).toISOString().slice(0, 10);
      const dateMatch = /^(\d{1,2})\.(\d{1,2})\.?(?:(\d{4}))?$/u.exec(dateCell);
      if (!dateMatch) throw new Error(`Ylivieska ${heading} table changed: ${dateCell}`);
      const iso = asDate(dateMatch[1], dateMatch[2], dateMatch[3] ?? (+dateMatch[2] === 12 ? 2026 : 2027));
      if (iso !== expected) throw new Error(`Ylivieska ${heading} table changed: ${dateCell}`);
      swimDated.set(iso, applyOffset(parseCell(value), -30));
    }
  }
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", doorWeek.map(slots => applyOffset(slots, -30)), editionStart, ylivieskaUntil, source),
    ],
    // Entry-closed rows for dated closed days mirror the seeded Christmas
    // exceptions: no kassa rule is printed (no entry programme, no entry
    // times on open days), but a closed hall is closed for entry too, and
    // a swim-only refresh would otherwise erase the seeded entry rows.
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, ylivieskaUntil, "swim"),
      ...[...swimDated].filter(([day, slots]) => !slots.length && day >= editionStart && day <= ylivieskaUntil)
        .map(([day]) => ({ from: day, to: day, kind: "entry", intervals: [] })),
    ],
  };
}

// --- Ylöjärvi: ylojarvi.fi/urheilutalo-uimahalli/
// Week list; entry ends 1 h 15 min before close, pools 30 min before. Ticket
// sales open Mon 14.00, other weekdays 8.00, weekends 10.00 — card holders
// may enter from hall open, so entry starts at the sales-open time. Dated
// exceptions run to May 2027 under a "2027:" year switch; later ones are
// parsed but not applied.
export function ylojarviPoolUrl(id) {
  return id === "fi-ylojarven-urheilutalon-uimahalli"
    ? "https://www.ylojarvi.fi/urheilutalo-uimahalli/"
    : undefined;
}
export function parseYlojarviPool(html, source, id) {
  if (!ylojarviPoolUrl(id)) throw new Error(`Not a Ylöjärvi pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Lipunmyynti aukeaa maanantaina klo 14.00 ja muina arkipäivinä kello 8.00. Viikonloppuisin lipunmyynti aukeaa klo 10.00.", "Ylöjärvi ticket opening");
  requireText(lines, "Sisäänpääsy loppuu 1 tunti 15 minuuttia ennen sulkemista, ja allastiloista on poistuttava 30 minuuttia ennen sulkemisaikaa. Uintiaika on enimmillään 2,5 tuntia.", "Ylöjärvi exit rule");
  const weekPattern = /^(ma|ti|ke|to|pe|la|su)\s+(.+)$/u;
  const week = Array(7).fill(null);
  const head = lines.findIndex(line => line.toLowerCase() === "poikkeusaukioloajat:");
  if (head < 0) throw new Error("Ylöjärvi exceptions not found");
  // Week lines only before the exceptions heading: the exception lines also
  // start with a weekday abbreviation and would otherwise be misparsed.
  for (const line of lines.slice(0, head)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) continue;
    const index = finWeekdaysShort.indexOf(match[1]);
    if (week[index] !== null) throw new Error("Duplicate Ylöjärvi weekday");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Ylöjärvi weekday timetable");
  const entryOpen = index => (index === 0 ? 14 * 60 : index < 5 ? 8 * 60 : 10 * 60);
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = week.map((slots, index) => [{ start: entryOpen(index), end: slots[0].end - 75 }]);
  const tail = lines.findIndex((line, index) => index > head && line.toLowerCase().startsWith("uimahallin hinnasto"));
  if (tail < 0) throw new Error("Ylöjärvi exceptions block changed");
  const exceptionPattern = /^(?:(ma|ti|ke|to|pe|la|su)(?:-(ma|ti|ke|to|pe|la|su))?\s+)?(\d{1,2})\.(\d{1,2})?\.?(?:-(\s*(?:ma|ti|ke|to|pe|la|su)\s+)?(\d{1,2})\.(\d{1,2})\.?)?\s+(avoinna\s+(?:klo\s+)?.+|suljettu)$/u;
  const swimDated = new Map();
  const entryDated = new Map();
  let year = 2026;
  let seen = 0;
  for (const line of lines.slice(head + 1, tail)) {
    const lower = line.toLowerCase();
    if (lower === "2027:") {
      year = 2027;
      continue;
    }
    const match = exceptionPattern.exec(lower);
    if (!match) throw new Error(`Ylöjärvi exceptions changed: ${line}`);
    const [, firstDay, lastDay, d1, m1, secondDay, d2, m2, value] = match;
    const from = asDate(d1, m1 ?? m2, year);
    const to = d2 ? asDate(d2, m2, year) : from;
    if (firstDay) checkWeekday(firstDay, from);
    if (lastDay) checkWeekday(lastDay, to);
    if (secondDay) checkWeekday(secondDay.trim(), to);
    if (from > to) throw new Error(`Ylöjärvi exceptions changed: ${line}`);
    seen += 1;
    if (to < editionStart || from > editionUntil) continue;
    for (let time = Date.parse(from); time <= Date.parse(to); time += 86400000) {
      const day = new Date(time).toISOString().slice(0, 10);
      const index = weekdayOf(day);
      if (value === "suljettu") {
        swimDated.set(day, []);
        entryDated.set(day, []);
      } else {
        const hall = parseInterval(value.replace(/^avoinna\s+(?:klo\s+)?/u, ""));
        swimDated.set(day, applyOffset([hall], -30));
        entryDated.set(day, [{ start: Math.max(hall.start, entryOpen(index)), end: hall.end - 75 }]);
      }
    }
  }
  if (seen !== 16) throw new Error("Ylöjärvi exceptions block changed");
  return {
    hours: [
      hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
      hoursEntry("Sisäänpääsy", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Valkeakoski: valkeakoski.fi …/uimahalli/
// Week list of public sessions ("Yleisövuoro"); kassa 1 h before session end,
// pool exit 15 min before (not 30). Holidays are a NAMED rule, not a dated
// list: closed on the named holidays, eves (Vappuaatto, jouluaatonaatto,
// uudenvuodenaatto) close 18.00 on weekdays. First Monday of the month the
// hall is closed 8–12 for maintenance (4.1.2027 in-window). The in-window
// dates below are the calendar dates of the holidays named in the printed
// rule; if the printed rule changes, the parser throws.
export function valkeakoskiPoolUrl(id) {
  return id === "fi-valkeakosken-uimahalli"
    ? "https://www.valkeakoski.fi/kulttuuri-ja-liikunta/liikunta/liikuntapaikat/uimahalli/"
    : undefined;
}
export function parseValkeakoskiPool(html, source, id) {
  if (!valkeakoskiPoolUrl(id)) throw new Error(`Not a Valkeakoski pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Avoinna elokuun toisesta maanantaista – 15.6. saakka. Kesäkuun viikonloput suljettu.", "Valkeakoski season");
  requireText(lines, "Lippukassa suljetaan 1 h ennen yleisövuoron päättymistä. Altailta on poistuttava 15 min ennen vuoron päättymistä.", "Valkeakoski exit rule");
  requireText(lines, "Uimahallissa tehdään huoltotöitä joka kuukauden 1. maanantai. Uimahalli on suljettuna huoltopäivinä klo 8-12 välisen ajan.", "Valkeakoski maintenance rule");
  requireText(lines, "Uimahalli on suljettu uudenvuodenpäivänä, loppiaisena, pitkäperjantaina, I ja II pääsiäispäivinä, vapunpäivänä, äitienpäivänä, helatorstaina, pyhäinpäivänä, itsenäisyyspäivänä, jouluaattona, joulupäivänä ja tapaninpäivänä sekä kesäkuun lauantait ja sunnuntait. Vappuaaton, jouluaatonaaton sekä uudenvuodenaaton ollessa arkena halli suljetaan klo 18. Viikonloppuisin ja muiden pyhäpäivien aattoina halli on avoinna normaalien aikataulujen mukaisesti.", "Valkeakoski holiday rule");
  const weekPattern = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*(?:\s+ja\s+(?:ma|ti|ke|to|pe|la|su))?)\s+klo\s+(.+?)\s+yleisövuoro\.?$/u;
  const week = Array(7).fill(null);
  let weekLines = 0;
  for (const line of lines) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) continue;
    weekLines += 1;
    const slots = [parseInterval(match[2])];
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Valkeakoski weekday");
      week[index] = slots;
    }
  }
  if (weekLines !== 4 || !weekIsFull(week)) throw new Error("Incomplete Valkeakoski weekday timetable");
  const swimDated = new Map();
  const entryDated = new Map();
  // Named-holiday rule, in-window dates: 24.12 jouluaatto, 25.12 joulupäivä,
  // 26.12 tapaninpäivä, 1.1 uudenvuodenpäivä, 6.1 loppiainen — closed.
  for (const day of ["2026-12-24", "2026-12-25", "2026-12-26", "2027-01-01", "2027-01-06"]) {
    swimDated.set(day, []);
    entryDated.set(day, []);
  }
  // Eves closing at 18.00 on weekdays: 23.12 jouluaatonaatto (Wed), 31.12
  // uudenvuodenaatto (Thu). 5.1 (Epiphany eve) is NOT in the printed eve list.
  for (const [day, close] of [["2026-12-23", 18 * 60], ["2026-12-31", 18 * 60]]) {
    const index = weekdayOf(day);
    swimDated.set(day, [{ start: week[index][0].start, end: close - 15 }]);
    entryDated.set(day, [{ start: week[index][0].start, end: close - 60 }]);
  }
  // First-Monday maintenance 4.1.2027: closed 8–12, open from 12.00.
  swimDated.set("2027-01-04", [{ start: 12 * 60, end: week[0][0].end - 15 }]);
  entryDated.set("2027-01-04", [{ start: 12 * 60, end: week[0][0].end - 60 }]);
  return {
    hours: [
      hoursEntry("Yleisövuoro", "swim", week.map(slots => applyOffset(slots, -15)), editionStart, editionUntil, source),
      hoursEntry("Lippukassa", "entry", week.map(slots => applyOffset(slots, -60)), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptionListForKind(swimDated, finHolidayDays, editionStart, editionUntil, "swim"),
      ...exceptionListForKind(entryDated, finHolidayDays, editionStart, editionUntil, "entry"),
    ],
  };
}

// --- Kouvola: kouvola.fi …/kouvolan-uimahallit/<slug>-uimahalli/ + the shared
// exceptions page kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/
// Two inputs (hall page + exceptions page), like parseOuluPool. All three open
// halls share the template; kassa 1 h before, swim 30 min before. The 4th
// hall, Urheilupuiston uimahalli, is CLOSED for new-hall construction (shared
// exceptions page) and has no adapter. Dated tables agree with the page's
// recurring rules (loppiainen = Sunday hours; uudenvuodenaatto closes by 16);
// a mismatch throws.
export const kouvolaExceptionsUrl = "https://www.kouvola.fi/liikuntatilojen-kayttoaikarajoitukset/";
export function kouvolaPoolUrl(id) {
  const slugs = {
    "fi-inkeroisten-uimahalli": "inkeroisten-uimahalli",
    "fi-kuusankosken-uimahalli": "kuusankosken-uimahalli",
    "fi-valkealatalon-uimahalli": "valkealatalon-uimahalli",
  };
  const slug = slugs[id];
  return slug ? `https://www.kouvola.fi/vapaa-aika/liikunta/liikuntapaikat/sisaliikunta/kouvolan-uimahallit/${slug}/` : undefined;
}
const kouvolaSections = {
  "fi-inkeroisten-uimahalli": "Inkeroisten uimahalli",
  "fi-kuusankosken-uimahalli": "Kuusankosken uimahalli",
  "fi-valkealatalon-uimahalli": "Valkealan uimahalli ja rantasauna",
};
// The municipality removes elapsed holiday rows and unrelated booking-office
// notices. Require the exact adjacent named public-pool table and every still
// relevant reviewed holiday date. An omitted or hidden future row is not a
// normal opening day, and the next venue's table must never be substituted.
function kouvolaRows(html, id, source) {
  const page = load(html);
  const title = page("main h2").filter((_, node) => normalized(page(node).text()) === kouvolaSections[id]);
  const next = title.next();
  const table = next.is("table") ? next : next.is("figure") ? next.children("table") : page();
  const hidden = "[hidden],[inert],[aria-hidden=true i]";
  const hiddenStyle = node => /display\s*:\s*none|visibility\s*:\s*hidden/iu.test(page(node).attr("style") ?? "");
  const invisible = selection => selection.closest(hidden).length ||
    selection.add(selection.parents("[style]")).toArray().some(hiddenStyle);
  if (title.length !== 1 || table.length !== 1 || invisible(title) ||
      invisible(table) || table.find(hidden).length ||
      table.find("[style]").toArray().some(hiddenStyle)) {
    throw new Error("Kouvola exceptions table changed for " + id);
  }
  table.find("br").replaceWith(" ");
  const rows = table.find("tr").toArray().map(tr =>
    page(tr).children("th, td").toArray().map(td => normalized(page(td).text())));
  const expectedHeader = id === "fi-valkealatalon-uimahalli" ? ["Päivä","Uimahalli","Rantasauna"] : ["Päivä","Avoinna/suljettu"];
  if (JSON.stringify(rows[0]) !== JSON.stringify(expectedHeader)) throw new Error("Kouvola exceptions table heading changed");
  const valid = new Set(["2026-12-06", ...finHolidayDays]);
  const required = finHolidayDays.filter(day => day >= dateIn(source));
  const seen = new Set();
  const records = [];
  let previous = "";
  for (const [dateCell, ...values] of rows.slice(1)) {
    const m = /^(\d{1,2})\.(\d{1,2})\.(\d{4})$/u.exec(dateCell);
    const iso = m && asDate(m[1],m[2],m[3]);
    if (!iso || !valid.has(iso) || iso <= previous || seen.has(iso) ||
        values.length !== expectedHeader.length - 1 || values.some(value => !value))
      throw new Error("Kouvola exceptions table changed: " + dateCell);
    seen.add(iso);
    previous = iso;
    if (iso >= editionStart && iso <= editionUntil) records.push([iso,...values]);
  }
  if (!required.length || required.some(day => !seen.has(day))) throw new Error("Incomplete Kouvola exceptions for " + id);
  return records;
}

export function parseKouvolaPool(hallHtml, exceptionsHtml, source, id) {
  if (!kouvolaPoolUrl(id)) throw new Error(`Not a Kouvola pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(hallHtml);
  requireText(lines, "Kassa menee kiinni tuntia ennen ja uintiaika päättyy 30 min ennen uimahallin sulkeutumista.", "Kouvola exit rule");
  requireText(lines, "Poikkeavat aukioloajat liikuntatilojen käyttöaikarajoitukset -sivulla", "Kouvola exceptions link");
  const weekPattern = /^(ma|ti|ke|to|pe|la|su)\s+(.+)$/u;
  const week = Array(7).fill(null);
  const weekHead = lines.findIndex(line => line.toLowerCase() === "aukioloajat");
  if (weekHead < 0) throw new Error("Kouvola hours heading not found");
  // The 7 week lines directly under the "Aukioloajat" heading. Later lines on
  // the page (e.g. the Valkeala rantasauna's "ti ja to klo …") also start with
  // a weekday abbreviation and must not be read as hall hours.
  for (const line of lines.slice(weekHead + 1, weekHead + 8)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) throw new Error(`Kouvola weekday timetable changed: ${line}`);
    const index = finWeekdaysShort.indexOf(match[1]);
    if (index !== week.filter(Boolean).length) throw new Error("Kouvola weekday timetable changed");
    week[index] = [parseInterval(match[2])];
  }
  if (!weekIsFull(week)) throw new Error("Incomplete Kouvola weekday timetable");
  const excLines = mainLines(exceptionsHtml);
  requireText(excLines, "Vuosittain toistuvat käyttöaikarajoitukset", "Kouvola recurring rules");
  requireText(excLines, "loppiainen: sunnuntaiaukioloajat", "Kouvola Epiphany rule");
  requireText(excLines, "uudenvuodenaatto: kaikki tilat suljetaan viimeistään klo 16", "Kouvola New Year eve rule");
  requireText(excLines, "uudenvuodenpäivä: kaikki tilat suljettu", "Kouvola New Year day rule");
  const rows = kouvolaRows(exceptionsHtml, id, source);
  const swimDated = new Map();
  const entryDated = new Map();
  for (const [iso, value] of rows) {
    if (value.toLowerCase() === "suljettu") {
      swimDated.set(iso, []);
      entryDated.set(iso, []);
      continue;
    }
    const hall = parseInterval(value.replace(/^klo\s+/u, ""));
    swimDated.set(iso, applyOffset([hall], -30));
    entryDated.set(iso, applyOffset([hall], -60));
  }
  // Cross-checks against the recurring rules on the same page.
  const epiphany = swimDated.get("2027-01-06");
  const sundaySwim = applyOffset(week[6], -30);
  if (JSON.stringify(epiphany) !== JSON.stringify(sundaySwim)) throw new Error("Kouvola Epiphany hours disagree with Sunday hours");
  if (swimDated.get("2027-01-01")?.length) throw new Error("Kouvola New Year day hours disagree with closure rule");
  const newYearsEve = swimDated.get("2026-12-31");
  if (newYearsEve?.length && newYearsEve[0].end + 30 > 16 * 60) throw new Error("Kouvola New Year eve closes after 16.00");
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

// --- Valkeala rantasauna: same pages as the Valkeala hall above.
// Week hours are printed on the hall page ("Valkealatalon rantasaunan
// aukioloajat 10.10.2026 – 30.4.2027"); exceptions are the Rantasauna column
// of the shared table. Sat–Sun 18.00–20.30 is the winter-swimmers' session
// (Likolammen talviuimarit heat the sauna; non-members €6) — public, so it
// is included. Kind "sauna": the collector publishes this through the
// separate rantasauna section with independent identity/ownership guards;
// do NOT merge these hours into the pool section.
export function parseValkealaRantasauna(hallHtml, exceptionsHtml, source) {
  assertEdition(source);
  const lines = mainLines(hallHtml);
  requireText(lines, "Valkealatalon rantasaunan aukioloajat 10.10.2026 – 30.4.2027", "Valkeala rantasauna season");
  requireText(lines, "La–su klo 18.00 alkaen saunaa lämmittävät Likolammen talviuimarit, jolloin käynti tapahtuu P-paikan puoleisesta ovesta.", "Valkeala winter-swimmers session");
  const weekPattern = /^((?:ma|ti|ke|to|pe|la|su)(?:\s*,\s*(?:ma|ti|ke|to|pe|la|su))*(?:\s+ja\s+(?:ma|ti|ke|to|pe|la|su))?)\s+klo\s+(.+)$/u;
  const week = Array(7).fill(null);
  let weekLines = 0;
  const seasonAt = lines.findIndex(line => line.toLowerCase().startsWith("valkealatalon rantasaunan aukioloajat "));
  if (seasonAt < 0) throw new Error("Valkeala rantasauna season not found");
  // Only the 3 lines directly under the season line: the hall's own week
  // lines elsewhere on the page must not be read as sauna hours.
  for (const line of lines.slice(seasonAt + 1, seasonAt + 4)) {
    const match = weekPattern.exec(line.toLowerCase());
    if (!match) throw new Error(`Valkeala rantasauna timetable changed: ${line}`);
    const main = match[2].replace(/\s*\(18\.00–20\.30\)\s*$/u, "");
    const slots = [parseInterval(main)];
    if (match[2].endsWith('(18.00–20.30)')) slots.push({ start: 18 * 60, end: 20 * 60 + 30 });
    weekLines += 1;
    for (const index of parseDayGroup(match[1])) {
      if (week[index] !== null) throw new Error("Duplicate Valkeala rantasauna weekday");
      week[index] = slots;
    }
  }
  if (weekLines !== 3 || !weekIsFull(week)) throw new Error("Incomplete Valkeala rantasauna timetable");
  const rows = kouvolaRows(exceptionsHtml, "fi-valkealatalon-uimahalli", source);
  const dated = new Map();
  for (const [iso, , sauna] of rows) {
    if (sauna.toLowerCase() === "suljettu") {
      dated.set(iso, []);
      continue;
    }
    const main = sauna.replace(/^klo\s+/u, "").replace(/\s*\(18-20\.30\)\s*$/u, "");
    const slots = [parseInterval(main)];
    if (sauna.endsWith('(18-20.30)')) slots.push({ start: 18 * 60, end: 20 * 60 + 30 });
    dated.set(iso, slots);
  }
  return {
    hours: [hoursEntry("Rantasauna", "sauna", week, editionStart, editionUntil, source)],
    exceptions: exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "sauna"),
  };
}
