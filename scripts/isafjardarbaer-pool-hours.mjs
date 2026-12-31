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
// The October decision and adopted cost memo add Friday 14–18 at three pools
// from January 2027. The hub still lists the earlier times for those Fridays.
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
import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { readNordicVisitorDocument } from "./nordic-visitor-document.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import {
  checkEdition, elementLines,
  normalized, parseDayValuePairs, regularHours, splitIntervals,
} from "./iceland-pool-hours-shared.mjs";

export const isafjardarbaerUrl = "https://www.isafjardarbaer.is/is/menning-og-ithrottir/ithrottir/sundlaugar";

// Council item 2 adopted the 27 October memo verbatim on 29 October.
// The memo explicitly adds Friday 14:00–18:00; Þingeyri retains its
// already-existing 08:00–10:00 morning session. New Year's Day itself
// remains closed according to the separate official Christmas programme.
export const isafjordurCouncilUrl = "https://www.isafjardarbaer.is/is/stjornsysla/stjornsyslan/fundargerdir/baejarrad/2323";
export const isafjordurFridayMemoUrl = "https://fundargatt.isafjordur.is/meetingsearch/displaydocument.aspx?itemid=AFlbPqQA8Uqqc0K5q2tZvA&meetingid=aEBMucH0kyVuoFjPb2nLQ1&filename=Minnisbla%C3%B0%20-%20uppf%C3%A6rt%20kostna%C3%B0armat%20vegna%20lengingu%20%C3%A1%20opnunart%C3%ADma%20sundlauga&cc=Document";
const reviewedAt = "2026-12-31T15:32:00Z";
const approval = "Bæjarráð samþykkir tillögu samkvæmt minnisblaði um aukinn opnunartíma sundlauga á Suðureyri, Flateyri og Þingeyri, sem nemur 4 klukkustundum á föstudögum á vetraropnunartíma, sem tekur gildi 1. janúar 2027.";
function verifiedFridayEvidence(extra) {
  const council = reviewedArticleFingerprint(extra?.council, isafjordurCouncilUrl);
  const $ = load(extra.council);
  const links = $("a[href]").toArray().filter(node => {
    try { return new URL($(node).attr("href"),isafjordurCouncilUrl).href === isafjordurFridayMemoUrl; }
    catch { return false; }
  });
  if (council.digest !== "53d87959c37c6d0f3997fefe392246984ace222e31d6c4a3868a771c1f00cca9" ||
      !council.text.includes(approval) || links.length !== 1 || !extra.memo ||
      createHash("sha256").update(extra.memo).digest("hex") !== "07eaa47f10e8f7632a68b08d25119b1b783b1ed3d20997cfd5e7d429c207ba6b") {
    throw Error("Changed approved Ísafjörður winter Friday evidence");
  }
}
export async function fetchIsafjordurFridayEvidence({fetchImpl=globalThis.fetch,source}) {
  if (Date.parse(source.checkedAt) < Date.parse(reviewedAt)) return;
  const [council,memo] = await Promise.all([
    fetchNordicSource(isafjordurCouncilUrl,{fetchImpl}),
    readNordicVisitorDocument(isafjordurFridayMemoUrl,fetchImpl,{label:"Ísafjörður Friday memo"}),
  ]);
  return {council,memo};
}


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

export function parseIsafjardarbaerPool(html, source, slug, extra) {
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
  const ordinaryFriday = slug === "sundlaugin-a-thingeyri" ? [{start:480,end:600}] : [];
  const fridayEdition = [...ordinaryFriday,{start:840,end:1080}];
  const proven = fridayChanges && Date.parse(source.checkedAt) >= Date.parse(reviewedAt) && extra;
  if (proven) {
    verifiedFridayEvidence(extra);
    // Accept only the reviewed old Friday or the precise new Friday in the hub.
    // Normalize the historical period even if the operator has updated the hub.
    if (!same(week[4],ordinaryFriday) && !same(week[4],fridayEdition)) throw Error("Conflicting Ísafjörður Friday timetable");
    week[4] = ordinaryFriday;
  }
  const hours = [
    regularHours("Vetraropnun", "swim", week, winterStart, fridayChanges ? "2026-12-31" : "2027-05-31", source),
  ];
  if (currentSauna) {
    hours[0].notes.push("Sánan er við kvennaklefann á þriðjudögum, fimmtudögum, sunnudögum og föstudögum í sléttum vikum. Hún er við karlaklefann á mánudögum, miðvikudögum, laugardögum og föstudögum í oddavikum.");
  }
  if (fridayChanges) {
    // No fresh approval+memo means no confirmation of the exact Friday.
    const updatedWeek = [...week];
    updatedWeek[4] = proven ? fridayEdition : null;
    const updated = regularHours("Vetraropnun", "swim", updatedWeek, "2027-01-01", "2027-05-31", source);
    if (proven) updated.notes.push("Föstudagsopnun 14–18 staðfest í samþykktu minnisblaði bæjarráðs 29. október 2026.");
    hours.push(updated);
  }
  return {
    hours,
    exceptions: parseChristmas(christmasBlock),
    ...(proven ? {specialHours:{url:isafjordurFridayMemoUrl,checkedAt:source.checkedAt}} : {}),
  };
}

const fridayDestinations={
  "sundlaugin-a-flateyri":["is-sundlaugin-flateyri",isafjardarbaerUrl+"/flateyrarlaug",["Sundlaugin Flateyri","","4200","Sundlaugin Flateyri","Tjarnargötu 1, 425 Flateyri","indoor",false]],
  "sundlaugin-a-sudureyri":["is-sundlaugin-sudureyri",isafjardarbaerUrl,["Sundlaugin Suðureyri","","4200","Sundlaugin Suðureyri","Suðureyrartúni, 430 Suðureyri","outdoor",false]],
  "sundlaugin-a-thingeyri":["is-sundlaugin-thingeyri",isafjardarbaerUrl+"/thingeyrarlaug",["Sundlaugin Þingeyri","","4200","Sundlaugin Þingeyri","Þingeyrarodda, 470 Þingeyri","mixed",false]],
};
// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function isafjardarbaerVenuesForRefresh() {
  return Object.entries(isafjardarbaerPools).map(([slug]) => ({
    slug, url: isafjardarbaerUrl,
    ...(slug !== "sundholl-isafjardar" ? {
      extraUrl:isafjordurFridayMemoUrl,extra:fetchIsafjordurFridayEvidence,
      destination:(facility,section)=>{
        const [id,website,pin]=fridayDestinations[slug];
        return facility.id===id && section.id===id && facility.sections.length===1 && section.website===website &&
          !section.nonPublicAccess && matchesNordicReviewPin(facility,section,pin);
      },
      owns:(section,source,parsed)=>!parsed.specialHours || !section.sources?.specialHours ||
        section.sources.specialHours.url===isafjordurFridayMemoUrl &&
        Date.parse(section.sources.specialHours.checkedAt)<=Date.parse(source.checkedAt),
    } : {}),
    parse: (html, source, id, extra) => parseIsafjardarbaerPool(html, source, id, extra),
  }));
}
