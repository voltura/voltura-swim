// Danish gap-fill pool-hour adapters (2nd batch, 2026-12-08/09) — 10 of 13 venues WIRED 2026-12-09 (see Status below).
// Status: 10 of 13 venues WIRED into scripts/prepare-nordic-catalogue.mjs
// via scripts/danish-pool-hours-registry.mjs (Ørestad is date-gated to
// 14 Dec 2026; Hasle Vandland and Borup have no catalogue entry). Live
// raw-HTML validation on the Lenovo publisher is still outstanding.
// The parsers below follow the strict, fail-closed contract of
// scripts/danish-municipal-pool-hours.mjs (Sønderborg/Esbjerg/Hjørring/
// Viborg), scripts/copenhagen-pool.mjs, scripts/odense-pool.mjs and
// scripts/nordic-public-hours.mjs (parseAarhusPool): exactly one
// timetable block, a complete 7-day week (or an explicitly reviewed
// closed-day rule), dated exceptions only from the page, and a dated
// edition window. Their HTML selectors were corrected 2026-12-09 against
// live raw HTML fetched on the build VM (see
// ../raw-html-validation-2026-12-09/denmark.md: 24/25 parsers PASS). Each
// parser must still be run against live HTML on Lenovo before relying on
// the wired venues in production. A changed page must throw, never
// publish wrong hours.
//
// Edition window (unless a parser states otherwise): 2026-12-08 →
// 2027-01-31. Re-review before 2027-01-31.
//
// Resilience: parsers throw per venue only. The batch runner
// refreshDanishGapfillPools() runs every venue through
// tryNordicSource (scripts/nordic-source-resilience.mjs): one venue's
// fetch/parse failure is logged and the batch continues, the prior
// section is kept verbatim with its old checkedAt, and
// there is no percentage threshold: the runner returns whatever
// refreshed, failed venues keep their prior sections. checkedAt
// is stamped on success
// only, never on failure — the app's 3-hour freshness rule
// (src/availability.ts:6 staleMs) depends on that.
//
// Pool facts, contacts, amenities and spa details are NOT returned
// here. Those go via the reviewed seed (applyReviewedSections in
// scripts/prepare-nordic-catalogue.mjs). Do not mix the two paths
// without a source-precedence rule. Spa venues (Alsik, Kurbad
// Limfjorden) return spa-pool hours labelled as such; the wiring must
// confirm the section/kind mapping for spa hours before use — do not
// present spa bathing as lap swimming.
//
// Known conflicts found while researching (seed facts, NOT adapter
// decisions — do not publish one side as fact):
// - Erritsø water temp: 27.5 °C (main pool page) vs 26.5 °C ("Generelt"
//   page) on the operator's own site.
// - Fredericia 25 m pool depth: 2.1 m vs 1.8 m (ficness subsite);
//   diving pool depth: 4.1 m vs "from 4.5 m" (ficness).
import { load } from "cheerio";
import { fetchNordicSource, tryNordicSource } from "./nordic-source-resilience.mjs";

const editionStart = "2026-12-08";
const editionUntil = "2027-01-31";
const dkWeekdays = ["mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag"];
const dkWeekdaysPlural = ["mandage", "tirsdage", "onsdage", "torsdage", "fredage", "lørdage", "søndage"];
const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));
const weekdayOf = iso => (new Date(iso + "T00:00:00Z").getUTCDay() + 6) % 7;

function assertEdition(source, start = editionStart, until = editionUntil) {
  const today = dateIn(source, "Europe/Copenhagen");
  if (today < start || today > until) throw new Error("Danish gap-fill timetable needs review for the next edition");
}

function interval(value) {
  const match = /^(\d{1,2})(?:[.:](\d{2}))?\s*[-–]\s*(\d{1,2})(?:[.:](\d{2}))?$/u.exec(normalized(value));
  if (!match) throw new Error(`Unrecognised Danish swim interval: ${value}`);
  const [, sh, sm = "00", eh, em = "00"] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid Danish swim interval");
  return { start, end };
}

const regularHours = (label, kind, week, validFrom, validTo, source) => ({ label, kind, week, validFrom, validTo, source, notes: [] });
const closedDay = day => ({ from: day, to: day, kind: "swim", intervals: [] });

// Merge overlapping/adjacent intervals per day (Strib union). Input
// slots are {start,end} (notes/restricted flags are dropped by the
// union — the union is plain public swim time).
function mergeSlots(slots) {
  const sorted = [...slots].sort((a, b) => a.start - b.start);
  const merged = [];
  for (const slot of sorted) {
    const last = merged.at(-1);
    if (last && slot.start <= last.end) last.end = Math.max(last.end, slot.end);
    else merged.push({ start: slot.start, end: slot.end });
  }
  return merged;
}

// Main text of the page: <main> when present, otherwise the whole body
// (WordPress/Umbraco/Drupal pages vary; the content checks below are
// what make this strict, not the container).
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

// First <table> after a heading element (h1–h4) whose normalized text
// is exactly `heading`. Throws unless exactly one such heading exists
// and a table follows it. The table may sit inside a following <div>
// (Drupal/Elementor nesting), not as a direct sibling — so both the
// siblings and their descendants are searched. Images/paragraphs
// between heading and table are tolerated; a missing or moved table
// throws.
function firstTableAfterHeading($, heading) {
  const headings = $("body h1, body h2, body h3, body h4").filter((_, node) => normalized($(node).text()) === heading);
  if (headings.length !== 1) throw new Error(`Danish timetable changed: heading "${heading}" not found exactly once`);
  const table = $(headings[0]).nextAll().find("table").add($(headings[0]).nextAll("table")).first();
  if (!table.length) throw new Error(`Danish timetable changed: no table after "${heading}"`);
  return table;
}

// Parse a 7-row weekday table (first cell = weekday, second cell =
// intervals). `parseCell(value, dayIndex)` returns the day's slots.
// Rows must appear in Monday→Sunday order with no duplicates.
function parseWeekdayTable($, table, parseCell) {
  const rows = $(table).find("tr").toArray();
  if (rows.length !== 7) throw new Error("Danish timetable changed: expected 7 weekday rows");
  const week = Array(7).fill(null);
  rows.forEach((row, index) => {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Danish timetable changed: unexpected hours row");
    if (normalized($(cells[0]).text()).toLowerCase() !== dkWeekdays[index]) {
      throw new Error(`Danish timetable changed: expected ${dkWeekdays[index]} row`);
    }
    week[index] = parseCell(normalized($(cells[1]).text()), index);
  });
  if (week.includes(null)) throw new Error("Danish timetable is incomplete");
  return week;
}

// ---------------------------------------------------------------- Durup
// Durup Idræts- & Svømmehal, Idrætsvej 15, 7870 Roslev.
// Source: https://durup-hallen.dk/svommehal (operator, fetched
// 2026-12-08/09). Hours live on the page under the "Åbningstider"
// heading; Friday is NOT listed — the hall is closed Fridays.
// The page's facilities text mentions "lørdag" (small-basin Saturday
// temperature), so the parser scopes to the "Åbningstider" section
// instead of scanning the whole page for weekday paragraphs.
// Note on the page (not datable, no exceptions invented): "Der kan
// være ændrede åbningstider i forbindelse med skoleferier og
// helligdage." A conflicting 30-trip listing (odendo.dk) shows
// different hours — stale; the operator page wins.
export const durupPoolUrl = id => id === "dk-durup-svoemmehal" ? "https://durup-hallen.dk/svommehal" : undefined;

export function parseDurupPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-durup-svoemmehal") throw new Error("Not a Durup pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!pageText($).toLowerCase().includes("durup")) throw new Error("Missing Durup timetable page");
  const heading = exactlyOneHeading($, "Åbningstider");
  // The hours <p>s sit in sibling Preview_row <div>s, not next to the
  // heading, and price <p>s follow the school-holiday note before the
  // next heading — so the walk stops at the note, and any weekday line
  // after it throws instead of being silently ignored.
  const paras = elementsAfterHeading($, heading, ["p"]);
  const lines = [];
  let noteSeen = false;
  for (const node of paras) {
    for (const raw of $(node).text().split("\n").map(normalized).filter(Boolean)) {
      if (raw === "Bemærk: Der kan være ændrede åbningstider i forbindelse med skoleferier og helligdage.") {
        noteSeen = true;
        continue;
      }
      if (noteSeen) {
        if (dkWeekdays.some(day => raw.toLowerCase().startsWith(day))) {
          throw new Error("Durup timetable changed: hours line after the school-holiday note");
        }
        continue;
      }
      lines.push(raw);
    }
  }
  if (!noteSeen) throw new Error("Durup school-holiday note needs review");
  const week = Array(7).fill(null);
  for (const raw of lines) {
    const match = /^([\p{L}]+(?:\s*[-–]\s*[\p{L}]+)?)\s*[:\-–]?\s*(.+)$/u.exec(raw);
    if (!match) throw new Error(`Durup timetable changed: ${raw}`);
    const [, daysPart, value] = match;
    const dayNames = [...daysPart.toLowerCase().matchAll(/[\p{L}]+/gu)].map(([word]) => word);
    const indexes = dayNames.map(word => dkWeekdays.indexOf(word));
    if (indexes.some(index => index < 0)) throw new Error(`Unknown Danish weekday: ${raw}`);
    const days = indexes.length === 2 && /[-–]/u.test(daysPart)
      ? dkWeekdays.slice(indexes[0], indexes[1] + 1).map(label => dkWeekdays.indexOf(label)) : indexes;
    const slots = /lukket/iu.test(value) ? [] : value.split(/\s+og\s+|\s*\+\s*/u).map(interval);
    if (!days.length || (!slots.length && !/lukket/iu.test(value))) throw new Error(`Unexpected Durup swim hours: ${raw}`);
    for (const index of days) {
      if (week[index] !== null) throw new Error("Duplicate Durup weekday");
      week[index] = slots;
    }
  }
  // Friday is not listed on the operator page: a missing Friday line is
  // treated as closed, a Friday line with hours throws — it would
  // contradict the reviewed fact.
  if (week[4] === null) week[4] = [];
  else if (week[4].length > 0) throw new Error("Danish timetable changed: fredag is closed in the reviewed timetable but the page now lists hours");
  if (week.includes(null)) throw new Error("Durup timetable is incomplete");
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

