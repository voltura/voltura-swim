import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";

// Shared strict helpers for the Iceland pool-hours adapters (round 5
// copy — verbatim from round 4 except this header; see round 4 for
// provenance). Edition window for every adapter in this directory:
//   2026-12-08 -> 2027-01-31, timezone Atlantic/Reykjavik.
// Re-review before 2027-01-31.

export const ICELAND_TZ = "Atlantic/Reykjavik";
export const EDITION_START = "2026-12-08";
export const EDITION_END = "2027-01-31";

// The six Christmas / New Year dates every adapter must decide explicitly.
// A date with no published decision is emitted as { unconfirmed: true },
// never as regular hours and never as closed.
export const CHRISTMAS_DATES = [
  "2026-12-23",
  "2026-12-24",
  "2026-12-25",
  "2026-12-26",
  "2026-12-31",
  "2027-01-01",
];

// Normalise whitespace (and drop soft hyphens, U+00AD: several Icelandic
// municipal pages hyphenate headings and notes with them — mos.is,
// gardabaer.is, grindavik.is — and they are invisible formatting hints,
// not content, so a captured line must match with or without them).
export const normalized = value => value.replace(/\u00AD/gu, "").replace(/\s+/gu, " ").trim();

export const dateIn = (source, timeZone) =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));

// Throws unless the run date is inside the reviewed edition window.
export function checkEdition(source, timeZone = ICELAND_TZ) {
  const today = dateIn(source, timeZone);
  if (today < EDITION_START || today > EDITION_END) {
    throw new Error(`Iceland timetable needs review for the next edition (checked ${today})`);
  }
  return today;
}

export const regularHours = (label, kind, week, validFrom, validTo, source) =>
  ({ label, kind, week, validFrom, validTo, source, notes: [] });

// One strict time range. Accepts "06:30-22:00", "6:30 - 22:00", "7-8",
// "06:30 til 22:00" and en/em dashes. Minutes, when present, must be two
// digits. Returns minutes since midnight. Throws on anything else.
export function interval(value) {
  const text = normalized(value);
  const match = /^(\d{1,2})(?:[.:]([0-5]\d))?\s*(?:[-–—]|til)\s*(\d{1,2})(?:[.:]([0-5]\d))?$/u.exec(text);
  if (!match) throw new Error("Unrecognised Icelandic opening interval: " + value);
  const [, sh, sm, eh, em] = match;
  const start = +sh * 60 + (sm ? +sm : 0);
  const end = +eh * 60 + (em ? +em : 0);
  if (start >= end || end > 1440) throw new Error("Invalid Icelandic opening interval: " + value);
  return { start, end };
}

// "7-8 og 16-21" / "06:45 - 08:00 og 18:00 - 21:00" -> two intervals.
// Split tokens are "og", "&" and ",". Intervals must be ascending and
// non-overlapping; anything else throws.
export function splitIntervals(value) {
  const parts = normalized(value).split(/\s+og\s+|\s*&\s*|,\s*/u).map(part => part.trim()).filter(Boolean);
  if (!parts.length) throw new Error("Empty Icelandic opening intervals: " + value);
  const slots = parts.map(part => interval(part));
  for (let i = 1; i < slots.length; i++) {
    if (slots[i].start <= slots[i - 1].end) throw new Error("Overlapping or unordered Icelandic intervals: " + value);
  }
  return slots;
}

// "Lokað" (any case, optional "(Closed)") -> [] ; otherwise one interval.
export function icelandInterval(value) {
  const text = normalized(value);
  if (/^lokað(?:\s*\(closed\))?$/iu.test(text)) return [];
  return [interval(text)];
}

// ---------------------------------------------------------------------------
// Icelandic weekday labels
// ---------------------------------------------------------------------------
//
// Vocabulary proven by the live pages / existing adapters:
//   full nominative singular: Mánudagur, Þriðjudagur, ...
//   plural -a forms: Mánudaga, Þriðjudaga, ... (also Mánudaga til föstudaga)
//   abbreviations: Mán., Þri., Mið., Fim., Fös., Lau., Sun., Laug., Mán-fös, Lau-sun
//   groups: Virka daga / Virkir dagar (Mon-Fri), Helgar (Sat-Sun), Alla daga (all 7)
// Ranges ("Mánudaga - föstudaga", "Þriðjudagur - föstudagur") and lists
// ("Mánudaga, miðvikudaga og föstudaga") are supported. Anything else throws.

