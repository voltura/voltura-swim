// Fjarðabyggð — 5 pools on ONE official page.
// Source: https://fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar
// Captured live 2026-12-08 (fresh crawl). Each pool is one
// section.accordion inside div.accordionContainer: its name is a <label>
// (NOT a heading — there are no per-pool headings on the page), then a
// descriptive <p> and a table with header "Opnun | Mánudagur | ... |
// Sunnudagur" and two rows: "Vetur DD.MM.-DD.MM." and
// "Sumar DD.MM.-DD.MM.", 7 cells Mon..Sun. (Stöðvarfjörður's table has
// no header row; the parser does not require one — it reads rows by
// their Vetur/Sumar first cell.) The parser anchors on the pool's
// <label> and reads only the table inside that label's section, so the
// gym price tables ("Líkamsræktarstöðvar") later on the page are never
// read. The timetable VALUES were verified cell by cell against the raw
// HTML fetched 2026-12-09 — they match the captured rows exactly.
//
// Winter rows (edition window 2026-12-08 -> 2027-01-31):
//   Stefánslaug Norðfirði: Mon-Thu 07:00-20:00, Fri 07:00-18:00,
//     Sat 11:00-18:00, Sun 13:00-18:00. Summer Mon-Fri 07:00-21:00, Sat-Sun 10:00-18:00.
//   Eskifjörður: Mon-Thu 07:00-20:00, Fri 07:00-18:00, Sat-Sun 11:00-16:00.
//     Summer Mon-Fri 07:00-21:00, Sat-Sun 10:00-18:00.
//   Fáskrúðsfjörður (winter only): Mon 16:00-19:00, Tue 16:00-20:00,
//     Wed 16:00-19:00, Thu 16:00-19:00, Fri 16:00-20:00, Sat-Sun Lokað.
//     Summer all Lokað.
//   Stöðvarfjörður (summer only): winter all Lokað.
//     Summer Mon-Fri 10:00-19:00, Sat-Sun 13:00-17:00.
//   Breiðdalur (summer only): winter all Lokað.
//     Summer 01.06.-15.09 Mon-Fri 14:00-20:00, Sat-Sun 13:00-17:00.
//     KNOWN OVERLAP: winter says closed 01.09.-14.05, summer says open
//     01.06.-15.09 — the two windows overlap 1-15 Sep. That is outside the
//     edition window; the parser asserts both rows exist with parseable
//     cells and does NOT decide September. Do not encode either as certain.
//
// Christmas/New Year: a 17 December 2026 municipal bulletin verifies
// Stefánslaug, Eskifjörður and Fáskrúðsfjörður. Keep other unpublished
// holiday hours unknown except at
// Stöðvarfjörður, where the operator explicitly states summer-only operation
// and an all-closed winter season. Breiðdal has opened on isolated winter
// dates in a prior edition, so its unknown holiday dates remain unknown.
//
// The page also carries gym price tables ("Líkamsræktarstöðvar") — the
// parser scopes to each pool's <label> section only and never reads them.
// Pool facts (lengths, temps, contacts) are NOT adapter output; they go
// via the reviewed seed.
//
// Validation status: raw-HTML validated 2026-12-09 (curl fetch; the
// <label>/section.accordion shape was found then — the heading anchor
// from rendered text was wrong, the timetable values were exact).
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END, EDITION_START,
  icelandInterval, normalized, readTables,
  regularHours, requireSeasonLabel, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const fjardabyggdHoursUrl = "https://fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
// Keys below are the operator's pool slugs (URL/page identity), never
// invented catalogue ids.
export const fjardabyggdPools = {
  "stefanslaug-nordfjordur": { url: fjardabyggdHoursUrl, heading: "Stefánslaug Neskaupstað á Norðfirði" },
  eskifjordur: { url: fjardabyggdHoursUrl, heading: "Sundlaug Eskifjarðar" },
  faskrudsfjordur: { url: fjardabyggdHoursUrl, heading: "Sundlaug Fáskrúðsfjarðar" },
  stodvarfjordur: { url: fjardabyggdHoursUrl, heading: "Sundlaug Stöðvarfjarðar" },
  breiddalur: { url: fjardabyggdHoursUrl, heading: "Sundlaug Breiðdals" },
};

export const isFjardabyggdPool = slug => Object.hasOwn(fjardabyggdPools, slug);

// Exact season labels captured from the live page. Winter labels are
// asserted exactly; summer labels are asserted exactly too (a changed summer
// label throws so a human reviews the new season — summer is outside the
// edition window, so only the label, not the times, is asserted).
const WINTER_LABELS = ["Vetur 01.09.-31.05", "Vetur 01.09.-14.05"];
const SUMMER_LABELS = ["Sumar 01.06.-31.08", "Sumar 15.05.-31.08", "Sumar 01.06.-15.09"];