// --------------------------------------------------------------- Erritsø
// Erritsø Idrætscenter, Krogsagervej 40, 7000 Fredericia.
// Source: https://eic.dk/svoemmehal-aabningstider/ (operator, fetched
// 2026-12-08/09). The page is a dedicated hours page: a weekday
// heading line followed by its time line(s). Monday and Saturday are
// NOT listed — the hall is closed those days. Wednesday 18:30–20:30
// and Friday 10:00–12:00 are "ikke for børn under 15 år" (no children
// under 15). The parser scans the text after the "Åbningstider OFF.
// SVØMNING" anchor and requires the token sequence to match the
// reviewed week exactly; any other time on the page throws.
export const erritsoePoolUrl = id => id === "dk-erritsoe-idraetscenter" ? "https://eic.dk/svoemmehal-aabningstider/" : undefined;

export function parseErritsoePool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-erritsoe-idraetscenter") throw new Error("Not an Erritsø pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!pageText($).toLowerCase().includes("erritsø")) throw new Error("Missing Erritsø timetable page");
  const heading = exactlyOneHeading($, "Åbningstider OFF. SVØMNING");
  // The timetable is one <p> per day in the Elementor text-editor
  // widget after the heading (<strong>DAY</strong> + time line(s)).
  // The old token scan over the whole page text broke on the JSON-LD
  // block and footer, so the parse is scoped to this widget — a
  // document-order walk would also pick up footer <p>s, which sit
  // before the next heading.
  const widget = $(heading).closest(".elementor-widget").nextAll(".elementor-widget-text-editor").first();
  if (!widget.length) throw new Error("Erritsø timetable changed: hours widget not found");
  const paras = widget.find("p").toArray();
  const week = Array(7).fill(null);
  let intervalCount = 0;
  for (const node of paras) {
    const lines = $(node).text().split("\n").map(normalized).filter(Boolean);
    const dayIndex = dkWeekdays.indexOf(lines[0]?.toLowerCase() ?? "");
    if (dayIndex < 0) throw new Error(`Erritsø timetable changed: ${lines[0] ?? ""}`);
    if (week[dayIndex] !== null) throw new Error("Duplicate Erritsø weekday");
    week[dayIndex] = [];
    for (const raw of lines.slice(1)) {
      const match = /^(\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2})(\s*\(ikke for børn under 15 år\))?$/u.exec(raw);
      if (!match) throw new Error(`Erritsø timetable changed: ${raw}`);
      intervalCount += 1;
      week[dayIndex].push({
        ...interval(match[1]),
        ...(match[2] ? { restricted: true, note: "Ingen børn under 15 år" } : {}),
      });
    }
    if (!week[dayIndex].length) throw new Error(`Erritsø timetable changed: no hours for ${dkWeekdays[dayIndex]}`);
  }
  // Monday and Saturday are not listed: missing = closed, hours = throw.
  // This check runs before the interval count so a Monday line with
  // hours is reported as the contradiction it is, not as a count error.
  for (const index of [0, 5]) {
    if (week[index] === null) week[index] = [];
    else if (week[index].length > 0) throw new Error("Danish timetable changed: Erritsø is closed that day in the reviewed timetable but the page now lists hours");
  }
  if (intervalCount !== 6) throw new Error("Erritsø timetable changed: unexpected number of swim times");
  if (week.includes(null)) throw new Error("Erritsø timetable is incomplete");
  const expected = [
    [], [{ start: 360, end: 480 }], [{ start: 1110, end: 1230, restricted: true, note: "Ingen børn under 15 år" }],
    [{ start: 360, end: 480 }],
    [{ start: 600, end: 720, restricted: true, note: "Ingen børn under 15 år" }, { start: 1110, end: 1200 }],
    [], [{ start: 600, end: 750 }],
  ];
  if (JSON.stringify(week) !== JSON.stringify(expected)) throw new Error("Erritsø timetable does not match the reviewed timetable");
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

// ------------------------------------------------------------ Fredericia
// Fredericia Idrætscenter, Vestre Ringvej 100, 7000 Fredericia.
// Source: https://www.fic.dk/da/aabningstider (operator, fetched
// 2026-12-08/09). One page, one table per facility ("Tropisk
// Badeland", "Svømmehal", "Træningscenter", ...). Only the Svømmehal
// and Tropisk Badeland tables are parsed; the others are ignored.
// Thursday evening in the swim hall is 50 m lanes, adults 15+ only
// (footnote on the page). No Christmas hours are published on this
// page, so no dated exceptions are invented. Pool-fact conflicts
// (25 m depth 2.1 m vs 1.8 m; diving pool 4.1 m vs 4.5 m) are seed
// facts, not adapter decisions. Front page currently says the steam
// bath ("Dampbadet") is temporarily closed — that is a facility
// notice, not hours; the parser does not model it.
export const fredericiaPoolUrl = id => id === "dk-fredericia-idraetscenter" ? "https://www.fic.dk/da/aabningstider" : undefined;

export function parseFredericiaPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-fredericia-idraetscenter") throw new Error("Not a Fredericia pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  const mainText = pageText($);
  if (!mainText.includes("Fredericia Idrætscenter")) throw new Error("Missing Fredericia timetable page");
  const footnote = "*Torsdag aften i svømmehallen er med 50 meter baner, og der er kun adgang for voksne, +15 år.";
  if (!mainText.includes(footnote)) throw new Error("Fredericia Thursday 50 m / 15+ rule needs review");
  const swimWeek = parseWeekdayTable($, firstTableAfterHeading($, "Svømmehal"), (value, dayIndex) => {
    const slots = [];
    for (let token of value.split(/\s+/u).filter(Boolean)) {
      const thursdayEvening = dayIndex === 3 && token.endsWith("*");
      if (thursdayEvening) token = token.slice(0, -1);
      if (!/^\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2}$/u.test(token)) throw new Error(`Unexpected Fredericia swim hours: ${value}`);
      slots.push({
        ...interval(token),
        ...(thursdayEvening ? { restricted: true, note: "50 meter baner, kun adgang for voksne, +15 år" } : {}),
      });
    }
    if (!slots.length) throw new Error("Missing Fredericia swim hours");
    return slots;
  });
  const badelandWeek = parseWeekdayTable($, firstTableAfterHeading($, "Tropisk Badeland"), value => {
    if (!/^\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2}$/u.test(value)) throw new Error(`Unexpected Fredericia Badeland hours: ${value}`);
    return [interval(value)];
  });
  return {
    hours: [
      regularHours("Offentlig svømning", "swim", swimWeek, editionStart, editionUntil, source),
      regularHours("Tropisk Badeland", "swim", badelandWeek, editionStart, editionUntil, source),
    ],
    exceptions: [],
  };
}

// ------------------------------------------------------- Kurbad Limfjorden
// Kurbad Limfjorden, Ved Fjorden 6A, 7600 Struer. Spa-only, NO lap
// pool (large pool 33 °C, lookout pool 33 °C, outdoor spa 35 °C).
// Source: https://kurbadlimfjorden.dk/abningstider/ (operator, fetched
// 2026-12-08/09). Weekday table under "Åbningstider & praktisk
// information"; Monday 19:00–22:00 is "AftenRo, skal forudbestilles"
// (pre-book only). A dated Christmas table ("Åbningstider i julen")
// lists 23 Dec (normal hours), 24 + 25 Dec closed, 26 Dec 10:00–
// 15:00, 31 Dec + 1 Jan closed, and the page states 27–30 Dec are
// open as normal. The "Time slots" section later on the page lists
// overlapping booking slots (e.g. Friday 14:00–19:00 AND 17:00–
// 22:00) — those are booking slots, NOT opening hours, and the
// parser never reads that section. 18+ only (16–17 with an adult);
// Family Sunday welcomes children of all ages with an adult.
// A secondary page (Struer Grand Hotel) shows different hours —
// stale; the operator page wins.
export const kurbadLimfjordenUrl = id => id === "dk-kurbad-limfjorden" ? "https://kurbadlimfjorden.dk/abningstider/" : undefined;

