// Norðurþing — Húsavík + Raufarhöfn.
// Sources:
//   https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur
//   https://www.nordurthing.is/is/moya/page/opnunartimar-stofnana
// Captured 2026-12-08 (search results; rendered text).
//
// Húsavík ("Opnunartími 2026", change from 1 Mar 2026, news 18 Feb 2026):
// Mon–Thu 07:15–20:15, Fri 07:15–17:45, weekends 10:00–16:15 —
// year-round 2026 pattern, no summer split on the official page.
// sundlaugar.is summer (10 Jun–10 Aug) weekends 10:00–17:00 is the
// stale 2025 pattern; leika.is / mapoficeland "17:15" is unsupported
// anywhere official — do not use. Facilities: 16.67 m pool, small
// warmer children's pool, 2 hot tubs (one massage), 1 big slide + 2
// smaller in summer, school swim, ~76,000 visits/year; prices adult
// 1,300 kr, child 6–17 520 kr, senior 780 kr; Laugarbrekka 2, desk
// 464 6190, sundlaug@nordurthing.is, manager Harpa Steingrímsdóttir
// 464 6196. Entry stops 30 min before close. Key-card access 06:00–
// 22:00 daily for members (not public hours). Closed only 3 days/year
// (1 May, Christmas Day, New Year's Day) per council minutes Feb 2026
// — so 26 Dec, 24 Dec, 31 Dec are open with unpublished special hours.
// Easter 2026 (sundlaugar PDF): Skírdagur–Easter Day 10–14, Easter Mon
// 10–16:15. Closed 4–12 Jun 2026 for maintenance. Ferdalag /
// northiceland carry ancient hours (06:45–21:00 summer / split winter)
// — stale since the Feb 2026 change. Christmas 2026 unpublished
// (latest dated notice 19 Dec 2025 — reference only).
// Raufarhöfn (institutions page): Mon/Wed/Fri 17:00–19:00,
// Sat 14:00–16:30, other days closed. Christmas 2026 unpublished.
//
// A 15 December 2026 municipal bulletin supplies the holiday programmes below.
// Validation status: validated against the live pages' raw HTML
// 2026-12-09. Húsavík's hours are one combined line under "Opnunartími
// 2026:" on its own page. Raufarhöfn's hours are one combined line on
// the institutions page ("Sundlaug Raufarhafnar ..."), which lists
// open days only — Tue/Thu/Sun are closed by omission (see below).
// Both are parsed with parseDayValuePairs. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, elementLines, interval, normalized, pageLines, parseDayValuePairs, regularHours,
  unconfirmedExceptions, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const nordurthingHoursUrls = {
  husavik: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur",
  raufarhofn: "https://www.nordurthing.is/is/moya/page/opnunartimar-stofnana",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const nordurthingPools = {
  husavik: { url: nordurthingHoursUrls.husavik },
  raufarhofn: { url: nordurthingHoursUrls.raufarhofn },
};

export const isNordurthingPool = slug => Object.hasOwn(nordurthingPools, slug);

// Live pageLines lines, verbatim from the raw HTML 2026-12-09.
const WINTER_LINES = {
  husavik: "Opnunartími 2026: Mán – Fim: 07:15-20:15 Föstudagur: 07:15 – 17:45 Lau-Sun: 10:00 – 16:15",
  raufarhofn: "Sundlaug Raufarhafnar Mánudaga, miðvikudaga og föstudaga: 17:00-19:00 Laugardaga: 14:00-16:30",
};
const WINTER_PREFIXES = {
  husavik: "Opnunartími 2026: ",
  raufarhofn: "Sundlaug Raufarhafnar ",
};
// Days the Raufarhöfn line leaves unlisted: the institutions page
// lists open days only, so an unlisted day is closed. Only filled in
// when absent — if the operator ever opens one, its hours parse.
const RAUFARHOFN_CLOSED = [1, 3, 6];

export const nordurthingHolidayUrl = "https://www.nordurthing.is/is/frettir/opnunartimi-yfir-hatidirnar-1";
const holidayPools = {
  husavik: { heading: "Sundlaug Húsavíkur", website: nordurthingHoursUrls.husavik,
    pin: ["Sundlaug Húsavíkur", "", "6100", "Sundlaug Húsavíkur", "Laugarbrekku 2, 640 Húsavík", "outdoor", false] },
  raufarhofn: { heading: "Sundlaugin á Raufarhöfn", website: "https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki",
    pin: ["Sundlaug Raufarhafnar", "", "6100", "Sundlaug Raufarhafnar", "Skólabraut, 675 Raufarhöfn", "mixed", false] },
};
const articleDates = ["23. desember", "24. desember", "25. desember", "26. desember", "31. desember", "1. janúar"];

function holidayExceptions(html, source, slug) {
  const $ = load(html);
  const title = $("main h1").filter((_,e)=>normalized($(e).text())==="Opnunartími yfir hátíðirnar");
  const date = $("main .news__entry .entryInfo .date").filter((_,e)=>normalized($(e).text())==="15.12.2026");
  if (title.length!==1 || date.length!==1 || !isVisibleIcelandEvidence($,title[0]) || !isVisibleIcelandEvidence($,date[0]) ||
      new URL($('link[rel="canonical"]').attr("href") ?? "", nordurthingHolidayUrl).href!==nordurthingHolidayUrl ||
      !$('link[rel="canonical"]').attr("href")) throw Error("Wrong Norðurþing holiday article");
  const paragraphs = $("main .news__entry .entryContent p").filter((_,e)=>
    normalized($(e).children("strong").first().text())===holidayPools[slug].heading);
  const lines=elementLines($,paragraphs.toArray());
  if (paragraphs.length!==1 || !isVisibleIcelandEvidence($,paragraphs[0]) || lines[0]!==holidayPools[slug].heading ||
      lines[7]!=="Aðra daga er hefðbundinn opnunartími") throw Error("Missing Norðurþing named holiday programme");
  const specialHours={url:nordurthingHolidayUrl,checkedAt:source.checkedAt};
  return CHRISTMAS_DATES.map((day,i)=>{
    const row=lines[i+1];
    const exception={from:day,to:day,kind:"swim",source:specialHours};
    // The operator's pool paragraph explicitly says 31 January, not
    // December. The following library paragraph is not pool evidence.
    if (slug==="raufarhofn" && i===4 && row==="31. janúar: lokað") return {...exception,unconfirmed:true};
    const prefix=articleDates[i]+": ";
    if(!row?.startsWith(prefix))throw Error("Incomplete Norðurþing holiday programme: "+day);
    const value=row.slice(prefix.length);
    if(value==="lokað")return {...exception,intervals:[]};
    if(!/^opið (?:frá )?/u.test(value))throw Error("Invalid Norðurþing holiday interval");
    return {...exception,intervals:[interval(value.replace(/^opið (?:frá )?/u,""))]};
  });
}
async function holidaySource({fetchImpl,source}) {
  const today=checkEdition(source);
  if(today<"2026-12-15"||today>"2027-01-01")return undefined;
  return fetchNordicSource(nordurthingHolidayUrl,{fetchImpl});
}

export function parseNordurthingPool(html, source, slug, holiday) {
  const today=checkEdition(source);
  if (!isNordurthingPool(slug)) throw new Error("Unknown Norðurþing pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(WINTER_LINES[slug])) {
    throw new Error("Missing captured Norðurþing winter line: " + WINTER_LINES[slug]);
  }
  const pairs = parseDayValuePairs(WINTER_LINES[slug].slice(WINTER_PREFIXES[slug].length));
  if (slug === "raufarhofn") {
    for (const index of RAUFARHOFN_CLOSED) if (!pairs.has(index)) pairs.set(index, []);
  }
  if(today>="2026-12-15"&&today<="2027-01-01"&&!holiday)throw Error("Missing Norðurþing holiday article");
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromPairs(pairs), EDITION_START, EDITION_END, source)],
    exceptions: holiday ? holidayExceptions(holiday,source,slug) : unconfirmedExceptions(CHRISTMAS_DATES),
    ...(holiday?{specialHours:{url:nordurthingHolidayUrl,checkedAt:source.checkedAt}}:
      today>"2027-01-01"?{preserveExistingExceptions:true}:{}),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function nordurthingVenuesForRefresh() {
  return Object.entries(nordurthingPools).map(([slug, { url }]) => ({
    slug, url, extraUrl:nordurthingHolidayUrl,extra:holidaySource,
    destination:(facility,section)=>facility.sections.length===1&&matchesNordicReviewPin(facility,section,holidayPools[slug].pin)&&section.website===holidayPools[slug].website,
    parse: (html, source, id, extra) => parseNordurthingPool(html, source, id, extra),
  }));
}
