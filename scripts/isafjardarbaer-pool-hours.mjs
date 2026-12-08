// Ísafjarðarbær — 4 pools on one hub page:
//   https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar
//   Sundlaugin á Flateyri, Sundlaugin á Suðureyri, Sundhöll Ísafjarðar,
//   Sundlaugin á Þingeyri.
//
// Page shape (fresh crawl 2026-12-08 22:01 UTC): each pool has an
// "Opnunartímar" subsection with three blocks, in either order:
//   "**Sumaropnun, frá 2. júní:**" + weekday pairs
//   "**Vetraropnun, frá 23. ágúst:**" + weekday pairs (Þingeyri: 1. sep.)
//   "**Jólaopnun <start>. desember -<end>. janúar**" + dated rows
// The winter heading and its first weekday pair may share one line
// (Þingeyri). The summer/winter pairs may be one comma-separated line
// (Flateyri, Suðureyri) or one line per day (Sundhöll).
// Summer is asserted parseable only (outside the edition window).
//
// Christmas rows look like:
//   "Þriðjudagur 22.des 13 - 20" / "Fimmtudagur 24.des 09 - 12 ( frítt í sund )"
//   "Föstudagur 25.des LOKAÐ" / "Mánudagur 21.des 8-11 og 17-21"
// One line may carry several comma-separated rows (Sundhöll 25-31 Dec).
// The heading gives the block range (e.g. "Jólaopnun 22. desember
// -1. janúar"); the parser requires EVERY consecutive date in that range
// to appear exactly once, and the named weekday to match the real weekday
// of the date. "( frítt í sund )" means free entry on 24 Dec for all four
// pools — accepted and dropped (the exception shape has no notes field).
// Block ranges: Flateyri 22 Dec-1 Jan (11 rows), Suðureyri 21 Dec-1 Jan
// (12 rows), Sundhöll 21 Dec-1 Jan (12 rows), Þingeyri 20 Dec-2 Jan
// (14 rows). All six CHRISTMAS_DATES are inside every block.
// This SUPERSEDES the synthesis claim that Ísafjörður Christmas 2026 was
// unpublished — the blocks are on the page (crawled 2026-12-08).
//
// Distractors inside the sections: the price table (before the pools),
// the sauna gender-rotation lines after Sundhöll's Christmas block
// ("Sánabað:" + Kvennaklefi/Karlaklefi weekday lists — not swim hours),
// and the "Breytingar á opnunartíma ..." Facebook line after each
// Christmas block. The Christmas reader stops at the first non-row line
// after rows have started, so those are never parsed as hours.
// The Friday-extension-from-January mentioned in research is NOT on the
// page — not emitted.
//
// Weekday check: Iceland is UTC+0 year-round (no DST), so UTC noon on the
// date is the same civil date in Atlantic/Reykjavik.
//
// Validation status: selectors from rendered text captured 2026-12-08.
// Heading levels are NOT verified — validate against raw HTML on the
// Lenovo before wiring. Not wired into scripts/prepare-nordic-catalogue.mjs.
// No merge.

import { load } from "cheerio";
import {
  checkEdition, EDITION_END, EDITION_START, elementLines,
  normalized, parseDayValuePairs, regularHours, splitIntervals,
} from "./iceland-pool-hours-shared.mjs";

export const isafjardarbaerUrl = "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar";

export const isafjardarbaerPools = {
  "sundlaugin-a-flateyri": { heading: "Sundlaugin á Flateyri", winterFrom: "23. ágúst" },
  "sundlaugin-a-sudureyri": { heading: "Sundlaugin á Suðureyri", winterFrom: "23. ágúst" },
  "sundholl-isafjardar": { heading: "Sundhöll Ísafjarðar", winterFrom: "23. ágúst" },
  "sundlaugin-a-thingeyri": { heading: "Sundlaugin á Þingeyri", winterFrom: "1. september" },
};

export const isIsafjardarbaerPool = slug => Object.hasOwn(isafjardarbaerPools, slug);

const POOL_HEADING_RE = /^(Sundlaugin á|Sundhöll Ísafjarðar)/u;
const ICELANDIC_WEEKDAYS = ["Sunnudagur", "Mánudagur", "Þriðjudagur", "Miðvikudagur", "Fimmtudagur", "Föstudagur", "Laugardagur"];