export function parseKurbadLimfjorden(html, source, id) {
  assertEdition(source);
  if (id !== "dk-kurbad-limfjorden") throw new Error("Not a Kurbad Limfjorden pool");
  const $ = load(html);
  const mainText = normalized($("main").text());
  if (!mainText.includes("Kurbad Limfjorden")) throw new Error("Missing Kurbad Limfjorden timetable page");
  const week = parseWeekdayTable($, firstTableAfterHeading($, "Åbningstider & praktisk information"), (value, dayIndex) => {
    const match = /^kl\.\s*(\d{1,2}\.\d{2})\s*[–-]\s*(\d{1,2}\.\d{2})(?:\s*\((AftenRo, skal forudbestilles)\))?$/u.exec(value);
    if (!match) throw new Error(`Unexpected Kurbad Limfjorden hours: ${value}`);
    const [, start, end, note] = match;
    if (note && dayIndex !== 0) throw new Error("Kurbad Limfjorden AftenRo note on an unexpected day");
    return [{ ...interval(`${start}-${end}`), ...(note ? { restricted: true, note } : {}) }];
  });
  const marker = $("main h1, main h2, main h3, main h4, main p").filter((_, node) =>
    normalized($(node).text()) === "Åbningstider i julen" && $(node).children().length === 0);
  if (marker.length !== 1) throw new Error("Danish timetable changed: Kurbad Limfjorden Christmas heading not found exactly once");
  const christmasTable = $(marker[0]).nextAll("table").first();
  if (!christmasTable.length) throw new Error("Danish timetable changed: no Kurbad Limfjorden Christmas table");
  if (!mainText.includes("Fra den 27. til og med onsdag den 30. december har vi åbent som normalt.")) {
    throw new Error("Kurbad Limfjorden 27–30 Dec normal-hours note needs review");
  }
  const christmasRows = $(christmasTable).find("tr").toArray();
  if (christmasRows.length !== 6) throw new Error("Kurbad Limfjorden Christmas timetable changed: expected 6 dated rows");
  const exceptions = [];
  christmasRows.forEach(row => {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Kurbad Limfjorden Christmas timetable changed: unexpected row");
    const dateMatch = /^(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) den (\d{1,2})\. (december|januar)$/iu.exec(normalized($(cells[0]).text()));
    if (!dateMatch) throw new Error(`Unknown Kurbad Limfjorden Christmas date: ${normalized($(cells[0]).text())}`);
    const [, weekday, day, month] = dateMatch;
    const iso = (month.toLowerCase() === "januar" ? "2027-01-" : "2026-12-") + String(day).padStart(2, "0");
    if (dkWeekdays[weekdayOf(iso)] !== weekday.toLowerCase()) throw new Error(`Kurbad Limfjorden Christmas weekday does not match ${iso}`);
    const value = normalized($(cells[1]).text());
    const slots = /^LUKKET$/iu.test(value) ? [] : [interval(value.replace(/^kl\.\s*/u, ""))];
    if (!slots.length && !/^LUKKET$/iu.test(value)) throw new Error(`Missing Kurbad Limfjorden Christmas hours: ${value}`);
    exceptions.push({ from: iso, to: iso, kind: "swim", intervals: slots });
  });
  const expectedDates = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"];
  if (JSON.stringify(exceptions.map(item => item.from)) !== JSON.stringify(expectedDates)) {
    throw new Error("Kurbad Limfjorden Christmas dates need review");
  }
  return { hours: [regularHours("Kurbad Limfjorden", "swim", week, editionStart, editionUntil, source)], exceptions };
}

// ------------------------------------------------------------- KCS Badeland
// KCS Badeland, KulturCenter Skive, Skyttevej 12–14, 7800 Skive.
// Source: https://kcskive.dk/badeland/ (operator, fetched 2026-12-08/09).
// Reopened after a Jul 2026 closure (new water-treatment plant).
// Regular hours are 4 text lines under "Badelands åbningstider:";
// "Søndag og helligdage" means public holidays follow Sunday hours
// (a rule, not dated exceptions — no dated holiday exceptions are
// invented). A dated Christmas list ("Julens åbningstider:") gives
// 23 Dec–1 Jan. Entry is no later than 1 hour before close
// ("Entré til badeland kan senest ske en time før lukketid"), so an
// entry group is returned with close−60. Swimmers are called out
// 20 min before close — a pool-exit rule, not modelled in hours.
// 50 m pool lanes (8) and temp (28 °C) rest on directory listings
// only; the operator page lists "50 meter bassin" with no
// dimensions/temp — do not publish lanes/temp from this adapter.
export const kcsBadelandUrl = id => id === "dk-skive-badeland" ? "https://kcskive.dk/badeland/" : undefined;

const kcsMonth = { december: "2026-12-", januar: "2027-01-" };

export function parseKcsBadeland(html, source, id) {
  assertEdition(source);
  if (id !== "dk-skive-badeland") throw new Error("Not a KCS Badeland pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  const lines = $("main p, main li").toArray()
    .flatMap(node => $(node).text().split("\n")).map(normalized).filter(Boolean);
  const mainText = normalized($("main").text());
  if (!mainText.includes("KCS Badeland")) throw new Error("Missing KCS Badeland timetable page");
  if (!mainText.includes("KCS Badeland & Motion har åbent alle dage hele året rundt.")) {
    throw new Error("KCS Badeland all-year note needs review");
  }
  if (!mainText.includes("Entré til badeland kan senest ske en time før lukketid")) {
    throw new Error("KCS Badeland entry rule needs review");
  }
  const regularAt = lines.indexOf("Badelands åbningstider:");
  if (regularAt < 0) throw new Error("KCS Badeland hours heading not found");
  const week = Array(7).fill(null);
  for (const raw of lines.slice(regularAt + 1, regularAt + 5)) {
    const match = /^(mandag – torsdag|fredag|lørdag|søndag og helligdage) kl\. (\d{2}\.\d{2}) – (\d{2}\.\d{2})$/iu.exec(raw);
    if (!match) throw new Error(`Unexpected KCS Badeland hours: ${raw}`);
    const [, daysPart, start, end] = match;
    const dayNames = [...daysPart.toLowerCase().matchAll(/[\p{L}]+/gu)].map(([word]) => word);
    const indexes = dayNames.map(word => dkWeekdays.indexOf(word)).filter(index => index >= 0);
    if (indexes.length === 2 && /–/u.test(daysPart)) {
      const [first, last] = indexes;
      for (let index = first; index <= last; index += 1) {
        if (week[index] !== null) throw new Error("Duplicate KCS Badeland weekday");
        week[index] = [interval(`${start}-${end}`)];
      }
    } else if (indexes.length === 1) {
      if (week[indexes[0]] !== null) throw new Error("Duplicate KCS Badeland weekday");
      week[indexes[0]] = [interval(`${start}-${end}`)];
    } else throw new Error(`Unexpected KCS Badeland weekday: ${raw}`);
  }
  if (week.includes(null)) throw new Error("KCS Badeland timetable is incomplete");
  const christmasAt = lines.indexOf("Julens åbningstider:");
  if (christmasAt < 0) throw new Error("KCS Badeland Christmas heading not found");
  const allYearAt = lines.indexOf("KCS Badeland & Motion har åbent alle dage hele året rundt.");
  if (allYearAt < 0 || allYearAt <= christmasAt) throw new Error("KCS Badeland Christmas section needs review");
  const christmasLines = lines.slice(christmasAt + 1, allYearAt);
  if (christmasLines.length !== 10) throw new Error("KCS Badeland Christmas timetable changed: expected 10 dated lines");
  const holidaySlots = new Map();
  for (const raw of christmasLines) {
    const match = /^(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) (\d{1,2})\. (december|januar) (\d{2}\.\d{2})\s*[-–]\s*(\d{2}\.\d{2})$/iu.exec(raw);
    if (!match) throw new Error(`Unknown KCS Badeland Christmas hours: ${raw}`);
    const [, weekday, day, month, start, end] = match;
    const iso = kcsMonth[month.toLowerCase()] + String(day).padStart(2, "0");
    if (dkWeekdays[weekdayOf(iso)] !== weekday.toLowerCase()) throw new Error(`KCS Badeland Christmas weekday does not match ${iso}`);
    if (holidaySlots.has(iso)) throw new Error("Duplicate KCS Badeland Christmas date");
    holidaySlots.set(iso, [interval(`${start}-${end}`)]);
  }
  const expectedDates = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-27", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31", "2027-01-01"];
  if (JSON.stringify([...holidaySlots.keys()]) !== JSON.stringify(expectedDates)) {
    throw new Error("KCS Badeland Christmas dates need review");
  }
  const entryWeek = week.map(slots => slots.map(({ start, end }) => ({ start, end: end - 60 })).filter(slot => slot.start < slot.end));
  const exceptions = [...holidaySlots].flatMap(([day, slots]) => [
    { from: day, to: day, kind: "swim", intervals: slots },
    { from: day, to: day, kind: "entry", intervals: slots.map(({ start, end }) => ({ start, end: end - 60 })).filter(slot => slot.start < slot.end) },
  ]);
  return {
    hours: [
      regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source),
      regularHours("Sidste indgang", "entry", entryWeek, editionStart, editionUntil, source),
    ],
    exceptions,
  };
}

