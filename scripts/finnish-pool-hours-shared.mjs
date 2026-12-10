// Shared strict-parsing helpers for the Finnish batch-2 municipal pool adapters.
// Shared helpers used by the wired Finnish parsers (see
// scripts/finnish-pool-hours-registry.mjs). NOT verified against live raw
// HTML on the Lenovo publisher.
// The helpers below follow the strict, fail-closed contract of
// scripts/finnish-municipal-pool-hours.mjs (PR #3): an exact exit rule, exactly
// 7 weekdays covered, dated exceptions only from an allow-list, and a dated
// edition window. Selectors in the parsers using these helpers were
// corrected 2026-12-09 against live raw HTML fetched on the build VM where
// the validation report says PASS. Each parser must be run against live HTML
// via scripts/source-response.mjs / Playwright on Lenovo before relying on
// the wired venues in production. A changed page must throw, never publish
// wrong hours.
//
// Edition window: 2026-12-08 → 2027-01-31 (Ylivieska ends 2027-01-10, see its
// parser). Re-review before the window ends.
// Pool facts, contacts, amenities and spa are NOT returned here. Those go via
// the reviewed seed (applyReviewedSections in scripts/prepare-nordic-catalogue.mjs).
import { load } from "cheerio";

export const editionStart = "2026-12-08";
export const editionUntil = "2027-01-31";
export const finHolidayDays = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
export const finWeekdaysShort = ["ma", "ti", "ke", "to", "pe", "la", "su"];
export const finWeekdaysLong = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];

export const normalized = value => value.replace(/\u00ad/gu, "").replace(/\s+/gu, " ").trim();
export const dateIn = (source, timeZone = "Europe/Helsinki") =>
  new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));
