// Round-3 Finnish gap-fill pool adapters (2026-12-08/09).
// DRAFT: NOT wired into scripts/prepare-nordic-catalogue.mjs and NOT verified
// against live raw HTML on the Lenovo publisher. Strict, fail-closed: an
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
  normalized, asDate, assertEdition, parseInterval,
  parseDayGroup, hoursEntry, mainLines, findTable,
  requireText, checkWeekday, exceptionListForKind, applyOffset,
} from "./finnish-pool-hours-shared.mjs";

const weekIsFull = week => week.every(slots => slots !== null);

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
    const rest = normalized(match[2]).replace(/\*/gu, "");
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

// Require one of several guard sentences to be present in the page text,
// else fail closed. Used where the operator publishes the same rule in
// Finnish and in English (Kunnonpaikka) and the parser fetches one page.
function requireEither(lines, sentences, what) {
  const wanted = sentences.map(sentence => sentence.toLowerCase());
  if (!lines.some(line => wanted.some(sentence => line.toLowerCase().includes(sentence)))) {
    throw new Error(`Finnish timetable changed: ${what}`);
  }
}

// --- Rauma: rauma.fi …/karin-kampuksen-uimahalli/
// Hall week; swim ends 30 min before close, kassa 60 min before close.
// The week/exception line wordings below reproduce the 2026-12-08 research
// notes, not byte-exact page text — Lenovo must confirm the raw HTML.
// The 2027 dates on the page (26.3, 29.3, 30.4, 1.5, 6.5, 24–27.6) are
// outside the edition window and are NOT encoded.
export function raumaPoolUrl(id) {
  return id === "fi-rauman-uimahalli"
    ? "https://www.rauma.fi/kulttuuri-ja-vapaa-aika/liikunta/karin-kampuksen-uimahalli/"
    : undefined;
}
export function parseRaumaPool(html, source, id) {
  if (!raumaPoolUrl(id)) throw new Error(`Not a Rauma pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.", "Rauma swim exit rule");
  requireText(lines, "Lipunmyynti päättyy tuntia ennen sulkemisaikaa.", "Rauma entry cutoff");
  const week = parseWeekdayLines(lines, "Rauma hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = entryFrom(week, 60);
  requireText(lines, "23.12. klo 10-16", "Rauma 23.12");
  requireText(lines, "24.-26.12. suljettu", "Rauma 24-26.12");
  requireText(lines, "31.12. klo 8-16", "Rauma 31.12");
  requireText(lines, "1.1. suljettu", "Rauma 1.1");
  requireText(lines, "6.1. klo 10-18", "Rauma 6.1");
  requireText(lines, "8.1. klo 8-14", "Rauma 8.1");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-31");
  checkWeekday("ke", "2027-01-06");
  checkWeekday("pe", "2027-01-08");
  const swimDated = new Map();
  swimDated.set("2026-12-23", [{ start: 600, end: 930 }]);
  swimDated.set("2026-12-24", []);
  swimDated.set("2026-12-25", []);
  swimDated.set("2026-12-26", []);
  swimDated.set("2026-12-31", [{ start: 480, end: 930 }]);
  swimDated.set("2027-01-01", []);
  swimDated.set("2027-01-06", [{ start: 600, end: 1050 }]);
  swimDated.set("2027-01-08", [{ start: 480, end: 810 }]);
  const entryDated = new Map();
  entryDated.set("2026-12-23", [{ start: 600, end: 900 }]);
  entryDated.set("2026-12-24", []);
  entryDated.set("2026-12-25", []);
  entryDated.set("2026-12-26", []);
  entryDated.set("2026-12-31", [{ start: 480, end: 900 }]);
  entryDated.set("2027-01-01", []);
  entryDated.set("2027-01-06", [{ start: 600, end: 1020 }]);
  entryDated.set("2027-01-08", [{ start: 480, end: 780 }]);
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
// Week 28.9.2026–30.4.2027; pool −30, showers −15, ticket sales end −60.
// The week/exception line wordings below reproduce the 2026-12-08 research
// notes, not byte-exact page text — Lenovo must confirm the raw HTML and
// the exact hours-page URL (the site also serves http://www.virkku.fi/).
// No Christmas hours published as of 2026-12-08.
export function virkkuPoolUrl(id) {
  return id === "fi-virkistysuimala-virkku"
    ? "https://www.virkku.fi/"
    : undefined;
}
export function parseVirkkuPool(html, source, id) {
  if (!virkkuPoolUrl(id)) throw new Error(`Not a Virkku pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Allasosasto suljetaan 30 minuuttia ennen sulkemisaikaa.", "Virkku swim exit rule");
  requireText(lines, "Lipunmyynti päättyy tuntia ennen sulkemisaikaa.", "Virkku entry cutoff");
  requireText(lines, "käyttövesiputkiston saneeraustyön vuoksi", "Virkku renovation closure");
  requireText(lines, "17.12.", "Virkku 17.12");
  requireText(lines, "18.12.", "Virkku 18.12");
  const week = parseWeekdayLines(lines, "Virkku hours");
  const swimWeek = week.map(slots => applyOffset(slots, -30));
  const entryWeek = entryFrom(week, 60);
  checkWeekday("to", "2026-12-17");
  checkWeekday("pe", "2026-12-18");
  const dated = new Map();
  dated.set("2026-12-17", []);
  dated.set("2026-12-18", []);
  const exceptions = [
    ...exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim"),
    ...exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "entry"),
  ];
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source),
    hoursEntry("Lipunmyynti", "entry", entryWeek, editionStart, editionUntil, source),
  ];
  return { hours, exceptions };
}