// ---------------------------------------------------------------- Tangsø
// Tangsø Idrætscenter, Solvangen 15, 7660 Bækmarksbro.
// Source: https://tangsoecentret.dk/aabningstider/ (operator, fetched
// 2026-12-08/09). One line per section: "Offentlig svømning"
// (Tue/Thu 18:00–20:30, Sat/Sun 13:00–16:00; Mon/Wed/Fri Lukket),
// "Offentlig Babysvømning" (a booked class — verified present, NOT
// counted as public hours), "Wellness (min. 16 år)" (Tue/Thu/Fri/
// Sat/Sun 13:00–20:30; Mon/Wed Lukket). Holiday hours are announced
// on the website/Facebook — not datable, no exceptions invented.
// VisitNordvestkysten lists 7650 Bøvlingbjerg — the operator's 7660
// Bækmarksbro wins (seed fact, not adapter).
export const tangsoePoolUrl = id => id === "dk-tangsoe-idraetscenter-svoemmehal" ? "https://tangsoecentret.dk/aabningstider/" : undefined;

function parseTangsoeSection($, heading) {
  const head = exactlyOneHeading($, heading);
  const paras = elementsAfterHeading($, head, ["p"]);
  if (paras.length !== 1) throw new Error(`Tangsø timetable changed: expected one paragraph under "${heading}"`);
  // The section body is a single <p> with <br>-separated "Day: hours"
  // lines (commas were never the separator on the live page).
  const lines = $(paras[0]).text().split("\n").map(normalized).filter(Boolean);
  if (lines.length !== 7) throw new Error(`Tangsø timetable changed: expected 7 days under "${heading}"`);
  const week = Array(7).fill(null);
  lines.forEach((line, index) => {
    const match = /^(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag):\s*(lukket|\d{1,2}\.\d{2}-\d{1,2}\.\d{2})$/iu.exec(line);
    if (!match) throw new Error(`Unexpected Tangsø hours: ${line}`);
    if (dkWeekdays.indexOf(match[1].toLowerCase()) !== index) throw new Error(`Tangsø timetable changed: expected ${dkWeekdays[index]} in position ${index}`);
    week[index] = /^lukket$/iu.test(match[2]) ? [] : [interval(match[2])];
  });
  return week;
}

export function parseTangsoePool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-tangsoe-idraetscenter-svoemmehal") throw new Error("Not a Tangsø pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  if (!pageText($).includes("Tangsø Idrætscenter")) throw new Error("Missing Tangsø timetable page");
  const swimWeek = parseTangsoeSection($, "Offentlig svømning");
  const wellnessWeek = parseTangsoeSection($, "Wellness(min. 16 år)");
  const babyHeads = $("body h1, body h2, body h3, body h4").filter((_, node) => normalized($(node).text()) === "Offentlig Babysvømning");
  if (babyHeads.length !== 1) throw new Error("Tangsø baby-swim section needs review");
  return {
    hours: [
      regularHours("Offentlig svømning", "swim", swimWeek, editionStart, editionUntil, source),
      regularHours("Wellness (min. 16 år)", "swim", wellnessWeek, editionStart, editionUntil, source),
    ],
    exceptions: [],
  };
}

// ----------------------------------------------------------------- Strib
// Strib Svømmehal / Lillebælt Svømmehal, Øster Allé 4, 5500 Middelfart.
// Source: https://lsok.dk/lsok-sport-kultur/organisation/aabningstider/
// (operator LSOK, fetched 2026-12-08/09). One page carries FIVE
// departments (fitness, bowling, administration, ...); only the swim
// sections are parsed. Public swim is the UNION of three sections:
// "Morgensvømning" + "Banesvømning" (lane swimming, no play) + "Leg
// for alle" (play for all). "Pensionistsvømning" (pensioners only)
// and "Babysvømning" (booked class) are verified present but NOT
// counted as public hours. Aggregators show different hours (e.g.
// gymfitfit.dk Sat/Sun 10:00–15:00; Google 05:00–22:30 is the
// fitness centre, not the pool) — operator wins.
// Christmas: the page's "Vi holder lukket fra d. 23. December til
// den 1. Januar" line sits under ADMINISTRATION, not the swim hall,
// and bowling has its own dates (24, 25, 26, 31 Dec + 1 Jan). No
// Christmas closure is verified for the swim hall, so NO dated
// exceptions are emitted; the parser throws if Christmas text ever
// appears inside the swim sections. Do NOT treat the administration
// closure as the swim hall's — it needs operator confirmation.
// The Banesvømning footnote ("08.30-10.00 4 baner til rådighed i det
// store bassin. Lille bassin lejet ud fra 09.00-10.00") is verified
// verbatim and stripped before scanning; if it changes, the parser
// throws.
export const stribPoolUrl = id => id === "dk-strib-svoemme-og-motionscenter" ? "https://lsok.dk/lsok-sport-kultur/organisation/aabningstider/" : undefined;

const stribFootnote = "08.30-10.00 4 baner til rådighed i det store bassin. Lille bassin lejet ud fra 09.00-10.00";

// Section <p> for one Strib swim heading: the swim sections live in
// the "Åbningstider for Lillebælt Svømmehal" blurb description as one
// <p> per section, headed by its first <b> ("Morgensvømning",
// "Banesvømning", ...). The nav menu also links "Babysvømning", so
// the search is scoped to the blurb, not the whole page. Returns the
// section text with the heading line removed.
function stribSection($, heading) {
  const blurbs = $(".et_pb_blurb_description").filter((_, node) => $(node).text().includes("Morgensvømning"));
  if (blurbs.length !== 1) throw new Error("Strib timetable changed: swim-hours blurb not found exactly once");
  const paras = $(blurbs[0]).find("p").toArray().filter(node => {
    const firstBold = $(node).children("b").first();
    return firstBold.length > 0 && normalized(firstBold.text()) === heading;
  });
  if (paras.length !== 1) throw new Error(`Strib timetable changed: heading "${heading}" not found exactly once`);
  const lines = $(paras[0]).text().split("\n").map(normalized).filter(Boolean);
  if (lines[0] !== heading) throw new Error(`Strib timetable changed: unexpected section intro for "${heading}"`);
  return lines.slice(1).join(" ");
}

// Parse one Strib swim section: weekday-anchored "kl. HH.MM – HH.MM"
// entries, "&"-separated second intervals allowed. `intro` is the exact
// text allowed before the first weekday ("" when none). Returns the
// section's per-day slots; `expected` is the reviewed section, and any
// difference throws.
function parseStribSection(span, intro, expected) {
  // The Banesvømning footnote is verified verbatim by the caller and
  // stripped here so its times are not read as swim times. Any
  // differently-worded footnote survives the strip and fails the
  // leftover check below.
  const cleaned = span.replace(stribFootnote, " ");
  const weekdayPattern = /(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag)\s+kl\.\s*/giu;
  const hits = [...cleaned.matchAll(weekdayPattern)];
  if (!hits.length) throw new Error("Strib timetable changed: no weekday entries in section");
  const beforeFirst = cleaned.slice(0, hits[0].index);
  if (normalized(beforeFirst) !== intro) throw new Error(`Strib timetable changed: unexpected section intro: ${normalized(beforeFirst)}`);
  const week = Array.from({ length: 7 }, () => []);
  hits.forEach((hit, position) => {
    const day = dkWeekdays.indexOf(hit[1].toLowerCase());
    const from = hit.index + hit[0].length;
    const to = position + 1 < hits.length ? hits[position + 1].index : cleaned.length;
    const chunk = cleaned.slice(from, to);
    const slots = [...chunk.matchAll(/(\d{2})\.(\d{2})\s*[–-]\s*(\d{2})\.(\d{2})/gu)]
      .map(([, sh, sm, eh, em]) => interval(`${sh}.${sm}-${eh}.${em}`));
    const leftover = chunk
      .replace(/(\d{2})\.(\d{2})\s*[–-]\s*(\d{2})\.(\d{2})/gu, "")
      .replace(/&/gu, "").replace(/\*/gu, "").replace(/\(kun 2 baner til rådighed\)/u, "");
    if (!slots.length || !/^\s*$/u.test(leftover)) throw new Error(`Strib timetable changed: unexpected text in section: ${normalized(chunk)}`);
    if (week[day].length) throw new Error("Duplicate Strib weekday");
    week[day] = slots;
  });
  if (JSON.stringify(week) !== JSON.stringify(expected)) throw new Error("Strib timetable does not match the reviewed timetable");
  return week;
}