// Parse one season row ("Vetur 01.09.-31.05 | 07:00-20:00 | ...") into a week.
// Every cell must be one interval or Lokað; anything else throws.
function parseSeasonRow(row) {
  if (row.length !== 8) throw new Error("Unexpected Fjarðabyggð timetable row: " + row.join(" | "));
  return row.slice(1).map(cell => icelandInterval(cell));
}

// The pool's timetable table, inside its section.accordion: the pool
// name is a <label> (exact match — the page also has empty/form labels),
// and the section holds the description <p> + the one timetable.
function poolTimetable($, heading) {
  const labels = $("label").toArray().filter(node => normalized($(node).text()) === normalized(heading));
  if (labels.length !== 1) throw new Error("Missing Fjarðabyggð pool label: " + heading);
  const section = $(labels[0]).closest("section.accordion");
  if (!section.length) throw new Error("Missing Fjarðabyggð pool section: " + heading);
  const tables = readTables($, [section[0]]);
  if (tables.length !== 1) throw new Error("Expected exactly one Fjarðabyggð timetable for " + heading);
  const notice = section.clone();
  notice.find("table").remove();
  return { rows: tables[0], description: normalized(notice.text()) };
}

const festiveDate = /(?:jól|gamlárs|áramót|nýárs|desember|janúar|christmas|new year|\d{1,2}[./](?:12|0?1)(?:[.\s]|$)|20\d{2}-(?:12|01)-\d{2})/iu;
const stodvarVenue = /\bstöðvarf(?:jörður|jarðar|irði)\b/iu;
const venueOperation = /(?:opið|opin|opnun|opnar|opnum|lokun|lokað|lokuð|lokar|breyt)/iu;

function hasStodvarHolidayNotice($) {
  const page = $("main").clone();
  if (page.length !== 1) return true;
  page.find("script,style,template,[hidden],[aria-hidden=true]").remove();
  // Ignore normal timetables, but not a separately posted venue alert.
  page.find("section.accordion").filter((_, node) =>
    $(node).find("label").toArray().some(label =>
      Object.values(fjardabyggdPools).some(pool => normalized($(label).text()) === normalized(pool.heading)))).remove();
  const completeNotice = text => stodvarVenue.test(text) && festiveDate.test(text) && venueOperation.test(text);
  for (const wrapper of page.find("article,section,aside,[role=alert]").toArray()) {
    const node = $(wrapper);
    const blocks = node.find("h1,h2,h3,h4,h5,h6,p,li").toArray().map(block => $(block).text());
    if (!node.find("article,section,aside,[role=alert]").length
      && completeNotice(normalized([node.text(), ...blocks].join(" ")))) return true;
  }
  let heading = "";
  for (const node of page.find("h1,h2,h3,h4,h5,h6,aside,[role=alert],p,li").toArray()) {
    const text = normalized($(node).text());
    if (!text) continue;
    if (/^h[1-6]$/u.test(node.name)) heading = text;
    if ((stodvarVenue.test(text) || stodvarVenue.test(heading))
      && (festiveDate.test(text) || festiveDate.test(heading)) && venueOperation.test(text)) return true;
  }
  return false;
}

