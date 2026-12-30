// Skeiða- og Gnúpverjahreppur — Neslaug (Árnes) + Skeiðalaug (Brautarholt).
// Sources:
//   https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi
//   https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti
// Captured 2026-12-08 (search results; rendered text). Both pages carry
// the hours as a TABLE ("Opnunartímar | Kl"), so this module asserts
// table rows (not list lines).
//
// Neslaug winter 1 Sep 2026–31 May 2027: weekends only, Sat–Sun
// 10:00–17:00, weekdays closed (municipal news 1 Sep 2026 confirms;
// the official table lists only the two weekend rows, and the
// sundlaugar.is mirror lists Mon–Fri Lokað). 12.5×12.5 m hexagonal
// outdoor pool (opened 1998), hot tub; prices adult 1,500 kr, 11–18
// 500 kr, 0–10 free, 67+/disabled 500 kr, 10-visit 9,900 kr, annual
// 40,000 kr; manager Viktoría Rós Guðmundsdóttir, 486 6117,
// viktoriaros@skeidgnup.is; sales stop 30 min before close. Easter
// 2026 (municipal news 31 Mar 2026): daily 11:00–18:00. Summer hours
// on Facebook only — unknown.
// Skeiðalaug: Mon–Fri 16:00–22:00, Sat–Sun 10:00–22:00; gym daily
// 06:00–22:00 (not parsed — gym hours differ). 16.68×8 m pool, opened
// 15 Nov 1975, architect Jes Einar Þorsteinsson; renovated 2023–2024
// (infrared sauna, dry sauna, indoor cold tub, 2 new large hot tubs,
// one with massage); now a wellness pool; phone 486 5500. Prices:
// adult 3,000 kr, 11–18 500 kr, 67+/disabled 1,500 kr, shower-only
// 500 kr, 10-visit adult 9,900 kr, 30-visit 18,900 kr, 10-visit child
// 2,900 kr, 30-visit child 4,900 kr, annual 40,000 kr (includes gym),
// ≤10 free; sales stop 30 min before close. Easter 2026: daily
// 16:00–22:00. sundlaugar.is says "open every day from 16:00–22:00" —
// wrong for weekends (10:00–22:00); official table wins.
// Christmas 2026 unpublished for both pools.
//
// Validation status: asserted-lines / asserted-table pattern (see shared
// module) — the exact captured table rows must all be present verbatim
// in the fetched page, else the parse throws. Heading levels / exact
// table markup NOT verified — live validation on Lenovo is still
// outstanding. Wired 2026-12-09 into scripts/prepare-nordic-catalogue.mjs
// via scripts/iceland-pool-hours-registry.mjs.

import { load } from "cheerio";
import {
  assertCapturedLines, assertCapturedTableRows, buildWeek, checkEdition,
  CHRISTMAS_DATES, dateIn, EDITION_END, EDITION_START, interval, normalized, pageLines, pageTables,
  parseWeekdayLine, regularHours, unconfirmedExceptions,
} from "./iceland-pool-hours-shared.mjs";

export const skeidgnupHoursUrls = {
  neslaug: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi",
  skeidalaug: "https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/skeidalaug-i-brautarholti",
};

// Catalogue ids are NOT in this module: they live in
// public/pilots/is/catalog.v1.json and must be mapped at wiring time.
export const skeidgnupPools = {
  neslaug: { url: skeidgnupHoursUrls.neslaug },
  skeidalaug: { url: skeidgnupHoursUrls.skeidalaug },
};

export const isSkeidgnupPool = slug => Object.hasOwn(skeidgnupPools, slug);

const TABLE_ROWS = {
  neslaug: [
    ["Laugardaga", "10:00-17:00"],
    ["Sunnudaga", "10:00-17:00"],
  ],
  skeidalaug: [
    ["Mánudagar", "16:00-22:00"],
    ["Þriðjudagar", "16:00-22:00"],
    ["Miðvikudagar", "16:00-22:00"],
    ["Fimmtudagar", "16:00-22:00"],
    ["Föstudagar", "16:00-22:00"],
    ["Laugardaga", "10:00-22:00"],
    ["Sunnudagar", "10:00-22:00"],
  ],
};