export function parseStribPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-strib-svoemme-og-motionscenter") throw new Error("Not a Strib pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  const text = pageText($);
  if (!text.includes("Lillebælt")) throw new Error("Missing Strib timetable page");
  if (!text.includes(stribFootnote)) throw new Error("Strib lane footnote needs review");
  const headings = ["Morgensvømning", "Banesvømning", "Leg for alle", "Pensionistsvømning", "Babysvømning"];
  const sections = {};
  for (const heading of headings) {
    sections[heading] = stribSection($, heading);
  }
  const morning = parseStribSection(sections["Morgensvømning"], "", [
    [[300, 450]], [[300, 450]], [[300, 450]], [[300, 540]], [[300, 450]], [], [],
  ].map(day => day.map(([start, end]) => ({ start, end }))));
  const lanes = parseStribSection(sections["Banesvømning"], "Banesvømning for alle men INGEN leg i bassinet", [
    [[540, 720]], [[1200, 1260]], [[660, 720], [1080, 1260]], [], [[900, 1140]], [[480, 600], [840, 900]], [[480, 600], [840, 900]],
  ].map(day => day.map(([start, end]) => ({ start, end }))));
  const play = parseStribSection(sections["Leg for alle"], "", [
    [], [], [[930, 1050]], [], [[900, 1140]], [[600, 840]], [[600, 840]],
  ].map(day => day.map(([start, end]) => ({ start, end }))));
  for (const span of [sections["Morgensvømning"], sections["Banesvømning"], sections["Leg for alle"]]) {
    if (/lukket|jul/iu.test(span)) throw new Error("Strib Christmas closure in a swim section needs review");
  }
  const week = Array.from({ length: 7 }, (_, index) =>
    mergeSlots([...morning[index], ...lanes[index], ...play[index]]));
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

// ------------------------------------------------------------------ Alsik
// Alsik Spa, Alsik Hotel & Spa, Nørre Havnegade 21–25, 6400 Sønderborg.
// Source: https://alsik.dk/alsik-spa/aabningstider/ (operator, fetched
// 2026-12-08/09). SPA-ONLY: no lap pool, no length/lanes/temp
// published anywhere. This parser covers SPA DAY GUESTS (SpaDag)
// only: Spa Pool Mon–Sun 07:30–20:30, Nordisk Spa Mon–Sun
// 07:30–20:00. Hotel-guest hours (07:00–20:30), members' hours and
// children's morning slots (hotel guests 0–16, bookable 07:00–09:00)
// are different access classes and are NOT parsed. The dated
// Christmas list ("Særlige åbningstider jul & nytår 2026/2027") is
// applied to the SPA POOL ONLY — whether Nordisk Spa follows the
// same Christmas hours is NOT stated on the page, so its availability is
// unconfirmed on those dates instead of inheriting either timetable. NOTE the operator's own typo in
// that list: "27.12 – 30.12 07-00 – 21.00" — read as 07.00.
// SpaDag booking slots (07:30–10:00, 10:30–13:30, 14:00–17:00,
// 17:30–20:30) are booking slots, not opening hours.
export const alsikPoolUrl = id => id === "dk-alsik" ? "https://alsik.dk/alsik-spa/aabningstider/" : undefined;

export function parseAlsikPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-alsik") throw new Error("Not an Alsik pool");
  const $ = load(html);
  const text = normalized($("main").text());
  const dayGuestsAt = text.indexOf("SpaDag gæster");
  if (dayGuestsAt < 0) throw new Error("Missing Alsik SpaDag section");
  const nextSections = ["Børn under 16 år", "Hotelgæster", "Medlemmer"]
    .map(heading => text.indexOf(heading, dayGuestsAt + 1)).filter(at => at >= 0);
  const scopeEnd = nextSections.length ? Math.min(...nextSections) : text.length;
  let scope = text.slice(dayGuestsAt, scopeEnd);
  if (!scope.includes("Alsik Spa Pool og Alsik Nordisk Spa")) throw new Error("Missing Alsik SpaDag pool heading");
  const spaPool = /Alsik Spa Pool:\s*Mandag – søndag\s+(\d{1,2}[.:]\d{2})\s*[–-]\s*(\d{1,2}[.:]\d{2})/u.exec(scope);
  const nordisk = /Nordisk Spa:\s*Mandag – søndag\s+(\d{1,2}[.:]\d{2})\s*[–-]\s*(\d{1,2}[.:]\d{2})/u.exec(scope);
  if (!spaPool || !nordisk) throw new Error("Alsik SpaDag hours not found");
  if (spaPool[1] !== "7.30" || spaPool[2] !== "20.30" || nordisk[1] !== "07.30" || nordisk[2] !== "20.00") {
    throw new Error("Alsik SpaDag hours do not match the reviewed timetable");
  }
  if (!scope.includes("Særlige åbningstider jul & nytår 2026/2027")) throw new Error("Alsik Christmas heading not found");
  // Operator typo on the page: "07-00 – 21.00" (27–30 Dec). Read as 07.00.
  scope = scope.replace(/07-00/gu, "07.00");
  const christmasPattern = /(\d{1,2})\.(\d{2})(?:\s*[–-]\s*(\d{1,2})\.(\d{2}))?\s+(\d{1,2})[.:](\d{2})\s*[–-]\s*(\d{1,2})[.:](\d{2})/gu;
  const christmas = [...scope.matchAll(christmasPattern)];
  const expectedChristmas = [
    ["21.12", "23.12", "07.00", "21.00"], ["24.12", null, "07.00", "15.00"],
    ["25.12", "26.12", "09.00", "17.00"], ["27.12", "30.12", "07.00", "21.00"],
    ["31.12", null, "07.00", "15.00"], ["01.01", null, "09.00", "21.00"],
  ];
  if (christmas.length !== expectedChristmas.length) throw new Error("Alsik Christmas timetable changed: unexpected number of dated rows");
  const exceptions = [];
  christmas.forEach((match, index) => {
    const [, fromDay, fromMonth, toDay, toMonth, sh, sm, eh, em] = match;
    const [wantFrom, wantTo, wantStart, wantEnd] = expectedChristmas[index];
    const gotFrom = `${fromDay}.${fromMonth}`;
    const gotTo = toDay ? `${toDay}.${toMonth}` : null;
    if (gotFrom !== wantFrom || gotTo !== wantTo || `${sh}.${sm}` !== wantStart || `${eh}.${em}` !== wantEnd) {
      throw new Error("Alsik Christmas timetable does not match the reviewed timetable");
    }
    const yearOf = month => month === "01" ? "2027" : "2026";
    const first = Number(fromDay);
    const last = toDay ? Number(toDay) : first;
    for (let day = first; day <= last; day += 1) {
      const iso = `${yearOf(fromMonth)}-${fromMonth}-${String(day).padStart(2, "0")}`;
      exceptions.push({ from: iso, to: iso, kind: "swim", intervals: [interval(`${sh}.${sm}-${eh}.${em}`)] });
    }
  });
  const spaPoolLabel = "Alsik Spa Pool";
  const nordiskLabel = "Alsik Nordisk Spa";
  const allWeek = slots => Array.from({ length: 7 }, () => slots);
  return {
    hours: [
      regularHours(spaPoolLabel, "swim", allWeek([{ start: 450, end: 1230 }]), editionStart, editionUntil, source),
      regularHours(nordiskLabel, "swim", allWeek([{ start: 450, end: 1200 }]), editionStart, editionUntil, source),
    ],
    exceptions: [
      ...exceptions.map(entry => ({ ...entry, label: spaPoolLabel })),
      { from: exceptions[0].from, to: exceptions.at(-1).to, kind: "swim", label: nordiskLabel, unconfirmed: true },
    ],
  };
}

// --------------------------------------------------------------- Ørestad
// Ørestad Svømmehal, Hannemanns Allé 30A (Arena Skole),
// 2300 København S. Catalogue id dk-oerestad-svoemmehal.
// Source: https://svoemkbh.kk.dk/en/swimming-facilities/swimming-centres/orestad-svommehal
// (SvømKBH, fetched 2026-12-08/09). OPENS TO THE PUBLIC MONDAY
// 14 DEC 2026 — the parser throws before that date. Hours table
// under "Hours of Operation Starting December 14, 2026": Monday
// 09:00–18:30; Tuesday through Friday 06:00–18:30; Saturday and
// Sunday 09:00–15:00. NOTE the operator's own typo in the table:
// "Mondag" — the parser matches it exactly and throws if the site
// fixes it (fail-closed; re-review then). The SvømKBH hours
// overview page still shows "no opening hours for the selected week"
// for Ørestad — expected before opening; this parser uses the
// facility page table, NOT the overview. The Danish-language
// variant of the page was not captured — re-check on Lenovo.
// A 23 Oct 2026 Byggeri København page said the hall was open to the
// public from 20 Nov — stale; that was the school inauguration, not
// the pool opening. The 17 Nov 2026 KK memo + SvømKBH page win.
export const oerestadPoolUrl = id => id === "dk-oerestad-svoemmehal"
  ? "https://svoemkbh.kk.dk/en/swimming-facilities/swimming-centres/orestad-svommehal" : undefined;