const DAY_TOKENS = [
  ["mánudagar", 0], ["mánudaga", 0], ["mánudagur", 0], ["mánudag", 0], ["mánudögum", 0], ["mán\\.", 0], ["mán", 0],
  ["þriðjudagar", 1], ["þriðjudaga", 1], ["þriðjudagur", 1], ["þriðjudag", 1], ["þriðjudögum", 1], ["þri\\.", 1], ["þri", 1],
  ["miðvikudagar", 2], ["miðvikudaga", 2], ["miðvikudagur", 2], ["miðvikudag", 2], ["miðvikudögum", 2], ["mið\\.", 2], ["mið", 2],
  ["fimmtudagar", 3], ["fimmtudaga", 3], ["fimmtudagur", 3], ["fimmtudag", 3], ["fimmtudögum", 3], ["fim\\.", 3], ["fim", 3],
  ["föstudagar", 4], ["föstudaga", 4], ["föstudagur", 4], ["föstudag", 4], ["föstudögum", 4], ["fös\\.", 4], ["fös", 4],
  ["laugardagar", 5], ["laugardaga", 5], ["laugardagur", 5], ["laugardag", 5], ["laugardögum", 5], ["laug\\.", 5], ["lau\\.", 5], ["lau", 5],
  ["sunnudagar", 6], ["sunnudaga", 6], ["sunnudagur", 6], ["sunnudag", 6], ["sunnudögum", 6], ["sun\\.", 6], ["sun", 6],
];
// Round-2 addition: the -ar plural nominative forms (Mánudagar,
// Þriðjudagar, …) as used in the Skeiðalaug hours table. Longest tokens
// first so "mánudagar" wins over "mánudag".
const DAY_TOKEN_SOURCE = DAY_TOKENS.map(([token]) => token).join("|");

function dayIndex(token) {
  const clean = normalized(token).toLowerCase();
  for (const [pattern, index] of DAY_TOKENS) {
    if (new RegExp(`^${pattern}$`, "iu").test(clean)) return index;
  }
  return -1;
}

// Parse one weekday-group label into sorted unique day indexes (0 = Monday).
export function weekdayIndexes(label) {
  const text = normalized(label).replace(/[.:]$/u, "").trim();
  const lower = text.toLowerCase();
  if (/^virka daga$/u.test(lower) || /^virkir dagar$/u.test(lower)) return [0, 1, 2, 3, 4];
  if (/^helgar$/u.test(lower)) return [5, 6];
  if (/^alla daga$/u.test(lower)) return [0, 1, 2, 3, 4, 5, 6];
  if (/^helgar og rauðir dagar$/u.test(lower)) return [5, 6];
  // Range: "Mánudaga - föstudaga", "Mánudaga til fimmtudaga", "Mán.-fim."
  const range = /^(.+?)\s*(?:-|\u2013|\u2014|til)\s*(.+)$/u.exec(text);
  if (range) {
    const first = dayIndex(range[1]);
    const last = dayIndex(range[2]);
    if (first < 0 || last < 0 || last < first) throw new Error("Unexpected Icelandic weekday range: " + label);
    return Array.from({ length: last - first + 1 }, (_, i) => first + i);
  }
  // List: "Mánudaga, miðvikudaga og föstudaga" / "Laugardaga og sunnudaga".
  const parts = text.split(/,|\s+og\s+/u).map(part => part.trim()).filter(Boolean);
  if (parts.length > 1) {
    const indexes = parts.map(part => {
      const index = dayIndex(part);
      if (index < 0) throw new Error("Unexpected Icelandic weekday: " + part + " in " + label);
      return index;
    });
    const unique = [...new Set(indexes)].sort((a, b) => a - b);
    if (unique.length !== indexes.length) throw new Error("Duplicate Icelandic weekday in: " + label);
    return unique;
  }
  const single = dayIndex(text);
  if (single < 0) throw new Error("Unexpected Icelandic weekday label: " + label);
  return [single];
}