// Neslaug's official table lists only the weekend rows; the weekday
// closure is established by the municipal winter news (1 Sep 2026,
// weekend hours only) and the sundlaugar.is mirror (Mon–Fri Lokað).
const NESLAUG_WEEKDAY_CLOSED = [
  "Mánudaga Lokað",
  "Þriðjudaga Lokað",
  "Miðvikudaga Lokað",
  "Fimmtudaga Lokað",
  "Föstudaga Lokað",
];

const NESLAUG_SEASON_LABEL = "Vetraropnun 1. september 2026 til 31. maí 2027.";
const NESLAUG_WINTER_START = "2026-09-01";
const NESLAUG_WINTER_END = "2027-05-31";
const TICKET_CUTOFF = "Hætt er að selja ofan í laugina hálftíma fyrir lokun.";

function weekFromTableRows(rows) {
  return buildWeek(rows.map(([label, value]) => parseWeekdayLine(`${label} ${value}`)));
}

// The new municipal edition separates annual hours from the holiday
// block. A dated closure must also stop the independent ticket programme.
function municipalWinter($, source, slug) {
  checkEdition(source);
  const nes = slug === "neslaug";
  const title = nes ? "Neslaug í Árnesi" : "Skeiðalaug í Brautarholti";
  const lines = pageLines($);
  const tables = pageTables($);
  const body = $(".entryContent");
  if (source.url !== skeidgnupHoursUrls[slug] || $("h1").length !== 1 || !lines.includes(title) ||
      body.length !== 1 || !lines.includes(TICKET_CUTOFF)) throw Error("Unexpected Skeiða pool identity or cutoff");
  const content = normalized(body.text());
  const ticket = day => day?.map(({start,end}) => {
    if (end - start <= 30) throw Error("Invalid Skeiða ticket window");
    return {start,end:end - 30};
  }) ?? null;
  const hours = [], exceptions = [];
  const season = (label,from,to,week) => hours.push(
    regularHours(label,"swim",week,from,to,source),
    regularHours("Miðasala","entry",week.map(ticket),from,to,source));
  const special = (from, slots) => {
    for (const kind of ["swim","entry"]) exceptions.push({from,to:from,kind,
      ...(slots === null ? {unconfirmed:true} : {intervals:kind === "entry" ? ticket(slots) : slots})});
  };
  if (nes) {
    const year = ["Nýr opnunartími í Neslaug 2027", "1.janúar - 31.mars: Lokað",
      "1.apríl - 31.maí: Laugardaga 10:00-16:00", "1.júní - 31.ágúst: Alla daga 11:00 -18:00",
      "1.sept -31.okt: Laugardaga 10:00-16:00", "1.nóv -31.des: Lokað"];
    assertCapturedLines(lines, year);
    if (!content.includes(year.join(" ")) || tables.filter(t => t[0]?.[0] === "Jól & áramót 2026").length !== 1) {
      throw Error("Unexpected Neslaug annual schedule");
    }
    const rows = tables.find(t => t[0]?.[0] === "Jól & áramót 2026");
    if (rows.length !== 4 || rows[1].join("|") !== "23. - 26. desember|Lokað" ||
        rows[2].join("|") !== "27. desember|10:00-17:00" || rows[3].join("|") !== "28.- 31. mars 2027|Lokað") {
      throw Error("Unexpected Neslaug holiday table");
    }
    // The final row says March, not December. Do not guess its intended
    // dates. In the spring and autumn only Saturday hours are explicit.
    const closed = Array.from({length:7}, () => []);
    const saturday = Array.from({length:7}, (_,i) => i === 5 ? [interval("10-16")] : null);
    season("Vetrarlokun","2027-01-01","2027-03-31",closed);
    season("Voropnun","2027-04-01","2027-05-31",saturday);
    season("Sumaropnun","2027-06-01","2027-08-31",Array.from({length:7}, () => [interval("11-18")]));
    season("Haustopnun","2027-09-01","2027-10-31",saturday);
    season("Vetrarlokun","2027-11-01","2027-12-31",closed);
    for (const day of [23,24,25,26]) special("2026-12-" + day, []);
    special("2026-12-27", [interval("10-17")]);
    for (const day of [28,29,30,31]) special("2026-12-" + day, null);
    special("2027-01-01", []);
  } else {
    const blocks = tables.filter(t => t[0]?.[0].startsWith("Opnunartímar"));
    const headings = ["Opnunartímar 1. janúar - 31. maí", "Opnunartímar 1. júní - 31. ágúst",
      "Opnunartímar 1. september - 31. desember"];
    if (blocks.length !== 3 || blocks.some((t,i) => t[0][0] !== headings[i] || t.length !== (i === 1 ? 3 : 2)) ||
        blocks[0][1].join("|") !== "Alla daga vikunnar|16:00-22:00" ||
        blocks[2][1].join("|") !== "Alla daga vikunnar|16:00-22:00" ||
        blocks[1][1].join("|") !== "Alla virka daga|16:00-22:00" ||
        blocks[1][2].join("|") !== "Laugardaga & Sunnudaga|10:00-22:00") throw Error("Skeiðalaug seasons changed");
    const festive = ["Opnunartímar yfir jól og áramót 2026:", "23 Desember: 16:00–22:00", "24 Desember: 10:00–14:00",
      "25-26 Desember: Lokað", "27 Desember: 10:00–22:00", "28–30 Desember: 16:00–22:00",
      "31 Desember: 10:00–14:00", "1 Janúar: 16:00–22:00"];
    assertCapturedLines(lines, festive);
    if (!content.includes(festive.join(" "))) throw Error("Skeiðalaug holiday dates changed");
    season("Sundlaug","2026-12-23",EDITION_END,Array.from({length:7}, () => [interval(blocks[0][1][1])]));
    for (const day of [23,24,25,26,27,28,29,30,31]) {
      special("2026-12-" + day, day === 25 || day === 26 ? [] :
        [interval(day === 24 || day === 31 ? "10-14" : day === 27 ? "10-22" : "16-22")]);
    }
    special("2027-01-01", [interval("16-22")]);
  }
  return {hours, exceptions};
}

