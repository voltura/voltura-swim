// Kotka Karhula + Raseborg Tammisaari adapters (Finland cycle 2,
// 2026-12-12). Katariina lives in finnish-pool-hours-r2.mjs
// (parseKatariinaPool, verified OK on Codex's Lenovo raw capture
// 2026-12-12) and is wired beside these in
// finnish-pool-hours-registry.mjs.
//
// Karhula: kotka.fi hall page. Lenovo capture confirmed raw h1
// "Karhulan uimahalli" and the autumn weekly line exactly as anchored
// below (after block spacing). Swim ends 30 min before hall close
// ("uintiaika päättyy 30 min ennen uimahallin sulkeutumista").
// Entry is NOT encoded: the kassa opening time is never printed and
// the wristband early-entry rule is partial, so the entry model is
// still undecided (worker-d-decisions-r21.md #7) — swim only, entry
// unconfirmed. 1.1 and 6.1 are UNCONFIRMED: the live
// hyvinvointia.kymenhva.fi text FAILED the 1 Jan closure check on
// 2026-12-12, so parseKarhulaR5's two-source 1.1 closure must not be
// wired; nothing here copies Katariina's dates across either.
// Edition window 2026-12-08 -> 2027-01-31, as Katariina.
//
// Tammisaari: canonical raseborg.fi hall page, h1 "Uimahalli", weekly
// table under the typo heading "Uimahallin aukiolojat" (sic, anchored
// as printed). Printed hall hours; swim = close -15 ("Altaat
// suljetaan ... klo 20.45 (ma-pe) ja klo 17.45 (la-su)"), entry =
// close -60 ("Kassa ja uimahallin portti suljetaan tuntia ennen").
// Capped through 2027-02-28 (worker-c-1117-r1 conditional, lifted
// worker-d-1117-r2): the exception table runs 2.11.2026-18.6.2027
// and jumps 6.1 -> 25.3 with no February row (February 2027 has no
// FI public holiday; every February date checked against the
// standing week), so the week is claimed through February only.
// March/spring stays unclaimed: the Easter rows conflict FI vs SV
// ("Pitkäperjantai 26.3 Suljettu" overlaps "26-29.3 Avoinna klo
// 11.00-18.00"). requireRows pins both tables as exact row sets
// (full tables enumerated from the official page 2026-12-12, crawl
// 08:29 UTC): any added row — including a February exception row —
// or any missing/changed row throws fail-closed and names the row,
// so a February change can never be silently absorbed into the
// standing week. Last-good seed is retained verbatim on a throw.
// The catalogue seed still caps 2027-01-06; coordinator extends
// swim+entry validTo to 2027-02-28 in the same change (seed-only
// would be shortened back, adapter-only would extend on refresh).
// Renovation milestones fall in February (WC by 1.2, other spaces
// 16.2 per procurement, worker-a-tammisaari-r1): expect page
// updates then; a table change throws for review instead of
// publishing stale February hours.
import { load } from "cheerio";
import {
  editionStart, editionUntil, finHolidayDays, assertEdition,
  parseInterval, hoursEntry, mainLines, requireText, checkWeekday,
  exceptionListForKind, applyOffset, normalized,
} from "./finnish-pool-hours-shared.mjs";

const clean = value => normalized(value).replace(/\s*[–−-]\s*/gu, "-");
// "23.12. Avoinna" vs "23.12 Avoinna": drop a date-final dot only.
const rowKey = value => clean(value).replace(/(\d)\.(?=\s|$)/gu, "$1");

function singleH1($, expected, what) {
  const heads = $("h1").toArray().map(el => normalized($(el).text()));
  if (heads.length !== 1 || heads[0] !== expected) {
    throw new Error(`${what}: unexpected h1 ${JSON.stringify(heads)}`);
  }
}

// --------------------------------------------------------------- Karhula
export const karhulaPoolUrl = id => id === "fi-karhulan-uimahalli"
  ? "https://www.kotka.fi/vapaa-aika/liikunta/uimahallit/karhulan-uimahalli/"
  : undefined;

const karhulaWeekLine = "Syksyn aukioloajat 24.8. alkaen: Ma klo 12-20 Ti klo 6.30-21 Ke klo 6.30-20 To ja pe klo 6.30-21 La ja su klo 9-16";