// Split one schedule line into { indexes, slots }.
// Handles "Mánudaga – föstudaga: 06:45 – 21:00", "Laugardaga: Lokað",
// "Virka daga: kl. 7:00 - 20:15", "Mánudaga LOKAÐ", "Lokað á sunnudögum".
export function parseWeekdayLine(line) {
  const text = normalized(line).replace(/^[-–•]\s*/u, "");
  const closedDays = /^lokað á (.+)$/iu.exec(text);
  if (closedDays) return { indexes: weekdayIndexes(closedDays[1]), slots: [] };
  // Label is everything before the first time, "kl." or Lokað.
  const valueAt = text.search(/(?:kl\.|\d{1,2}(?:[:.]\d{2})?\s*(?:[-–—]|til)\s*\d|lokað)/iu);
  if (valueAt < 0) throw new Error("No opening time in Icelandic schedule line: " + line);
  const label = text.slice(0, valueAt).replace(/[:\s]+$/u, "");
  const value = text.slice(valueAt).replace(/^kl\.\s*/iu, "");
  const indexes = weekdayIndexes(label);
  const slots = /^lokað/iu.test(value) ? [] : splitIntervals(value);
  return { indexes, slots };
}

// Find every "Label: value" pair in a block of text (comma- or space-separated
// pairs, e.g. Ísafjörður winter lines, Árborg's single-line summary).
// Returns a Map of day index -> slots. Throws on duplicates, on a pair whose
// label/value cannot be parsed, or on any leftover text that is not a bare
// separator. `prefix` (e.g. "Opnunartími") is stripped first when present.
//
// Raw-HTML note (validated 2026-12-09): several live pages write the pairs
// WITHOUT a colon ("Virkir dagar 06:00-21:00 Helgar 10:00-18:00") and/or
// with a "kl." prefix on the value ("Mán - fös: kl. 6:00 - 21:00"), so the
// colon is optional and an optional "kl." before the value is accepted.
// The leftover check still rejects any unparsed text, so a changed line
// still throws instead of publishing stale hours.
export function parseDayValuePairs(text, prefix) {
  let rest = normalized(text);
  if (prefix) {
    const cleanPrefix = normalized(prefix);
    if (rest.toLowerCase().startsWith(cleanPrefix.toLowerCase())) rest = rest.slice(cleanPrefix.length).trim();
  }
  const groupSource = "helgar og rauðir dagar|virkir dagar|virka daga|alla daga|helgar";
  const labelSource = `(?:${groupSource}|${DAY_TOKEN_SOURCE})(?:\\s*(?:,|og|-|\\u2013|\\u2014|til)\\s*(?:${groupSource}|${DAY_TOKEN_SOURCE}))*`;
  const valueSource = `(?:lokað(?:\\s*\\(closed\\))?|\\d{1,2}(?:[:.]\\d{2})?\\s*(?:[-–—]|til)\\s*\\d{1,2}(?:[:.]\\d{2})?(?:\\s*og\\s*\\d{1,2}(?:[:.]\\d{2})?\\s*(?:[-–—]|til)\\s*\\d{1,2}(?:[:.]\\d{2})?)?)`;
  const pairRe = new RegExp(`(${labelSource})\\s*:?\\s*(?:kl\\.\\s*)?(${valueSource})`, "giu");
  const found = new Map();
  let match;
  while ((match = pairRe.exec(rest)) !== null) {
    const [, label, value] = match;
    const indexes = weekdayIndexes(label);
    const slots = /^lokað/iu.test(value) ? [] : splitIntervals(value);
    for (const index of indexes) {
      if (found.has(index)) throw new Error("Duplicate Icelandic weekday in: " + text);
      found.set(index, slots);
    }
  }
  if (!found.size) throw new Error("No Icelandic weekday pairs in: " + text);
  const leftover = rest.replace(pairRe, "").replace(/[\s,]/gu, "");
  if (leftover) throw new Error("Unparsed Icelandic schedule text: " + leftover + " in: " + text);
  return found;
}