// --- Teuva: teuva.fi …/uimahalli-ja-kuntosali/
// Week (verbatim page line, 2026-12-08): "Ti–Pe: klo 13–15 Eläk./aik./
// sop.as. uintivuoro, klo 15–20 Yleinen uintiaika; La: klo 11–17 Yleinen
// uintiaika". The 13–15 session is seniors/adults/contract only, so the
// public swim week is Tue–Fri 15–20, Sat 11–17, Mon/Sun closed. Pool −30.
// The Wednesday conflict is RESOLVED in round 3: the table showing Wed
// 13–17:30 is the gym table (under "Kuntosalin aukioloajat"), not the pool.
// Dated records come from the Christmas image transcription
// (tests/fixtures/teuva-christmas-2026.txt, read visually 2026-12-08);
// the test verifies them against that file. The parser requires the image
// header on the page so a removed Christmas notice throws.
export function teuvaPoolUrl(id) {
  return id === "fi-teuvan-uimahalli"
    ? "https://teuva.fi/vapaa-aika-ja-matkailu/uimahalli-ja-kuntosali/"
    : undefined;
}
export function parseTeuvaPool(html, source, id) {
  if (!teuvaPoolUrl(id)) throw new Error(`Not a Teuva pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Allastilat suljetaan 30 min ennen sulkemisaikaa.", "Teuva swim exit rule");
  requireText(lines, "Joulukuu ja tammikuun alun poikkeavat aukioloajat", "Teuva Christmas header");
  const joined = lines.join(" ");
  const weekMatch = /ti[–—−-]pe:\s*klo\s+13\s*[–—−-]\s*15[^;]*?klo\s+15\s*[–—−-]\s*20\s+yleinen uintiaika/iu.exec(joined);
  if (!weekMatch) throw new Error("Teuva week not found");
  const satMatch = /la:\s*klo\s+11\s*[–—−-]\s*17\s+yleinen uintiaika/iu.exec(joined);
  if (!satMatch) throw new Error("Teuva Saturday not found");
  if (!/ma:\s*suljettu/iu.test(joined) || !/su:\s*suljettu/iu.test(joined)) throw new Error("Teuva Monday/Sunday closure not found");
  const publicSlot = [{ start: 900, end: 1170 }];
  const week = [[], publicSlot, publicSlot, publicSlot, publicSlot, [{ start: 660, end: 990 }], []];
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
// Week; ticket −60, pool −30. The 5.1 conflict is resolved for the venue
// page: 5.1 loppiaisaatto 7:45–16:00 (the central hours page says 7:45–18:00
// — the venue page wins). Round 2 recorded the venue URL as the
// liikkuvaraahe.jict.fi mirror; Lenovo must confirm which host serves the
// live page. The venue page's exception list has errors outside the window
// (5.5 Ascension eve wrong) — nothing beyond 6.1 is encoded. The
// week/exception line wordings below reproduce the 2026-12-08 research
// notes, not byte-exact page text — Lenovo must confirm the raw HTML.
export function raahePoolUrl(id) {
  return id === "fi-kuntokeidas-vesipekka"
    ? "https://www.liikkuvaraahe.fi/kuntokeidas-vesipekka/kuntokeidas-vesipekka"
    : undefined;
}
export function parseRaahePool(html, source, id) {
  if (!raahePoolUrl(id)) throw new Error(`Not a Raahe pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireText(lines, "Poikkeusaukioloajat kaudella 2026", "Raahe exceptions heading");
  requireText(lines, "loppiaisaatto", "Raahe 5.1 eve");
  requireText(lines, "Uintiaika päättyy 30 minuuttia ennen sulkemisaikaa.", "Raahe swim exit rule");
  requireText(lines, "Lipunmyynti päättyy tuntia ennen sulkemisaikaa.", "Raahe entry cutoff");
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
// Spa week; no pool-early-close rule was found on the page, so the spa
// hours are encoded as printed — Lenovo must confirm whether they are hall
// or swim hours. The 1.1 and 6.1 records are a DERIVATION from the stated
// rule "On public holidays, the spa follows Sunday opening hours", not
// dated listings — flagged in README. 31.12 has no specific exception
// listed and is emitted as unconfirmed. The week/Christmas line wordings
// below reproduce the 2026-12-08 research notes, not byte-exact page text.
export function kunnonpaikkaPoolUrl(id) {
  return id === "fi-kylpylahotelli-kunnonpaikka"
    ? "https://kunnonpaikka.com/info/aukioloajat/"
    : undefined;
}
export function parseKunnonpaikkaPool(html, source, id) {
  if (!kunnonpaikkaPoolUrl(id)) throw new Error(`Not a Kunnonpaikka pool: ${id}`);
  assertEdition(source);
  const lines = mainLines(html);
  requireEither(lines, [
    "On public holidays, the spa follows Sunday opening hours",
    "Pyhäpäivinä kylpylä on auki sunnuntain aukioloajoin",
  ], "Kunnonpaikka public-holiday rule");
  requireText(lines, "23.12. klo 7-20.30", "Kunnonpaikka 23.12");
  requireText(lines, "24.12. klo 8-17.30", "Kunnonpaikka 24.12");
  requireText(lines, "25.12. klo 8-19.30", "Kunnonpaikka 25.12");
  requireText(lines, "26.12. klo 8-19.30", "Kunnonpaikka 26.12");
  const week = parseWeekdayLines(lines, "Kunnonpaikka hours");
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-24");
  checkWeekday("pe", "2026-12-25");
  checkWeekday("la", "2026-12-26");
  checkWeekday("pe", "2027-01-01");
  checkWeekday("ke", "2027-01-06");
  const dated = new Map();
  dated.set("2026-12-23", [{ start: 420, end: 1230 }]);
  dated.set("2026-12-24", [{ start: 480, end: 1050 }]);
  dated.set("2026-12-25", [{ start: 480, end: 1170 }]);
  dated.set("2026-12-26", [{ start: 480, end: 1170 }]);
  dated.set("2027-01-01", [{ start: 480, end: 1170 }]);
  dated.set("2027-01-06", [{ start: 480, end: 1170 }]);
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
  "Uimahallien aukiolo joulun ja uuden vuoden aikaan",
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
  requireText(lines, "Poikkeusaukioloaikoja: su 6.12. itsenäisyyspäivänä suljettu, joulun aikaan ke-pe 23.-25.12. suljettu, uutena vuotena to 31.12. ja pe 1.1. suljettu, loppiaisena 6.1. suljettu.", "VesiVelho exceptions");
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