export function parseKarhulaPool(html, source, id) {
  if (!karhulaPoolUrl(id)) throw new Error(`Not a Karhula pool: ${id}`);
  assertEdition(source);
  singleH1(load(html), "Karhulan uimahalli", "Karhula");
  const lines = mainLines(html);
  requireText(lines, karhulaWeekLine, "Karhula week line");
  requireText(lines, "Pyhäsulkua edeltävänä aattona liikuntapaikat suljetaan klo 18.00.", "Karhula eve rule");
  requireText(lines, "uintiaika päättyy 30 min ennen uimahallin sulkeutumista.", "Karhula swim exit rule");
  requireText(lines, "6.12. Suljettu (Itsenäisyyspäivä)", "Karhula 6.12");
  if (!lines.some(line => /24\.12\.\s*[-–]\s*26\.12\.\s*Suljettu \(Joulu\)/u.test(line))) {
    throw new Error("Finnish timetable changed: Karhula 24-26.12 closure");
  }
  // Ma / Ti / Ke / To+pe / La+su hall intervals, in printed order.
  const intervals = [...karhulaWeekLine.matchAll(/klo (\d{1,2}(?:\.\d{2})?-\d{1,2}(?:\.\d{2})?)/gu)]
    .map(match => parseInterval(match[1]));
  if (intervals.length !== 5) throw new Error("Karhula week line shape changed");
  const hall = [intervals[0], intervals[1], intervals[2], intervals[3], intervals[3], intervals[4], intervals[4]];
  const swimWeek = hall.map(slot => applyOffset([slot], -30));
  const dated = new Map();
  dated.set("2026-12-06", []);
  // Eve rule: 23.12 (Wed) and 31.12 (Thu) hall closes 18:00, swim -30.
  checkWeekday("ke", "2026-12-23");
  checkWeekday("to", "2026-12-31");
  dated.set("2026-12-23", [{ start: hall[2].start, end: 18 * 60 - 30 }]);
  dated.set("2026-12-24", []);
  dated.set("2026-12-25", []);
  dated.set("2026-12-26", []); // closed at Karhula, open at Katariina
  dated.set("2026-12-31", [{ start: hall[3].start, end: 18 * 60 - 30 }]);
  // 2027-01-01 and 2027-01-06 deliberately absent: emitted unconfirmed
  // by exceptionListForKind, never guessed closed or normal.
  const exceptions = exceptionListForKind(dated, finHolidayDays, editionStart, editionUntil, "swim");
  const hours = [hoursEntry("Yleisöuinti", "swim", swimWeek, editionStart, editionUntil, source)];
  return { hours, exceptions };
}

// ------------------------------------------------------------ Tammisaari
export const tammisaariPoolUrl = id => id === "fi-tammisaaren-uimahalli"
  ? "https://www.raseborg.fi/fi/liikunta-ja-ulkoilu/uimahalli/"
  : undefined;

const tammisaariThrough = "2027-02-28";
const tammisaariWeekRows = [
  "Maanantai, torstai klo 06.00-21.00",
  "Tiistai, perjantai klo 08.00-21.00",
  "Keskiviikko klo 09.00-21.00",
  "Lauantai, sunnuntai klo 11.00-18.00",
];
// Every exception row in the printed table. Rows outside the
// 2026-12-12..2027-02-28 window (past November/December rows, spring
// rows incl. the conflicting Easter pair) are allow-listed only so
// their printed form is pinned; they never produce hours. There is
// deliberately no February row in this list: one appearing on the
// page is unlisted and throws.
const tammisaariExceptionRows = [
  "Perjantai 20.11. Avoinna klo 08.00-16.00",
  "Itsenäisyyspäivän aatto 5.12. Avoinna klo 11.00-16.00",
  "Itsenäisyyspäivä 6.12. Suljettu",
  "Jouluaaton aatto 23.12. Avoinna klo 09.00-16.00",
  "Jouluaatto, joulupäivä ja tapaninpäivä 24-26.12. Suljettu",
  "Uudenvuoden aatto 31.12. Avoinna klo 06.00-16.00",
  "Uudenvuodenpäivä 1.1. Suljettu",
  "Loppiainen 6.1. Avoinna klo 11.00-18.00",
  "Kiirastorstai 25.3 Avoinna klo 06.00-18.00",
  "Pitkäperjantai 26.3 Suljettu",
  "Pääsiäislauantai, pääsiäispäivä ja toinen pääsiäispäivä 26-29.3 Avoinna klo 11.00-18.00",
  "Vappuaatto 30.4. Avoinna klo 06.00-16.00",
  "Vappupäivä 1.5. Suljettu",
  "Helatorstai 14.5. Avoinna klo 11.00-18.00",
  "Viikonloppu 12-13.6 Suljettu",
  "Perjantai 18.6. Avoinna klo 08.00-16.00",
];