// Fill a 7-day week (nulls first) from a list of { indexes, slots } groups.
// Throws on duplicate or missing days.
export function buildWeek(groups) {
  const week = Array(7).fill(null);
  for (const { indexes, slots } of groups) {
    for (const index of indexes) {
      if (week[index] !== null) throw new Error("Duplicate Icelandic weekday in timetable");
      week[index] = slots;
    }
  }
  if (week.includes(null)) throw new Error("Incomplete Icelandic weekday timetable");
  return week;
}

// A season label must be one of the exact labels captured from the live page.
// Season boundaries drift year to year (Akureyri 24 Aug vs 29 Aug); listing
// every captured variant is the strict way to allow that drift — anything
// else throws so a human reviews the new season.
export function requireSeasonLabel(actual, expected) {
  const text = normalized(actual);
  if (!expected.map(normalized).includes(text)) {
    throw new Error(`Unexpected Icelandic season label: ${text} (expected one of: ${expected.join(" | ")})`);
  }
  return text;
}

// Christmas exceptions for dates with no published decision.
export const unconfirmedExceptions = (dates = CHRISTMAS_DATES) =>
  dates.map(day => ({ from: day, to: day, kind: "swim", unconfirmed: true }));

// Icelandic public-holiday names that may appear in a holiday table.
// A row with any other label throws. Non-Christmas rows are asserted (label
// known, value a valid interval or Lokað) but not emitted as exceptions.
export const KNOWN_HOLIDAY_NAMES = new Set([
  "Skírdagur", "Föstudagurinn langi", "Páskadagur", "Annar í páskum",
  "Sumardagurinn fyrsti", "Verkalýðsdagurinn", "Uppstigningardagur",
  "Hvítasunnudagur", "Annar í hvítasunnu", "Þjóðhátíðardagurinn",
  "Þjóðhátíðardagur", "Lýðveldisdagurinn", "17. júní", "Frídagur Verslunarmanna",
  "Þorláksmessa", "Aðfangadagur", "Aðfangadagur jóla", "Jóladagur",
  "Annar í jólum", "Gamlársdagur", "Nýársdagur", "1. maí", "2. í jólum",
  "2. í páskum", "Laugardagur", "Annar í hvítasunnu",
]);

export function holidayName(label) {
  const text = normalized(label).replace(/,\s*\d{1,2}\.\s*[a-záðéíóúýþæö]+\.?$/iu, "").trim();
  if (KNOWN_HOLIDAY_NAMES.has(text)) return text;
  // Round-2 addition: pages vary the case ("Frídagur verslunarmanna"
  // vs "Frídagur Verslunarmanna"). Match case-insensitively and return
  // the canonical form; anything else still throws.
  const lower = text.toLowerCase();
  for (const name of KNOWN_HOLIDAY_NAMES) {
    if (name.toLowerCase() === lower) return name;
  }
  throw new Error("Unknown Icelandic holiday: " + label);
}

// ---------------------------------------------------------------------------
// Heading-anchored section reading (cheerio)
// ---------------------------------------------------------------------------

// Headings (any level) whose normalised text matches `pattern` (string =
// exact, RegExp = test). Returns the matching elements in document order.
export function findHeadings($, pattern) {
  const test = typeof pattern === "string"
    ? text => normalized(text) === normalized(pattern)
    : text => pattern.test(normalized(text));
  return $("h1, h2, h3, h4, h5, h6").toArray().filter(node => test($(node).text()));
}

// Sibling elements after `heading` up to (not including) the next heading
// whose level is <= the anchor's level. Sub-headings stay inside the section.
export function sectionElements($, heading) {
  const level = Number(heading.tagName.slice(1));
  const out = [];
  let node = $(heading).next();
  while (node.length) {
    const tag = node[0].tagName;
    if (/^h[1-6]$/u.test(tag) && Number(tag.slice(1)) <= level) break;
    out.push(node[0]);
    node = node.next();
  }
  return out;
}