export function parseOerestadPool(html, source, id) {
  assertEdition(source, "2026-12-14", editionUntil);
  if (id !== "dk-oerestad-svoemmehal") throw new Error("Not an Ørestad pool");
  const $ = load(html);
  const mainText = normalized($("main").text());
  if (!mainText.includes("Opens to the public on December 14, 2026")) {
    throw new Error("Ørestad opening date needs review");
  }
  const table = firstTableAfterHeading($, "Hours of Operation Starting December 14, 2026");
  const rows = $(table).find("tr").toArray();
  if (rows.length !== 3) throw new Error("Ørestad timetable changed: expected 3 rows");
  const expected = [
    ["Mondag", [[540, 1110]]],
    ["Tuesday through Friday", [[360, 1110]]],
    ["Saturday and Sunday", [[540, 900]]],
  ];
  const week = Array(7).fill(null);
  rows.forEach((row, index) => {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Ørestad timetable changed: unexpected row");
    const [label, slots] = expected[index];
    if (normalized($(cells[0]).text()) !== label) throw new Error(`Ørestad timetable changed: expected "${label}" row`);
    const value = normalized($(cells[1]).text());
    if (!/^\d{2}:\d{2} - \d{2}:\d{2}$/u.test(value)) throw new Error(`Unexpected Ørestad hours: ${value}`);
    const parsed = interval(value.replace(" - ", "-"));
    const [start, end] = slots[0];
    if (parsed.start !== start || parsed.end !== end) {
      throw new Error("Ørestad hours do not match the reviewed timetable");
    }
    const days = index === 0 ? [0] : index === 1 ? [1, 2, 3, 4] : [5, 6];
    for (const day of days) week[day] = [{ start, end }];
  });
  if (week.includes(null)) throw new Error("Ørestad timetable is incomplete");
  return { hours: [regularHours("Offentlig svømning", "swim", week, "2026-12-14", editionUntil, source)], exceptions: [] };
}

// -------------------------------------------------------------- Haderslev
// Haderslev Svømmehal, Clausensvej 1, 6100 Haderslev.
// Source: https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal
// (Haderslev Idrætscenter, operator; text captured via the search
// index 2026-12-08/09 — the direct fetch failed once, so this parser
// is built from search-index text of the operator page, corroborated
// by the backoffice.haderslev.dk mirror and the club site, and MUST
// be re-validated against a full raw-HTML capture on Lenovo before
// wiring). Public swim ONLY Tue 18:00–21:00 and Wed 18:00–20:00;
// tickets at the door; NO public swimming in school holidays
// (autumn week 42, Christmas, winter week 7, Easter, Ascension,
// Pentecost, summer — public swim reopens one week after summer
// ends). The holiday periods are named, not dated, so NO dated
// exceptions are emitted — the parser verifies the holiday sentence
// and list are still on the page and throws if they change.
// Do NOT confuse with Hjortebro Svømmehal (Kløvermarken 2, club/
// school-only) or with aggregator hours (danskesvommehaller.dk
// Mon–Fri 06:00–23:00 is the hall's general use, not public swim).
export const haderslevPoolUrl = id => id === "dk-haderslev-svoemmehal" ? "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal" : undefined;

export function parseHaderslevPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-haderslev-svoemmehal") throw new Error("Not a Haderslev pool");
  const $ = load(html);
  const mainText = normalized($("main").text());
  if (!mainText.includes("Haderslev Svømmehal på Clausensvej 1")) throw new Error("Missing Haderslev timetable page");
  if (!mainText.includes("I skolernes ferieperioder er der ikke offentlig svømning i Haderslev Svømmehal.")) {
    throw new Error("Haderslev school-holiday rule needs review");
  }
  for (const holiday of ["Efterårsferien (uge 42)", "Juleferien", "Vinterferien (uge 7)", "Påskeferien", "Kristi Himmelfartsferien", "Pinsen", "Sommerferien"]) {
    if (!mainText.includes(holiday)) throw new Error(`Haderslev school-holiday list changed: missing ${holiday}`);
  }
  const heads = $("main h1, main h2, main h3, main h4").filter((_, node) => normalized($(node).text()) === "Offentlig svømning");
  if (heads.length !== 1) throw new Error("Haderslev Offentlig svømning heading not found exactly once");
  const items = $(heads[0]).nextAll("ul").first().find("li").toArray().map(node => normalized($(node).text()));
  if (items.length !== 2) throw new Error("Haderslev public swim changed: expected exactly two weekday entries");
  const week = Array.from({ length: 7 }, () => []);
  for (const item of items) {
    const match = /^(tirsdage|onsdage) fra kl\. (\d{1,2}) - (\d{1,2})$/iu.exec(item);
    if (!match) throw new Error(`Unexpected Haderslev public swim: ${item}`);
    const day = match[1].toLowerCase() === "tirsdage" ? 1 : 2;
    if (week[day].length) throw new Error("Duplicate Haderslev weekday");
    week[day] = [{ start: +match[2] * 60, end: +match[3] * 60 }];
  }
  if (JSON.stringify(week[1]) !== JSON.stringify([{ start: 1080, end: 1260 }]) ||
      JSON.stringify(week[2]) !== JSON.stringify([{ start: 1080, end: 1200 }])) {
    throw new Error("Haderslev public swim does not match the reviewed timetable");
  }
  return { hours: [regularHours("Offentlig svømning", "swim", week, editionStart, editionUntil, source)], exceptions: [] };
}

// --------------------------------------------------------- Hasle Vandland
// Hasle Vandland, Hasle Camping, Fælledvej 30, 3790 Hasle (Bornholm).
// Source: https://www.haslecamping.dk/index.php/haslecamping/pladsen/vandland
// (operator, fetched 2026-12-08/09). Seasonal, open to non-guests:
// "Åben: 11.00 - 19.00, 1. juni - 1. september", daily. The hours
// are returned with the 2027 season window (validFrom 2027-06-01,
// validTo 2027-09-01); the parser does NOT throw outside the season
// — the window itself is the guard — but the edition must be
// re-reviewed before 2027-09-01. NO catalogue id yet (not in
// catalog.v1.json): the id below is PROVISIONAL — do not wire until
// the venue is added to the catalogue. Price conflict flagged (70 kr
// Danish page vs 65 kr English page) — seed fact, not adapter.
export const hasleVandlandUrl = id => id === "dk-hasle-vandland" ? "https://www.haslecamping.dk/index.php/haslecamping/pladsen/vandland" : undefined;

export function parseHasleVandland(html, source, id) {
  assertEdition(source, editionStart, "2027-09-01");
  if (id !== "dk-hasle-vandland") throw new Error("Not a Hasle Vandland pool");
  const $ = load(html);
  const mainText = pageText($);
  if (!mainText.includes("Hasle")) throw new Error("Missing Hasle Vandland page");
  const match = /Åben:\s*(\d{1,2})\.(\d{2})\s*-\s*(\d{1,2})\.(\d{2})\s+1\. juni - 1\. september/u.exec(mainText);
  if (!match) throw new Error("Hasle Vandland season hours not found");
  const [, sh, sm, eh, em] = match;
  if (`${sh}.${sm}` !== "11.00" || `${eh}.${em}` !== "19.00") throw new Error("Hasle Vandland hours do not match the reviewed timetable");
  const week = Array.from({ length: 7 }, () => [{ start: 660, end: 1140 }]);
  return { hours: [regularHours("Offentlig svømning", "swim", week, "2027-06-01", "2027-09-01", source)], exceptions: [] };
}

// -------------------------------------------------- Borup Varmtvandsbassin
// Borup Varmtvandssal, Møllevej 11, 4140 Borup (Køge Svømmeland).
// Source: https://svoemmeland.dk/borup (operator, fetched 2026-12-08/09).
// Warm-water pool 33 °C, 1.1 m deep. NO lap pool. Membership-based
// public bathing, 6 fixed weekly times with sub-restrictions:
// Mon 07:30–09:00 adults only + 15:00–15:45 women only, 15:45–17:30
// families; Wed 07:30–09:15 adults only; Thu 14:00–15:45 adults
// only, 15:45–17:30 families; Fri 07:30–09:30 adults only; Sun
// 12:00–14:00 families, 14:00–15:00 adults only. Closed: week 8,
// public holidays, all of July, week 42, Christmas 24 Dec–1 Jan.
// Only the Christmas closure is datable from the page, so only it
// becomes dated exceptions (2026-12-24–2027-01-01). The other
// closures are NOT datable from the page — so the hours' validTo is
// 2027-02-21, the day before ISO week 8 2027 starts (22 Feb): the
// edition ends before the first undatable closure, forcing
// re-review. The page's "Helligdage i 2026" list is already stale
// (April/May 2026); the parser verifies it verbatim and throws when
// the operator updates it — that is the re-review trigger.
// NO catalogue id yet (not in catalog.v1.json): the id below is
// PROVISIONAL — do not wire until the venue is added.
export const borupPoolUrl = id => id === "dk-borup-varmtvandsbassin" ? "https://svoemmeland.dk/borup" : undefined;

