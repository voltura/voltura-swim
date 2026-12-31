// Mosfellsbær — Lágafellslaug + Varmárlaug.
// Source: https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/
// Captured 2026-12-08 (search results; rendered text).
//
// Lágafellslaug winter: Mon–Fri 06:30–22:00 (desk open to 22:30),
// Sat–Sun 08:00–21:00. The weekend 21:00 close is NEW and permanent
// per municipal news 16 Oct 2026 ("Lengri helgaropnun í Lágafellslaug
// komin til að vera"); the sports-centre page on mos.is still says
// weekends 08:00–19:00 and sundlaugar.is / Visit Reykjavík say 19:00 —
// stale. Facilities: 25 m competition pool, indoor pool (adjustable
// floor, school swim Mon/Thu/Fri to 18:00, Tue/Wed to 20:00),
// children's + wading pools, 3 slides, 2 hot tubs, massage tub, cold
// tub, steam, infrared steam, traditional steam; phone 517-6080,
// Lækjarhlíð 1a.
// Varmárlaug winter: Mon–Fri 06:30–08:00 & 15:00–21:30, Sat 08:00–17:00,
// Sun 08:00–16:00; pool, children's pool, sauna, steam, infrared cabin,
// 2 hot tubs (one massage), play equipment; phone 566-6754.
// Prices: adult single 1,300 kr, 10-visit 5,850 kr, annual 44,500 kr.
// Summer hours unknown. The named municipal Christmas 2026 panel was
// subsequently verified on 30 December; keep its two venue columns separate.
//
// Validation status: validated against the live page's raw HTML
// 2026-12-09. Each pool's hours are one combined line: Lágafellslaug
// carries the desk note in parentheses ("afgreiðslan er opin til kl.
// 22:30" — the desk, not the pool), Varmárlaug carries a "Vetraropnun"
// prefix. Both are stripped before parsing with parseDayValuePairs.
// The page writes soft hyphens in places (handled by normalized()).
// Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs via
// scripts/iceland-pool-hours-registry.mjs. Live validation on Lenovo is
// still outstanding before relying on the wired venues in production.

import { load } from "cheerio";
import { isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import {
  checkEdition, CHRISTMAS_DATES, EDITION_END,
  EDITION_START, pageLines, parseDayValuePairs, regularHours, readTables, normalized, icelandInterval,
  unconfirmedExceptions, weekFromPairs,
} from "./iceland-pool-hours-shared.mjs";

export const mosfellsbaerHoursUrl = "https://mos.is/mannlif/ithrottir-og-utivist/sundlaugar/";

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const mosfellsbaerPools = {
  lagafellslaug: { url: mosfellsbaerHoursUrl },
  varmarlaug: { url: mosfellsbaerHoursUrl },
};

export const isMosfellsbaerPool = slug => Object.hasOwn(mosfellsbaerPools, slug);

// Live pageLines lines, verbatim from the raw HTML 2026-12-09.
const WINTER_LINES = {
  lagafellslaug: "Mán. – fös. kl. 6:30 – 22:00 (afgreiðslan er opin til kl. 22:30) Lau. – sun. kl. 08:00 – 21:00",
  varmarlaug: "Vetraropnun Mán. – fös. kl. 06:30 – 08:00 og 15:00 – 21:30 Lau. kl. 08:00 – 17:00 Sun. kl. 08:00 – 16:00",
};

const holidayHeading="Afgreiðslutímar um jól og áramót 2026";
const dateLabels=["23. des.","24. des.","25. des.","26. des.","31. des.","1. jan."];
const pins={
  lagafellslaug:["Lágafellslaug","","1604","Lágafellslaug","Lækjarhlíð 1a, 270 Mosfellsbæ","mixed",false],
  varmarlaug:["Varmárlaug","","1604","Varmárlaug","Mosfellsbæ, 270 Mosfellsbæ","mixed",false],
};
function holidayExceptions($,slug,today) {
  const title=$("h3 button[aria-controls]").filter((_,e)=>normalized($(e).text())===holidayHeading);
  if (!title.length) {
    if (today >= "2026-12-30" && today <= "2027-01-01") throw Error("Missing published Mosfellsbær 2026 holiday timetable");
    return undefined;
  }
  const id=title.attr("aria-controls");
  const answer=$("[id]").filter((_,e)=>$(e).attr("id")===id);
  if (title.length!==1||!isVisibleIcelandEvidence($,title[0])||!id||
      answer.length!==1||answer.attr("role")!=="region"||answer.attr("aria-labelledby")!==title.attr("id")||
      !isVisibleIcelandEvidence($,answer[0])) throw Error("Unexpected Mosfellsbær holiday accordion");
  const tables=readTables($,answer.find("table").toArray());
  const rows=tables[0]?.filter(row=>row.length>0);
  if (tables.length!==1||rows.length!==7||rows[0].join("|")!=="Dags.|Lágafellslaug|Varmárlaug"||
      rows.slice(1).some((row,i)=>row.length!==3||row[0]!==dateLabels[i])) throw Error("Changed Mosfellsbær holiday dates or pool columns");
  const column=slug==="lagafellslaug"?1:2;
  return rows.slice(1).map((row,i)=>({from:CHRISTMAS_DATES[i],to:CHRISTMAS_DATES[i],kind:"swim",intervals:icelandInterval(row[column])}));
}

export function parseMosfellsbaerPool(html, source, slug) {
  const today=checkEdition(source);
  if (!isMosfellsbaerPool(slug)) throw new Error("Unknown Mosfellsbær pool: " + slug);
  const $ = load(html);
  const lines = pageLines($);
  if (!lines.includes(WINTER_LINES[slug])) {
    throw new Error("Missing captured Mosfellsbær winter line: " + WINTER_LINES[slug]);
  }
  let rest = WINTER_LINES[slug];
  if (slug === "lagafellslaug") {
    // Drop the desk-hours parenthetical (the desk is not the pool).
    rest = rest.replace(/ \([^)]*\)/u, "");
  } else {
    rest = rest.replace(/^Vetraropnun /u, "");
  }
  const holiday=holidayExceptions($,slug,today);
  return {
    hours: [regularHours("Vetraropnun", "swim", weekFromPairs(parseDayValuePairs(rest)), EDITION_START, EDITION_END, source)],
    exceptions: holiday ?? unconfirmedExceptions(CHRISTMAS_DATES),
    ...(holiday ? {specialHours:source} : today>"2027-01-01" ? {preserveExistingExceptions:true} : {}),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
// One shared download serves both pools.
export function mosfellsbaerVenuesForRefresh() {
  return Object.entries(mosfellsbaerPools).map(([slug, { url }]) => ({
    slug, url,
    destination:(facility,section)=>facility.sections.length===1&&section.website===url&&
      matchesNordicReviewPin(facility,section,pins[slug]),
    parse: (html, source, id) => parseMosfellsbaerPool(html, source, id),
  }));
}