export const fjardabyggdHolidayUrl="https://www.fjardabyggd.is/frettir/opnunartimi-stofnana-fjardabyggdar-um-jol-og-aramot";
const holidayTitle="Opnunartími stofnana Fjarðabyggðar um jól og áramót";
const holidayPools={
  "stefanslaug-nordfjordur":{heading:"Stefánslaug",pin:["Stefánslaug Norfirði","","7300","Stefánslaug Norfirði","Miðstræti 15, 740 Neskaupstaður","outdoor",false]},
  eskifjordur:{heading:"Sundlaug Eskifjarðar",pin:["Sundlaug Eskifjarðar","","7300","Sundlaug Eskifjarðar","Dalbraut 3a, 735 Eskifjörður","outdoor",false]},
  faskrudsfjordur:{heading:"Sundlaug Fáskrúðsfjarðar",pin:["Sundlaugin Fáskrúðsfirði","","7300","Sundlaugin Fáskrúðsfirði","Skólavegur 41, 750 Fáskrúðsfjörður","indoor",false]},
};
const holidays=[
  ["Þorláksmessa, 23. desember","2026-12-23","2026-12-23"],
  ["Aðfangadagur, 24. desember","2026-12-24","2026-12-24"],
  ["Jóladagur og annar í jólum, 25.–26. desember","2026-12-25","2026-12-26"],
  ["27. desember","2026-12-27","2026-12-27"],
  ["28.–30. desember","2026-12-28","2026-12-30"],
  ["Gamlársdagur, 31. desember","2026-12-31","2026-12-31"],
  ["Nýársdagur, 1. janúar","2027-01-01","2027-01-01"],
];
const faskrudHoliday=[holidays[0],["24.–27. desember","2026-12-24","2026-12-27"],...holidays.slice(4)];
function parseHoliday(html,slug,source) {
  const $=load(html);
  if ($("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==fjardabyggdHolidayUrl||
      $("h1").length!==1||normalized($("h1").text())!==holidayTitle||
      !$("p").toArray().some(e=>isVisibleIcelandEvidence($,e)&&normalized($(e).text())===
      "Hér má sjá opnunartíma bókasafna, sundlauga, íþróttamiðstöðva, líkamsræktar og bæjarskrifstofa Fjarðabyggðar um jól og áramót 2026–2027."))
    throw Error("Wrong Fjarðabyggð holiday article");
  const name=holidayPools[slug].heading;
  const heading=$("h3").filter((_,e)=>normalized($(e).text())===name);
  const scope=heading.next("figure.table");
  const tables=readTables($,scope.toArray());
  const dates=slug==="faskrudsfjordur"?faskrudHoliday:holidays;
  const rows=tables[0];
  if(heading.length!==1||!isVisibleIcelandEvidence($,heading[0])||scope.length!==1||tables.length!==1||
    rows.length!==dates.length+1||rows[0].join("|")!=="Dagur|Opnunartími"||
    rows.slice(1).some((r,i)=>r.length!==2||r[0]!==dates[i][0]))throw Error("Fjarðabyggð holiday table changed: "+name);
  const specialHours={url:fjardabyggdHolidayUrl,checkedAt:source.checkedAt};
  return rows.slice(1).flatMap((row,i)=>{
    const [,from,to]=dates[i];
    const intervals=icelandInterval(row[1]);
    return Array.from({length:Math.round((Date.parse(to)-Date.parse(from))/86400000)+1},(_,n)=>{
      const date=new Date(Date.parse(from)+n*86400000).toISOString().slice(0,10);
      return {from:date,to:date,kind:"swim",intervals,source:specialHours};
    });
  });
}
async function holidaySource({fetchImpl,source}) {
  const today=checkEdition(source);
  if(today<"2026-12-17"||today>"2027-01-01")return undefined;
  return fetchNordicSource(fjardabyggdHolidayUrl,{fetchImpl});
}

export function parseFjardabyggdPool(html, source, slug, holiday) {
  const today=checkEdition(source);
  const pool = fjardabyggdPools[slug];
  if (!pool) throw new Error("Unknown Fjarðabyggð pool: " + slug);
  const $ = load(html);
  const { rows, description } = poolTimetable($, pool.heading);
  const winter = rows.filter(row => (row[0] ?? "").startsWith("Vetur "));
  const summer = rows.filter(row => (row[0] ?? "").startsWith("Sumar "));
  if (winter.length !== 1 || summer.length !== 1) {
    throw new Error("Missing Fjarðabyggð winter/summer rows for " + pool.heading);
  }
  requireSeasonLabel(winter[0][0], WINTER_LABELS);
  requireSeasonLabel(summer[0][0], SUMMER_LABELS);
  // Summer is outside the edition window: assert the row parses (a garbled
  // summer row means the page changed shape) but do not publish its times.
  parseSeasonRow(summer[0]);
  const week = parseSeasonRow(winter[0]);
  // A new winter opening or a venue-specific holiday notice must not be
  // overridden by the seasonal closure rule. Read only the venue accordion.
  const seasonalClosure = slug === "stodvarfjordur" && winter[0][0] === "Vetur 01.09.-14.05"
    && week.every(day => day.length === 0) && /\bOpin á sumrin\./iu.test(description)
    && !festiveDate.test(description) && !hasStodvarHolidayNotice($);
  const covered=Object.hasOwn(holidayPools,slug);
  if(covered&&today>="2026-12-17"&&today<="2027-01-01"&&!holiday)throw Error("Missing published Fjarðabyggð holiday article");
  const dated=covered&&holiday?parseHoliday(holiday,slug,source):undefined;
  return {
    hours: [regularHours("Almennur opnunartími", "swim", week, EDITION_START, EDITION_END, source)],
    exceptions: dated ?? (seasonalClosure
      ? CHRISTMAS_DATES.map(day => ({ from: day, to: day, kind: "swim", intervals: [] }))
      : unconfirmedExceptions(CHRISTMAS_DATES)),
    ...(dated?{specialHours:{url:fjardabyggdHolidayUrl,checkedAt:source.checkedAt}}:covered&&today>"2027-01-01"?{preserveExistingExceptions:true}:{}),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves all five pools.
export function fjardabyggdVenuesForRefresh() {
  return Object.entries(fjardabyggdPools).map(([slug, { url }]) => ({
    slug, url,
    ...(holidayPools[slug]&&{extraUrl:fjardabyggdHolidayUrl,extra:holidaySource,
      destination:(facility,section)=>facility.sections.length===1&&
        matchesNordicReviewPin(facility,section,holidayPools[slug].pin)&&
        (section.website==="https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar"||
         slug==="faskrudsfjordur"&&section.website==="https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar#accordion-sundlaug-faskrudsfjardar"),
    }),
    parse: (html, source, id, extra) => parseFjardabyggdPool(html, source, id, extra),
  }));
}