export function parseBorupPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-borup-varmtvandsbassin") throw new Error("Not a Borup pool");
  const $ = load(html);
  $("br").replaceWith("\n");
  // No <main> on the live page (raw HTML fetched 2026-12-09): fall
  // back to the body, as the other gap-fill parsers do.
  const mainText = pageText($);
  if (!mainText.includes("Borup Varmtvandssal")) throw new Error("Missing Borup timetable page");
  if (!mainText.includes("Lukkedage: Uge 8, helligdage, hele juli, uge 42 og juleferien 24. dec. til og med 1. jan.")) {
    throw new Error("Borup closure list needs review");
  }
  if (!mainText.includes("Helligdage i 2026: 2.-6. april, 14. maj og 24.-25. maj.")) {
    throw new Error("Borup public-holiday list needs review");
  }
  for (const footnote of [
    "*) Mandage 15.00-15.45 er kun for voksne kvinder og i tidsrummet 15.45-17.30 er der også familier i anlægget.",
    "**) Torsdage kl. 14.00-15.45 er kun for voksne og der er også familier i anlægget kl. 15.45-17.30.",
    "***) Søndage kl. 12.00-14.00 er der også familier i anlægget, mens tiden kl. 14.00-15.00 kun er for voksne.",
  ]) {
    if (!mainText.includes(footnote)) throw new Error(`Borup footnote needs review: ${footnote.slice(0, 20)}`);
  }
  const table = $("body table").filter((_, node) => /mandage\s+\d{2}\.\d{2}-\d{2}\.\d{2}/iu.test(normalized($(node).text())));
  if (table.length !== 1) throw new Error("Borup hours table not found exactly once");
  const cells = $(table).find("td, th").toArray().map(node => normalized($(node).text()));
  if (cells.length !== 6) throw new Error("Borup timetable changed: expected 6 time cells");
  const week = Array.from({ length: 7 }, () => []);
  for (const cell of cells) {
    const match = /^(mandage|onsdage|torsdage|fredage|søndage)\s+(\d{2})\.(\d{2})-(\d{2})\.(\d{2})(?:\s+(Kun for voksne|Bemærk (?:\*+)\)?))?$/iu.exec(cell);
    if (!match) throw new Error(`Unexpected Borup hours: ${cell}`);
    const [, dayWord, sh, sm, eh, em, note] = match;
    const day = dkWeekdaysPlural.indexOf(dayWord.toLowerCase());
    if (note && note !== "Kun for voksne" && !/^Bemærk \*+\)?$/u.test(note)) throw new Error(`Unexpected Borup note: ${cell}`);
    week[day].push({ ...interval(`${sh}.${sm}-${eh}.${em}`), ...(note === "Kun for voksne" ? { restricted: true, note: "Kun for voksne" } : {}) });
  }
  // Split the three multi-part sessions per the verified footnotes:
  // Mon 15:00–17:30 → 15:00–15:45 women only, then families;
  // Thu 14:00–17:30 → 14:00–15:45 adults only, then families;
  // Sun 12:00–15:00 → 12:00–14:00 families, 14:00–15:00 adults only.
  const splitSlot = (day, from, to, parts) => {
    const at = week[day].findIndex(slot => slot.start === from && slot.end === to);
    if (at < 0) throw new Error("Borup timetable changed: expected session to split not found");
    week[day].splice(at, 1, ...parts);
  };
  splitSlot(0, 900, 1050, [
    { start: 900, end: 945, restricted: true, note: "Kun for voksne kvinder" },
    { start: 945, end: 1050 },
  ]);
  splitSlot(3, 840, 1050, [
    { start: 840, end: 945, restricted: true, note: "Kun for voksne" },
    { start: 945, end: 1050 },
  ]);
  splitSlot(6, 720, 900, [
    { start: 720, end: 840 },
    { start: 840, end: 900, restricted: true, note: "Kun for voksne" },
  ]);
  const expected = [
    [[450, 540, "Kun for voksne"], [900, 945, "Kun for voksne kvinder"], [945, 1050, null]],
    [], [[450, 555, "Kun for voksne"]],
    [[840, 945, "Kun for voksne"], [945, 1050, null]],
    [[450, 570, "Kun for voksne"]], [],
    [[720, 840, null], [840, 900, "Kun for voksne"]],
  ];
  const got = week.map(day => day.map(slot => [slot.start, slot.end, slot.restricted ? slot.note : null]));
  if (JSON.stringify(got) !== JSON.stringify(expected)) throw new Error("Borup timetable does not match the reviewed timetable");
  const exceptions = [];
  for (let d = new Date("2026-12-24T00:00:00Z"); d <= new Date("2027-01-01T00:00:00Z"); d.setUTCDate(d.getUTCDate() + 1)) {
    exceptions.push(closedDay(d.toISOString().slice(0, 10)));
  }
  return { hours: [regularHours("Offentlig badning", "swim", week, editionStart, "2027-02-21", source)], exceptions };
}

// ----------------------------------------------------------------- Maribo
// Maribo Svømmehal, Ved Stadion 4, 4930 Maribo (Maribo Hallerne).
// Source: https://maribohallerne.dk/svoemmehallen/ (operator, fetched
// 2026-12-08/09). Table with header "Åbningstid i svømmehallen".
// Wednesday evening is SaunaGus 18:00–20:00 (18+, "Der kan ikke
// svømmes") — those lines are verified present and contribute NO
// swim slot. Thursday 10:00–12:00 is pensioner swim (restricted).
// Morning slots carry "*": no diving from boards, play in the small
// pool (a visit rule, not an hours restriction). Ticket sales close
// 30 min before the pool call-out, and the call-out is 15 min
// before close — so last entry is close−45, and an entry group is
// returned. Prices on the operator's price page are dated 1 Jan
// 2024 and may be stale — seed fact, not adapter.
export const mariboPoolUrl = id => id === "dk-maribo-svoemmehal" ? "https://maribohallerne.dk/svoemmehallen/" : undefined;