export const asDate = (d, m, y) => `${y}-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
export const weekdayOf = iso => (new Date(`${iso}T00:00:00Z`).getUTCDay() + 6) % 7;

export function assertEdition(source, until = editionUntil) {
  const today = dateIn(source);
  if (today < editionStart || today > until) throw new Error("Finnish municipal timetable needs review for the next edition");
}

// Clock: "6", "6.00", "6:00", "06.30" → minutes since midnight.
export function parseClock(value) {
  const match = /^(\d{1,2})(?:[.:]([0-5]\d))?$/u.exec(normalized(value));
  if (!match) throw new Error(`Unrecognised Finnish clock time: ${value}`);
  const minutes = +match[1] * 60 + +(match[2] ?? 0);
  if (minutes > 1440) throw new Error(`Invalid Finnish clock time: ${value}`);
  return minutes;
}

const dash = String.raw`\s*[–—−-]\s*`;
// Interval: "6.00–21.00", "6-21", "12:00-21:00", "6.00−21.00" (U+2212 minus).
export function parseInterval(value) {
  const match = new RegExp(`^(.+?)${dash}(.+)$`, "u").exec(normalized(value));
  if (!match) throw new Error(`Unrecognised Finnish interval: ${value}`);
  const start = parseClock(match[1]);
  const end = parseClock(match[2]);
  if (start >= end || end > 1440) throw new Error(`Invalid Finnish interval: ${value}`);
  return { start, end };
}

export const hoursEntry = (label, kind, week, validFrom, validTo, source) =>
  ({ label, kind, week, validFrom, validTo, source, notes: [] });

// Lines of the page's main content. Block elements are separated so a list
// item or paragraph is one line; a leading list dash is stripped (the crawl
// renders <li> as "- item", cheerio text does not carry the marker).
export function mainLines(html) {
  const $ = load(html);
  $("br").replaceWith("\n");
  $("li, p, h1, h2, h3, h4, h5, h6, tr, div").each((_, el) => { $(el).append("\n"); });
  const root = $("main").length ? $("main") : $("body");
  return root.text().split("\n").map(line => normalized(line).replace(/^[-–]\s+/u, "")).filter(Boolean);
}

// Rows of the single table whose first row's first cell satisfies `predicate`.
// Returns rows as arrays of normalised cell texts, header row included.
// Cell <br> elements become spaces first: cheerio text() would otherwise
// concatenate the parts ("20hyppytunti", Sysmä live 2026-12-09).
export function findTable(html, predicate, what) {
  const $ = load(html);
  const matches = $("table").toArray().filter(table => {
    const first = $(table).find("tr").first().find("th, td").first();
    return first.length === 1 && predicate(normalized(first.text()));
  });
  if (matches.length !== 1) throw new Error(`Finnish timetable changed: ${what} table not found`);
  $(matches[0]).find("br").replaceWith(" ");
  return $(matches[0]).find("tr").toArray()
    .map(tr => $(tr).find("th, td").toArray().map(td => normalized($(td).text())));
}

// Rows of the FIRST table (document order) whose first cell matches
// `predicate`. Use only where the page repeats the same table (Kunnonpaikka
// duplicates its spa week table in the footer, same hours); the caller
// must still validate the rows it reads, so a changed table throws.
export function findFirstTable(html, predicate, what) {
  const $ = load(html);
  const matches = $("table").toArray().filter(table => {
    const first = $(table).find("tr").first().find("th, td").first();
    return first.length === 1 && predicate(normalized(first.text()));
  });
  if (matches.length === 0) throw new Error(`Finnish timetable changed: ${what} table not found`);
  $(matches[0]).find("br").replaceWith(" ");
  return $(matches[0]).find("tr").toArray()
    .map(tr => $(tr).find("th, td").toArray().map(td => normalized($(td).text())));
}

// Rows of the first table following the heading whose text is `heading`.
// The heading is expected to be an h1–h6 element or a <p> (municipal pages
// use both). The table may sit inside a <figure> after the heading
// (Ylivieska, Kouvola live 2026-12-09), so following siblings' descendants
// count too. Cell <br> elements become spaces (see findTable).
export function tableAfterHeading(html, heading, what) {
  const $ = load(html);
  const heads = $("h1, h2, h3, h4, h5, h6, p").filter((_, el) => normalized($(el).text()).toLowerCase() === heading.toLowerCase());
  if (heads.length !== 1) throw new Error(`Finnish timetable changed: ${what} heading not found`);
  const table = heads.first().nextAll("table").first().add(heads.first().nextAll().find("table").first()).first();
  if (table.length !== 1) throw new Error(`Finnish timetable changed: ${what} table not found`);
  table.find("br").replaceWith(" ");
  return table.find("tr").toArray()
    .map(tr => $(tr).find("th, td").toArray().map(td => normalized($(td).text())));
}

// Require a guard sentence to be present in the page text, else fail closed.
// Case-insensitive: the PR #3 adapter failed CI on a case-sensitive exit-rule
// check (lowercase "uintiaika…" vs capitalised "Uintiaika…" on real pages),
// so guards must not depend on sentence capitalisation.
export function requireText(lines, sentence, what) {
  const wanted = sentence.toLowerCase();
  if (!lines.some(line => line.toLowerCase().includes(wanted))) throw new Error(`Finnish timetable changed: ${what}`);
}

// Weekday check: Finnish short abbrev (ma..su) against an ISO date.
export function checkWeekday(short, iso) {
  const index = finWeekdaysShort.indexOf(short.toLowerCase());
  if (index < 0 || weekdayOf(iso) !== index) throw new Error(`Finnish weekday does not match date: ${short} ${iso}`);
}

// Exception records for one kind.
// `dated` maps ISO date → intervals array, or the string "unconfirmed" when the
// page states the day is exceptional but gives no hours (entry cutoff unknown).
// Days are the union of the holiday days inside the window and the dated keys.
// A holiday day with no dated record is emitted as unconfirmed, never guessed.
export function exceptionListForKind(dated, holidayDays, validFrom, validTo, kind) {
  const days = new Set(holidayDays.filter(day => day >= validFrom && day <= validTo));
  for (const day of dated.keys()) if (day >= validFrom && day <= validTo) days.add(day);
  return [...days].sort().map(day => {
    if (!dated.has(day)) return { from: day, to: day, kind, unconfirmed: true };
    const record = dated.get(day);
    if (record === "unconfirmed") return { from: day, to: day, kind, unconfirmed: true };
    return { from: day, to: day, kind, intervals: record };
  });
}

// Weekday group: "ma, ti, to ja pe", "ma, ke, pe", "la", "Ma–su" → indices 0–6.
// Throws on an unknown token, a duplicate, or an empty group.
export function parseDayGroup(value) {
  const days = [];
  for (const token of value.toLowerCase().split(/[\s,]+/u).filter(Boolean)) {
    if (token === "ja") continue;
    const range = token.split(/[–—−-]/u);
    if (range.length === 2) {
      const first = finWeekdaysShort.indexOf(range[0]);
      const last = finWeekdaysShort.indexOf(range[1]);
      if (first < 0 || last < first) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
      for (let index = first; index <= last; index += 1) days.push(index);
      continue;
    }
    const index = finWeekdaysShort.indexOf(token);
    if (index < 0) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
    days.push(index);
  }
  if (!days.length || new Set(days).size !== days.length) throw new Error(`Unrecognised Finnish weekday group: ${value}`);
  return days;
}

export const applyOffset = (slots, offset) => slots.map(({ start, end }) => ({ start, end: end + offset }));