// Iceland is UTC+0 year-round, so UTC noon is the same civil date.
function icelandicWeekday(iso) {
  return ICELANDIC_WEEKDAYS[new Date(`${iso}T12:00:00Z`).getUTCDay()];
}

function addDays(iso, days) {
  const date = new Date(`${iso}T12:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

// Elements of one pool's section: from its h3 heading until the next h3
// that is also a pool heading. "Opnunartímar" is an h3 inside the section.
function poolSectionElements($, headingText) {
  const headings = $("h3").toArray().filter(node => POOL_HEADING_RE.test(normalized($(node).text())));
  const anchor = headings.find(node => normalized($(node).text()) === normalized(headingText));
  if (!anchor) throw new Error("Missing Ísafjörður pool heading: " + headingText);
  const out = [];
  let node = $(anchor).next();
  while (node.length) {
    if (node[0].tagName === "h3" && POOL_HEADING_RE.test(normalized($(node).text()))) break;
    out.push(node[0]);
    node = node.next();
  }
  return out;
}

// Lines of the "Opnunartímar" subsection inside a pool's section.
function hoursLines($, section) {
  const at = section.findIndex(el => el.tagName === "h3" && normalized($(el).text()) === "Opnunartímar");
  if (at < 0) throw new Error("Missing Ísafjörður Opnunartímar subsection");
  return elementLines($, section.slice(at + 1));
}

// A marker line ("Vetraropnun, frá 23. ágúst: ..." / "Jólaopnun ...") may
// carry the first data on the same line. Split it into marker + remainder.
function splitMarker(line, pattern) {
  const match = pattern.exec(line);
  if (!match) return null;
  return { marker: match[1], rest: normalized(line.slice(match[0].length)) };
}

// Block of lines between a marker line (inclusive) and the next marker.
function blockLines(lines, startRe, stopRes) {
  const start = lines.findIndex(line => startRe.test(line));
  if (start < 0) return null;
  const out = [lines[start]];
  for (const line of lines.slice(start + 1)) {
    if (stopRes.some(re => re.test(line))) break;
    out.push(line);
  }
  return out;
}

function parseWinter(block, winterFrom) {
  const split = splitMarker(block[0], /^(Vetraropnun, frá [^:]+:)/iu);
  if (!split) throw new Error("Unexpected Ísafjörður winter heading: " + block[0]);
  const datePart = /^Vetraropnun, frá ([^:]+):$/iu.exec(split.marker)?.[1];
  if (datePart !== winterFrom) throw new Error(`Unexpected Ísafjörður winter start: ${datePart} (expected ${winterFrom})`);
  const text = [split.rest, ...block.slice(1)].join(" ");
  const pairs = parseDayValuePairs(text);
  if (pairs.size !== 7) throw new Error("Incomplete Ísafjörður winter hours");
  return [...pairs.entries()].sort((a, b) => a[0] - b[0]).map(([, slots]) => slots);
}

function parseSummer(block) {
  const split = splitMarker(block[0], /^(Sumaropnun, frá [^:]+:)/iu);
  if (!split) throw new Error("Unexpected Ísafjörður summer heading: " + block[0]);
  const datePart = /^Sumaropnun, frá ([^:]+):$/iu.exec(split.marker)?.[1];
  if (datePart !== "2. júní") throw new Error("Unexpected Ísafjörður summer start: " + datePart);
  const text = normalized([split.rest, ...block.slice(1)].join(" ")).replace(/ og rauðir dagar/iu, "");
  const allDays = /^Opið alla daga frá (.+)$/iu.exec(text);
  if (allDays) {
    // "Opið alla daga frá 11-20" — every day, one interval.
    const slots = splitIntervals(allDays[1]);
    return Array.from({ length: 7 }, () => slots);
  }
  const pairs = parseDayValuePairs(text);
  if (pairs.size !== 7) throw new Error("Incomplete Ísafjörður summer hours");
  return [...pairs.entries()].sort((a, b) => a[0] - b[0]).map(([, slots]) => slots);
}

// One Christmas row: "Þriðjudagur 22.des 13 - 20" / "Föstudagur 25.des
// LOKAÐ" / "Fimmtudagur 24.des 09 - 12 ( frítt í sund )".
function parseChristmasRow(fragment) {
  const match = /^([A-ZÁÐÉÍÓÚÝÞÆÖ][a-záðéíóúýþæö]+)\s+(\d{1,2})\.\s*(des|jan)\.?\s+(.+)$/iu.exec(normalized(fragment));
  if (!match) return null;
  const [, weekday, day, month, rawValue] = match;
  const year = month.toLowerCase().startsWith("des") ? "2026" : "2027";
  const iso = `${year}-${month.toLowerCase().startsWith("des") ? "12" : "01"}-${String(day).padStart(2, "0")}`;
  if (icelandicWeekday(iso) !== weekday) {
    throw new Error(`Ísafjörður Christmas weekday mismatch: ${fragment} (${iso} is ${icelandicWeekday(iso)})`);
  }
  const value = normalized(rawValue).replace(/\s*\(\s*frítt í sund\s*\)$/iu, "");
  const slots = /^lokað$/iu.test(value) ? [] : splitIntervals(value);
  return { iso, slots };
}

function parseChristmas(block) {
  const split = splitMarker(block[0], /^(Jólaopnun \d{1,2}\. desember\s*-\s*\d{1,2}\. janúar)$/iu);
  if (!split) throw new Error("Unexpected Ísafjörður Jólaopnun heading: " + block[0]);
  const range = /^Jólaopnun (\d{1,2})\. desember\s*-\s*(\d{1,2})\. janúar$/iu.exec(split.marker);
  const start = `2026-12-${String(range[1]).padStart(2, "0")}`;
  const end = `2027-01-${String(range[2]).padStart(2, "0")}`;
  const found = new Map();
  const rows = split.rest ? [split.rest] : [];
  rows.push(...block.slice(1));
  for (const line of rows) {
    const fragments = line.split(/,\s*/u).map(normalized).filter(Boolean);
    const parsed = fragments.map(parseChristmasRow);
    if (parsed.some(row => row === null)) {
      if (parsed.some(row => row !== null)) {
        throw new Error("Garbled Ísafjörður Christmas line: " + line);
      }
      // First non-row line after rows started ends the block (sauna
      // rotation, "Breytingar ..." Facebook line). Before any row it is
      // an error — the block must start with rows.
      if (found.size === 0) throw new Error("Unexpected Ísafjörður Christmas line: " + line);
      break;
    }
    for (const row of parsed) {
      if (found.has(row.iso)) throw new Error("Duplicate Ísafjörður Christmas row: " + row.iso);
      found.set(row.iso, row.slots);
    }
  }
  // The block must cover every consecutive date in its heading range.
  const exceptions = [];
  for (let day = start; day <= end; day = addDays(day, 1)) {
    if (!found.has(day)) throw new Error("Missing Ísafjörður Christmas row: " + day);
    exceptions.push({ from: day, to: day, kind: "swim", intervals: found.get(day) });
  }
  return exceptions;
}

export function parseIsafjardarbaerPool(html, source, slug) {
  checkEdition(source);
  if (!isIsafjardarbaerPool(slug)) throw new Error("Unknown Ísafjörður pool: " + slug);
  const { heading, winterFrom } = isafjardarbaerPools[slug];
  const $ = load(html);
  const lines = hoursLines($, poolSectionElements($, heading));
  const winterBlock = blockLines(lines, /^Vetraropnun,/iu, [/^Sumaropnun,/iu, /^Jólaopnun /iu]);
  const summerBlock = blockLines(lines, /^Sumaropnun,/iu, [/^Vetraropnun,/iu, /^Jólaopnun /iu]);
  const christmasBlock = blockLines(lines, /^Jólaopnun /iu, [/^Vetraropnun,/iu, /^Sumaropnun,/iu]);
  if (!winterBlock) throw new Error("Missing Ísafjörður winter block: " + heading);
  if (!summerBlock) throw new Error("Missing Ísafjörður summer block: " + heading);
  if (!christmasBlock) throw new Error("Missing Ísafjörður Jólaopnun block: " + heading);
  const week = parseWinter(winterBlock, winterFrom);
  // Summer is outside the edition window: assert it parses (a garbled
  // summer block means the page changed shape) but do not publish it.
  parseSummer(summerBlock);
  return {
    hours: [regularHours("Vetraropnun", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: parseChristmas(christmasBlock),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function isafjardarbaerVenuesForRefresh() {
  return Object.entries(isafjardarbaerPools).map(([slug]) => ({
    slug, url: isafjardarbaerUrl, parse: (html, source, id) => parseIsafjardarbaerPool(html, source, id),
  }));
}