export function parseMariboPool(html, source, id) {
  assertEdition(source);
  if (id !== "dk-maribo-svoemmehal") throw new Error("Not a Maribo pool");
  const $ = load(html);
  $("script,style,noscript,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
  $("[style]").filter((_, node) => /display\s*:\s*none|visibility\s*:\s*hidden|line-through/iu.test($(node).attr("style") ?? "")).remove();
  $("br").replaceWith("\n");
  // No <main> on the live page (raw HTML fetched 2026-12-09): fall
  // back to the body, as the other gap-fill parsers do.
  const mainText = pageText($);
  if (!mainText.includes("Maribo")) throw new Error("Missing Maribo timetable page");
  for (const footnote of [
    "* Der må ikke springes fra vipper og al leg skal foregå i det lille bassin",
    "** Pensionist svømning",
    "*** SaunaGus aften + 18 år. Der kan ikke svømmes.",
  ]) {
    if (!mainText.includes(footnote)) throw new Error(`Maribo footnote needs review: ${footnote.slice(0, 30)}`);
  }
  if (!mainText.includes("Billetsalget lukker 30 minutter før der kaldes op.")) throw new Error("Maribo ticket rule needs review");
  if (!mainText.includes("Der kaldes op af bassinet – sauna slukker 15 minutter før lukketid")) throw new Error("Maribo call-out rule needs review");
  const table = $("body table").filter((_, node) => normalized($(node).text()).includes("Åbningstid i svømmehallen"));
  if (table.length !== 1) throw new Error("Maribo hours table not found exactly once");
  const rows = $(table).find("tr").toArray();
  if (rows.length !== 8) throw new Error("Maribo timetable changed: expected a header row + 7 weekday rows");
  if (normalized($(rows[0]).text()) !== "Åbningstid i svømmehallen") throw new Error("Maribo table header needs review");
  const holidayFrom = "2026-12-28";
  const holidayTo = "2027-01-03";
  const localDay = dateIn(source, "Europe/Copenhagen");
  const holidayWindow = localDay >= holidayFrom && localDay <= holidayTo;
  const holidayWeek = holidayWindow && normalized($(rows[4]).text()).includes("Lukket 31. december");
  // The operator restored its ordinary table on 2 January. The weekend
  // hours match the previous holiday table exactly. Never accept this
  // substitution before the holiday closures have passed.
  if (holidayWindow && !holidayWeek && localDay < "2027-01-02") throw Error("Maribo New Year week programme changed");
  // The operator replaces the ordinary timetable with week 53, identifying
  // Thursday 31 December and Friday 1 January in the weekday rows.
  // Never apply those dates to the recurring January timetable.
  const holidayLines = [
    ["Kl. 6.00 – 8.00*","Kl. 18.30 – 21.00"],
    ["Kl. 7.00 – 9.00*","Kl. 9.00 – 13.00"],
    ["Kl. 7.00 – 9.00*","Kl. 9.00 – 13.00","Sauna Gus aften***","16.00 – 17.00***","17.00 – 18.00***"],
    ["Lukket 31. december"],["Lukket 1. januar"],
    ["Kl. 7.00 – 9.00*","Kl. 11.00 – 14.00"],
    ["Kl. 7.00 -9.00*","Kl. 11.00 – 14.00"],
  ];
  const reviewedOrdinaryLines = [
    ["Kl. 6.00 – 8.00*","Kl. 18.30 – 21.00"],
    ["Kl. 6.00 – 8.00*","Kl. 13.30 – 16.00"],
    ["Kl. 6.00 – 8.00*","Sauna Gus aften***","18.00 – 19.00***","19.00 – 20.00***"],
    ["Kl. 6.00 – 8.00*","Kl. 10.00 – 12.00**","Kl. 13.30 – 16.00","Kl. 18.00 – 21.00"],
    ["Kl. 6.00 – 8.00*","Kl. 15.00 – 18.00"],
    ["Kl. 7.00 – 9.00*","Kl. 11.00 – 14.00"],
    ["Kl. 7.00 – 9.00*","Kl. 11.00 – 14.00"],
  ];
  const week = Array(7).fill(null);
  rows.slice(1).forEach((row, index) => {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Maribo timetable changed: unexpected row");
    if (normalized($(cells[0]).text()).toLowerCase() !== dkWeekdays[index]) {
      throw new Error(`Maribo timetable changed: expected ${dkWeekdays[index]} row`);
    }
    const lines = $(cells[1]).text().split("\n").map(normalized).filter(Boolean);
    if (holidayWeek) {
      if (JSON.stringify(lines) !== JSON.stringify(holidayLines[index])) {
        throw new Error("Maribo New Year week programme changed");
      }
      if (index === 3 || index === 4) {
        week[index] = [];
        return;
      }
    }
    if (holidayWindow && !holidayWeek && JSON.stringify(lines.map(line => line.replace("7.00 -9.00", "7.00 – 9.00"))) !== JSON.stringify(reviewedOrdinaryLines[index])) throw Error("Maribo ordinary programme needs review");
    const slots = [];
    for (const line of lines) {
      if (/^Sauna Gus aften\*{3}$/u.test(line)) continue; // SaunaGus label: no swimming.
      const match = /^(?:Kl\.\s*)?(\d{1,2}\.\d{2})\s*[–-]\s*(\d{1,2}\.\d{2})(\*{1,3})?$/u.exec(line);
      if (!match) throw new Error(`Unexpected Maribo hours: ${line}`);
      const [, start, end, marks] = match;
      if (marks === "***") continue; // SaunaGus times: no swimming.
      slots.push({
        ...interval(`${start}-${end}`),
        ...(marks === "**" ? { restricted: true, note: "Pensionistsvømning" } : {}),
      });
    }
    if (!slots.length) throw new Error("Missing Maribo swim hours");
    week[index] = slots;
  });
  if (week.includes(null)) throw new Error("Maribo timetable is incomplete");
  const expected = [
    [[360, 480], [1110, 1260]], [[360, 480], [810, 960]], [[360, 480]],
    [[360, 480], [600, 720], [810, 960], [1080, 1260]], [[360, 480], [900, 1080]],
    [[420, 540], [660, 840]], [[420, 540], [660, 840]],
  ];
  if (holidayWeek) {
    // All seven rows, dates and the existing ticket/call-out rules were
    // checked above. Keep the actual published holiday week bounded.
    const entryWeek = week.map(slots => slots.map(({ start, end }) => ({ start, end: end - 45 }))
      .filter(slot => slot.start < slot.end));
    const swim = regularHours("Offentlig svømning", "swim", week, holidayFrom, holidayTo, source);
    swim.notes = ["Der kaldes op af bassinet 15 minutter før lukketid."];
    return {
      hours: [swim, regularHours("Sidste indgang", "entry", entryWeek, holidayFrom, holidayTo, source)],
      exceptions: [closedDay("2026-12-31"), closedDay("2027-01-01")],
    };
  }
  const got = week.map(day => day.map(({ start, end }) => [start, end]));
  if (JSON.stringify(got) !== JSON.stringify(expected)) throw new Error("Maribo timetable does not match the reviewed timetable");
  if (week[3][1].restricted !== true || week[3][1].note !== "Pensionistsvømning") {
    throw new Error("Maribo Thursday pensioner swim needs review");
  }
  const entryWeek = week.map(slots => slots.map(({ start, end }) => ({ start, end: end - 45 })).filter(slot => slot.start < slot.end));
  return {
    hours: [
      regularHours("Offentlig svømning", "swim", week, localDay >= "2027-01-02" ? "2027-01-02" : editionStart, editionUntil, source),
      regularHours("Sidste indgang", "entry", entryWeek, localDay >= "2027-01-02" ? "2027-01-02" : editionStart, editionUntil, source),
    ],
    exceptions: [],
  };
}

// Keep the verified holiday data through the last exceptional day; the
// operator's current ordinary weekend has exactly the same published slots.
export function retainMariboHoliday(section, next) {
  if (next.hours[0]?.validFrom !== "2027-01-02") return next;
  if (!section.exceptions.length) return next;
  const exceptions = [closedDay("2026-12-31"), closedDay("2027-01-01")];
  const previous = section.hours.filter(row => row.validFrom === "2026-12-28");
  const actual = JSON.stringify(section.exceptions);
  const oldWeek = [
    [[360,480],[1110,1260]], [[420,540],[540,780]], [[420,540],[540,780]], [], [],
    [[420,540],[660,840]], [[420,540],[660,840]],
  ];
  const expected = [oldWeek,oldWeek.map(day=>day.map(([start,end])=>[start,end-45]))];
  if (actual !== JSON.stringify(exceptions) || previous.length !== 2 ||
      previous.some((row,i)=>row.kind !== ["swim","entry"][i] ||
        !["2027-01-01","2027-01-03"].includes(row.validTo) ||
        row.source.url !== mariboPoolUrl("dk-maribo-svoemmehal") ||
        JSON.stringify(row.week) !== JSON.stringify(expected[i].map(day=>day.map(([start,end])=>({start,end})))))) {
    throw Error("Independent Maribo holiday programme needs review");
  }
  return {...next,hours:[...previous.map(row=>({...row,validTo:"2027-01-01"})),...next.hours],exceptions:section.exceptions};
}

// ------------------------------------------------- Registry + batch runner
// The registry is the wiring surface: one entry per venue with its
// catalogue id, source URL and parser. IDs marked PROVISIONAL above
// (Hasle Vandland, Borup) have no catalogue entry yet and must not be
// wired until the venue is added. The runner is the resilience
// boundary: every venue goes through tryNordicSource, so one venue's
// fetch/parse failure is logged (venue · URL · error · ISO time),
// recorded in `failures`, and the batch continues; `merged` is the
// prior sections with successful refreshes overlaid — a failed venue
// keeps its prior section verbatim with its old checkedAt. There is no
// percentage threshold: the runner returns whatever refreshed.
export const gapfillVenues = [
  { id: "dk-durup-svoemmehal", url: "https://durup-hallen.dk/svommehal", parse: parseDurupPool },
  { id: "dk-erritsoe-idraetscenter", url: "https://eic.dk/svoemmehal-aabningstider/", parse: parseErritsoePool },
  { id: "dk-fredericia-idraetscenter", url: "https://www.fic.dk/da/aabningstider", parse: parseFredericiaPool },
  { id: "dk-kurbad-limfjorden", url: "https://kurbadlimfjorden.dk/abningstider/", parse: parseKurbadLimfjorden },
  { id: "dk-skive-badeland", url: "https://kcskive.dk/badeland/", parse: parseKcsBadeland },
  { id: "dk-tangsoe-idraetscenter-svoemmehal", url: "https://tangsoecentret.dk/aabningstider/", parse: parseTangsoePool },
  { id: "dk-strib-svoemme-og-motionscenter", url: "https://lsok.dk/lsok-sport-kultur/organisation/aabningstider/", parse: parseStribPool },
  { id: "dk-alsik", url: "https://alsik.dk/alsik-spa/aabningstider/", parse: parseAlsikPool },
  { id: "dk-oerestad-svoemmehal", url: "https://svoemkbh.kk.dk/en/swimming-facilities/swimming-centres/orestad-svommehal", parse: parseOerestadPool },
  { id: "dk-haderslev-svoemmehal", url: "https://www.haderslevic.dk/faciliteter/haderslev-svoemmehal", parse: parseHaderslevPool },
  { id: "dk-hasle-vandland", url: "https://www.haslecamping.dk/index.php/haslecamping/pladsen/vandland", parse: parseHasleVandland },
  { id: "dk-borup-varmtvandsbassin", url: "https://svoemmeland.dk/borup", parse: parseBorupPool },
  { id: "dk-maribo-svoemmehal", url: "https://maribohallerne.dk/svoemmehallen/", parse: parseMariboPool },
];

export async function refreshDanishGapfillPools({
  venues = gapfillVenues,
  download = fetchNordicSource,
  prior = new Map(),
  now = new Date(),
  report = console.warn,
} = {}) {
  const failures = new Map();
  const updated = new Map();
  const checkedAt = now.toISOString();
  for (const venue of venues) {
    const value = await tryNordicSource(`${venue.id} · ${venue.url}`, async () => {
      const html = await download(venue.url);
      return venue.parse(html, { url: venue.url, checkedAt }, venue.id);
    }, { report, failures });
    if (value !== undefined) {
      updated.set(venue.id, { ...value, sources: { hours: { url: venue.url, checkedAt } } });
    }
  }
  const merged = new Map(prior);
  for (const [id, section] of updated) merged.set(id, section);
  return { updated, merged, failures, refreshed: updated.size };
}