export function parseSkeidgnupPool(html, source, slug) {
  if (!isSkeidgnupPool(slug)) throw new Error("Unknown Skeiða- og Gnúpverjahreppur pool: " + slug);
  const isWinterSchedule = slug === "neslaug";
  const validFrom = isWinterSchedule ? NESLAUG_WINTER_START : EDITION_START;
  const validTo = isWinterSchedule ? NESLAUG_WINTER_END : EDITION_END;
  if (isWinterSchedule) {
    const today = dateIn(source);
    if (today < validFrom || today > validTo) throw new Error("Neslaug winter timetable is outside its published dates");
  } else {
    checkEdition(source);
  }
  const $ = load(html);
  const lines = pageLines($);
  const tables = pageTables($);
  if (lines.includes("Nýr opnunartími í Neslaug 2027") || lines.includes("Opnunartímar yfir jól og áramót 2026:")) {
    return municipalWinter($, source, slug);
  }
  assertCapturedTableRows(tables, TABLE_ROWS[slug]);
  assertCapturedLines(lines, [TICKET_CUTOFF]);
  let week;
  if (slug === "neslaug") {
    // Season label must be present (anchors the winter dates), then the
    // two weekend rows plus the documented weekday closure.
    assertCapturedLines(lines, [NESLAUG_SEASON_LABEL]);
    week = buildWeek([
      ...NESLAUG_WEEKDAY_CLOSED.map(line => parseWeekdayLine(line)),
      ...TABLE_ROWS.neslaug.map(([label, value]) => parseWeekdayLine(`${label} ${value}`)),
    ]);
  } else {
    week = weekFromTableRows(TABLE_ROWS[slug]);
  }
  const ticketWeek = week.map(slots => slots.map(({ start, end }) => ({ start, end: end - 30 })));
  return {
    hours: [
      regularHours(isWinterSchedule ? "Vetraropnun" : "Sundlaug", "swim", week, validFrom, validTo, source),
      regularHours("Miðasala", "entry", ticketWeek, validFrom, validTo, source),
    ],
    exceptions: unconfirmedExceptions(CHRISTMAS_DATES),
  };
}

// Descriptors for refreshNordicVenues() (see nordic-source-resilience.mjs).
export function skeidgnupVenuesForRefresh() {
  return Object.entries(skeidgnupPools).map(([slug, { url }]) => ({
    slug, url, parse: (html, source, id) => parseSkeidgnupPool(html, source, id),
  }));
}