function tableRows($, marker, what) {
  const tables = $("table").toArray().filter(table =>
    clean($(table).text()).includes(marker));
  if (tables.length !== 1) throw new Error(`Tammisaari: ${what} table not found exactly once`);
  return $(tables[0]).find("tr").toArray()
    .map(tr => $(tr).find("th, td").toArray().map(td => clean($(td).text())).join(" "))
    .filter(Boolean);
}

function requireRows(rows, allowed, what) {
  const allowedKeys = new Set(allowed.map(rowKey));
  for (const row of rows) {
    if (!allowedKeys.has(rowKey(row))) {
      throw new Error(`Tammisaari: unlisted ${what} row ${JSON.stringify(row.slice(0, 120))}`);
    }
  }
  const present = new Set(rows.map(rowKey));
  for (const row of allowed) {
    if (!present.has(rowKey(row))) throw new Error(`Tammisaari: missing ${what} row ${JSON.stringify(row)}`);
  }
}

export function parseTammisaariPool(html, source, id) {
  const url = tammisaariPoolUrl(id);
  if (!url) throw new Error(`Not a Tammisaari pool: ${id}`);
  assertEdition(source, tammisaariThrough);
  const $ = load(html);
  const canonical = $('link[rel="canonical"]');
  if (canonical.length !== 1 || canonical.attr("href") !== url) {
    throw new Error("Tammisaari: canonical URL changed");
  }
  singleH1($, "Uimahalli", "Tammisaari");
  const lines = mainLines(html);
  requireText(lines, "Uimahallin aukiolojat", "Tammisaari typo heading");
  requireText(lines, "Uimahallin ja palloiluhallin kuntosalin poikkeavat aukioloajat 2.11.2026-18.6.2027",
    "Tammisaari exception heading");
  requireText(lines, "Kassa ja uimahallin portti suljetaan tuntia ennen uimahallin sulkemista.",
    "Tammisaari entry cutoff");
  requireText(lines, "Altaat suljetaan, ja niistä tulee poistua viimeistään klo 20.45 (ma–pe) ja klo 17.45 (la–su).",
    "Tammisaari pool cutoff");
  requireRows(tableRows($, "Maanantai, torstai", "weekly"), tammisaariWeekRows, "weekly");
  requireRows(tableRows($, "Jouluaaton aatto 23.12", "exception"), tammisaariExceptionRows, "exception");

  const hall = ["6-21", "8-21", "9-21", "6-21", "8-21", "11-18", "11-18"]
    .map(range => [parseInterval(range)]);
  const swimWeek = hall.map(slots => applyOffset(slots, -15));
  const entryWeek = hall.map(slots => applyOffset(slots, -60));
  // Each holiday date checked individually (weekdays verified
  // 2026-12-12): 23.12 Wed 09-16, 24-26.12 closed, 31.12 Thu 06-16,
  // 1.1 closed, 6.1 Wed 11-18 (weekend pattern, not Wed 09-21).
  const changes = [
    ["2026-12-23", "9-16"], ["2026-12-24", null], ["2026-12-25", null],
    ["2026-12-26", null], ["2026-12-31", "6-16"], ["2027-01-01", null],
    ["2027-01-06", "11-18"],
  ];
  const exceptions = changes.flatMap(([date, range]) => [
    { from: date, to: date, kind: "swim", intervals: range ? applyOffset([parseInterval(range)], -15) : [] },
    { from: date, to: date, kind: "entry", intervals: range ? applyOffset([parseInterval(range)], -60) : [] },
  ]);
  const hours = [
    hoursEntry("Yleisöuinti", "swim", swimWeek, "2026-12-12", tammisaariThrough, source),
    hoursEntry("Sisäänpääsy", "entry", entryWeek, "2026-12-12", tammisaariThrough, source),
  ];
  return { hours, exceptions };
}