// One text line per block element; tables become one "cell | cell" line per
// row; lists become one line per item; <br> becomes a line break.
export function elementLines($, elements) {
  const lines = [];
  for (const element of elements) {
    const $el = $(element);
    if (element.tagName === "table") {
      for (const row of $el.find("tr").toArray()) {
        const cells = $(row).children("td, th").toArray().map(cell => normalized($(cell).text()));
        if (cells.some(Boolean)) lines.push(cells.join(" | "));
      }
      continue;
    }
    if (element.tagName === "ul" || element.tagName === "ol") {
      for (const item of $el.children("li").toArray()) lines.push(normalized($(item).text()));
      continue;
    }
    $el.find("br").replaceWith("\n");
    for (const line of $el.text().split("\n").map(normalized).filter(Boolean)) lines.push(line);
  }
  return lines;
}

// Tables inside `elements`, as arrays of cell-text rows.
export function readTables($, elements) {
  const tables = [];
  for (const element of elements) {
    const $el = $(element);
    const found = element.tagName === "table" ? [element] : $el.find("table").toArray();
    for (const table of found.filter(node=>isVisibleIcelandEvidence($,node))) {
      const rows = $(table).find("tr").toArray().filter(node=>isVisibleIcelandEvidence($,node)).map(row =>
        $(row).children("td, th").toArray().filter(node=>isVisibleIcelandEvidence($,node)).map(cell => blockText($,cell)));
      if (rows.length) tables.push(rows);
    }
  }
  return tables;
}

// ---------------------------------------------------------------------------
// Round-2 addition: asserted-lines parsing
// ---------------------------------------------------------------------------
//
// Round-2 sources are rendered-text captures (search results / fresh
// crawls); heading levels and exact table markup are NOT verified. The
// round-2 parsers therefore do NOT anchor on heading structure. Instead
// each module lists the exact schedule lines captured from the live page,
// requires every one of them to be present verbatim in the fetched page
// text (any changed line throws, so a human reviews the new timetable),
// and builds the week from those lines. Extra lines elsewhere on the
// page do not affect the result — the same limitation as round 1's
// summer guard. Validate against raw HTML on the Lenovo before wiring.

// Text of one block element, with a space between child nodes so a label
// wrapped in <strong> does not glue onto its time ("Mánudaga06:30").
function blockText($, element) {
  const parts = [];
  const walk = node => {
    if (node.type === "text") {
      const text = normalized(node.data);
      if (text) parts.push(text);
    } else if (node.type === "tag" && isVisibleIcelandEvidence($, node)) {
      for (const child of node.children ?? []) walk(child);
    }
  };
  walk(element);
  return parts.join(" ");
}

// One text line per block-level element in the document (p, li, td, th,
// headings). Nested blocks appear once each.
export function pageLines($) {
  const lines = [];
  $("p, li, td, th, h1, h2, h3, h4, h5, h6").each((_, element) => {
    const text = isVisibleIcelandEvidence($,element) ? blockText($, element) : "";
    if (text) lines.push(text);
  });
  return lines;
}

// Throws naming the first expected line absent from `lines` (exact
// normalised match). Presence of every captured line is what makes the
// published week trustworthy; a changed line fails loudly instead of
// publishing stale hours.
export function assertCapturedLines(lines, expected) {
  for (const line of expected) {
    if (!lines.includes(normalized(line))) {
      throw new Error("Missing captured Icelandic schedule line: " + line);
    }
  }
  return lines;
}

// Build a 7-day week from a parseDayValuePairs result (Map day -> slots).
export function weekFromPairs(pairs) {
  return buildWeek([...pairs].map(([index, slots]) => ({ indexes: [index], slots })));
}

// Build a 7-day week from captured schedule lines (each parsed with
// parseWeekdayLine, duplicates/missing days throw).
export function weekFromLines(lines) {
  return buildWeek(lines.map(line => parseWeekdayLine(line)));
}

// All tables in the document, as arrays of cell-text rows.
export function pageTables($) {
  return readTables($, [$("body")[0]]);
}

// Throws unless every expected row (array of cell texts) appears in the
// document's tables. Rows are compared cell by cell after normalisation.
export function assertCapturedTableRows(tables, expectedRows) {
  const flat = tables.flat().map(row => row.map(normalized));
  for (const expected of expectedRows) {
    const wanted = expected.map(normalized);
    const found = flat.some(row =>
      row.length === wanted.length && row.every((cell, i) => cell === wanted[i]));
    if (!found) throw new Error("Missing captured Icelandic table row: " + wanted.join(" | "));
  }
  return flat;
}
