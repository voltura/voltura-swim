// Ísafjarðarbær — 4 pools on one hub page:
//   https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar
//   Sundlaugin á Flateyri, Sundlaugin á Suðureyri, Sundhöll Ísafjarðar,
//   Sundlaugin á Þingeyri.
//
// Page shape (raw HTML fetched 2026-12-09, curl): each pool lives in a
// div.item; its h3 pool heading and the h3 "Opnunartímar" are nested in
// div.intro inside div.description > div.content > div.item, and the
// three hour blocks are <p>s (with <br>-separated lines) that are
// SIBLINGS of the "Opnunartímar" h3 — not siblings of the pool heading,
// which is why a flat sibling walk misses them. Blocks, in either
// order:
//   "**Sumaropnun, frá 2. júní:**" + weekday pairs
//   "**Vetraropnun, frá 23. ágúst:**" + weekday pairs (Þingeyri: 1. sep.)
//   "**Jólaopnun <start>. desember -<end>. janúar**" + one dated row per
//     line (the earlier "several comma-separated rows on one line" claim
//     was a rendered-text misread; the raw HTML has one row per line)
// The winter heading and its first weekday pair may share one line
// (Þingeyri). The summer/winter pairs may be one comma-separated line
// (Flateyri, Suðureyri — in the OLD fixture shape) or one line per day
// (raw HTML: one <br> line per day). Summer is asserted parseable only
// (outside the edition window).
//
// Christmas rows look like:
//   "Þriðjudagur 22.des 13 - 20" / "Fimmtudagur 24.des 09 - 12 ( frítt í sund )"
//   "Föstudagur 25.des LOKAÐ" / "Mánudagur 21.des 8-11 og 17-21"
// One line may still carry several comma-separated rows (tolerated);
// the raw HTML has one row per line. The heading gives the block range
// (e.g. "Jólaopnun 22. desember -1. janúar"); the parser requires EVERY
// consecutive date in that range to appear exactly once, and the named
// weekday to match the real weekday of the date. "( frítt í sund )"
// means free entry on 24 Dec for all four pools — accepted and dropped
// (the exception shape has no notes field).
// Block ranges: Flateyri 22 Dec-1 Jan (11 rows), Suðureyri 21 Dec-1 Jan
// (12 rows), Sundhöll 21 Dec-1 Jan (12 rows), Þingeyri 20 Dec-2 Jan
// (14 rows). All six CHRISTMAS_DATES are inside every block.
// This SUPERSEDES the synthesis claim that Ísafjörður Christmas 2026 was
// unpublished — the blocks are on the page (crawled 2026-12-08).
//
// Distractors inside the sections: the price table (before the pools),
// the sauna gender-rotation lines after Sundhöll's Christmas block
// ("Sánabað:" + Kvennaklefi/Karlaklefi weekday lists — not swim hours,
// followed by an inline <script> whose text leaks into elementLines),
// and the "Breytingar á opnunartíma ..." Facebook line after each
// Christmas block. The Christmas reader stops at the first non-row line
// after rows have started, so those are never parsed as hours.
// The October notice changes Friday hours at three pools from January
// 2027. The hub still lists the earlier times for those Fridays.
//
// Weekday check: Iceland is UTC+0 year-round (no DST), so UTC noon on the
// date is the same civil date in Atlantic/Reykjavik.
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch; the
// nested div.item shape was found then — the flat sibling-walk
// assumption from rendered text was wrong). Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import {
  checkEdition, elementLines,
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

// Lines of the "Opnunartímar" subsection inside a pool's div.item:
// the hours <p>s are siblings of the "Opnunartímar" h3 within the
// item (the pool h3 itself is nested in the same item).
function hoursLines($, headingText) {
  const headings = $("h3").toArray().filter(node => POOL_HEADING_RE.test(normalized($(node).text())));
  const anchor = headings.find(node => normalized($(node).text()) === normalized(headingText));
  if (!anchor) throw new Error("Missing Ísafjörður pool heading: " + headingText);
  const item = $(anchor).closest("div.item");
  if (!item.length) throw new Error("Missing Ísafjörður pool container: " + headingText);
  const at = item.find("h3").toArray().find(node => normalized($(node).text()) === "Opnunartímar");
  if (!at) throw new Error("Missing Ísafjörður Opnunartímar subsection");
  const out = [];
  let node = $(at).next();
  while (node.length) {
    out.push(node[0]);
    node = node.next();
  }
  return elementLines($, out);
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
  const slots = /^lokað(?: vegna námskeiðishalds)?$/iu.test(value) ? [] : splitIntervals(value);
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
  // The municipality moved the dated block ahead of the weekly tables.
  // Keep the footer out of the last table, whichever season comes last.
  $("script,style,noscript,template").remove();
  const lines = hoursLines($, heading);
  const notices = "Breytingar á opnunartíma og aðrar tilkynningar eru settar inn á Facebook-síðu sundlaugarinnar.";
  if (lines.at(-1) === notices) lines.pop();
  const saunaAt = lines.indexOf("Sánabað:");
  const sauna = saunaAt < 0 ? [] : lines.splice(saunaAt);
  const rotation = [
    "Kvennaklefi", "þriðjudagar", "fimmtudagar", "sunnudagar",
    "föstudagar í vikum með sléttri tölu (t.d. vika 2, 4, 6 o.s.frv.)",
    "Karlaklefi", "mánudagar", "miðvikudagar", "laugardagar",
    "föstudagar í oddavikum (t.d. vika 1, 3, 5 o.s.frv.)",
    "Vikunúmerum má fletta upp á www.vikunúmer.is.",
  ];
  const currentSauna = sauna.length === rotation.length + 2 && rotation.every((line, i) => line === sauna[i + 2]);
  if (sauna.length && (slug !== "sundholl-isafjardar" ||
      !sauna[1]?.startsWith("Aðgangur að sánabaðinu í Sundhöll Ísafjarðar er takmarkaður við annan búningsklefann") ||
      !currentSauna && sauna.slice(2).join("|") !== rotation.filter((_, i) => ![4, 9, 10].includes(i)).join("|"))) {
    throw Error("Unexpected Ísafjörður sauna timetable");
  }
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
  const winterStart = winterFrom === "1. september" ? "2026-09-01" : "2026-08-23";
  const fridayChanges = slug !== "sundholl-isafjardar";
  const hours = [
    regularHours("Vetraropnun", "swim", week, winterStart, fridayChanges ? "2026-12-31" : "2027-05-31", source),
  ];
  if (currentSauna) {
    hours[0].notes.push("Sánan er við kvennaklefann á þriðjudögum, fimmtudögum, sunnudögum og föstudögum í sléttum vikum. Hún er við karlaklefann á mánudögum, miðvikudögum, laugardögum og föstudögum í oddavikum.");
  }
  if (fridayChanges) {
    // The council confirms four more hours starting 1 January, without
    // exact times. Retain the other weekdays and leave Friday unknown.
    const updatedWeek = [...week];
    updatedWeek[4] = null;
    hours.push(regularHours("Vetraropnun", "swim", updatedWeek, "2027-01-01", "2027-05-31", source));
  }
  return {
    hours,
    exceptions: parseChristmas(christmasBlock),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function isafjardarbaerVenuesForRefresh() {
  return Object.entries(isafjardarbaerPools).map(([slug]) => ({
    slug, url: isafjardarbaerUrl, parse: (html, source, id) => parseIsafjardarbaerPool(html, source, id),
  }));
}
