import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";

const text = value => value.replace(/\s+/gu, " ").trim();
const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const rowsOf = ($, selector) => $(selector).find("tr").toArray().map(row =>
  $(row).children("th, td").toArray().map(cell => text($(cell).text())));

function document(html, source) {
  const $ = load(html);
  if ($('link[rel="canonical"]').attr("href") !== source.url) {
    throw new Error("Unexpected timetable canonical URL: " + source.url);
  }
  return $;
}

function interval(value) {
  const match = /^(\d{1,2})[.:]([0-5]\d)\s*(?:[-–]|til)\s*(\d{1,2})[.:]([0-5]\d)$/u.exec(value);
  if (!match) throw new Error("Unexpected Danish time range: " + value);
  const [, sh, sm, eh, em] = match.map(Number);
  const start = sh * 60 + sm, end = eh * 60 + em;
  if (start >= end || end > 1440) throw new Error("Invalid Danish time range: " + value);
  return { start, end };
}

const egelundUrl = "https://bmi-egelund.dk/svomning/abningstider/";
const centrumUrl = "https://www.svendborgsvoemmeland.dk/da/svoemmehal/aabningstider/";
const vallensbaekUrl = "https://vandogidraetsby.vallensbaek.dk/svoemmehallen/aabningstider-og-priser";
const hinnerupUrl = "https://hinnerupbadet.dk/abningstider/";
const nordvestUrl = "https://nordvestbadet.silkeborg.dk/aabningstider";

function parseEgelund(html, source) {
  const $ = document(html, source);
  const heading = $("h4").filter((_, node) => text($(node).text()) === "Offentlig svømning");
  const schedule = heading.nextAll("p").toArray().map(node => text($(node).text()));
  const notices = $("h4").toArray().map(node => text($(node).text())).filter(line => /aflyst|lukket/iu.test(line));
  // The November cancellation is for a past Saturday. Another notice
  // requires its own dates and public-swim scope before re-verifying.
  if (heading.length !== 1 || schedule.length !== 2 ||
      notices.some(line => line !== "Offentlig svømning lørdag den 21. november er aflyst.") ||
      localDate.format(new Date(source.checkedAt)) > "2027-02-28") {
    throw new Error("Egelund public timetable or cancellation needs review");
  }
  const week = days.map(() => []);
  for (const [index, day] of [2, 5].entries()) {
    const prefix = days[day] + ": kl. ";
    if (!schedule[index].startsWith(prefix)) throw new Error("Missing Egelund hours for " + days[day]);
    week[day] = [interval(schedule[index].slice(prefix.length))];
  }
  const validFrom = "2026-12-11", validTo = "2027-02-28";
  return {
    hours: [
      { kind: "swim", label: "Offentlig svømning", source, notes: [], week, validFrom, validTo },
      { kind: "entry", label: "Sidste indgang ikke bekræftet", source, notes: [],
        week: days.map(() => null), validFrom, validTo },
    ],
    preserveExistingExceptions: true,
  };
}

const centrumClosures = [
  ["Vinterferie", "Lørdag d. 13. februar - søndag d. 21. februar", "2027-02-13", "2027-02-21"],
  ["Påskeferie", "lørdag d. 20. marts - mandag d. 29. marts", "2027-03-20", "2027-03-29"],
  ["Kristi Himmelfart", "Torsdag d. 6. maj - søndag d. 9. maj", "2027-05-06", "2027-05-09"],
  ["Pinseferie", "Lørdag d. 15. maj - mandag d. 17. maj", "2027-05-15", "2027-05-17"],
  ["Grundlovsdag", "Lørdag d. 5. juni", "2027-06-05", "2027-06-05"],
  ["Sommerferie", "Lørdag d. 26. juni - søndag d. 8. august", "2027-06-26", "2027-08-08"],
  ["Efterårsferie", "Lørdag d. 16. oktober - søndag d. 24. oktober", "2027-10-16", "2027-10-24"],
];
function parseCentrum(html, source) {
  const $ = document(html, source);
  const tables = $("main table");
  const regular = rowsOf($, tables.eq(0));
  const holidays = rowsOf($, tables.eq(1));
  if (tables.length !== 2 || regular.length !== 1 || regular[0][0] !== "Mandag til fredag" ||
      !regular[0][1]?.startsWith("kl. ") || holidays.length !== 9 ||
      holidays[0].join("|") !== "|2026|2027" ||
      holidays[8].join("|") !== "Juleferie|Lørdag d. 19. december - søndag d. 3. januar|Torsdag d. 23. december -" ||
      !text($("main").text()).includes("Åbningstider for Svømmehallen på Centrumpladsen") ||
      localDate.format(new Date(source.checkedAt)) > "2027-12-22") {
    throw new Error("Centrumpladsen opening-hours edition changed");
  }
  const closed = centrumClosures.map(([name, officialDates, from, to], index) => {
    if (holidays[index + 1][0] !== name || holidays[index + 1][2] !== officialDates) {
      throw new Error("Centrumpladsen closure dates changed: " + name);
    }
    return { from, to, intervals: [] };
  });
  return {
    hours: [{ kind: "swim", label: "Morgensvømning", source, notes: [],
      week: days.map((_, i) => i < 5 ? [interval(regular[0][1].slice(4))] : []),
      validFrom: "2026-12-11", validTo: "2027-12-22" }],
    exceptions: [{ from: "2026-12-19", to: "2027-01-03", intervals: [] }, ...closed],
  };
}

function parseVallensbaek(html, source) {
  const $ = document(html, source);
  const schedule = rowsOf($, $("table").first());
  const paragraphs = $("p").toArray().map(node => text($(node).text()));
  const christmas = "Juleferie 2026: Lukket den 24., 25., 26.,31. december og 1. januar. Åben 21.-23. december 06:00 - 16:00, 27. december 8:00-16:00 og 28.-30. december 06:00-16:00.";
  if (schedule.length !== 7 || schedule.some(([day], i) => day !== days[i]) ||
      !paragraphs.includes(christmas) ||
      !paragraphs.includes("Billetsalg/indgangen lukker 1 time før de angivne lukketider") ||
      !paragraphs.includes("Bassiner, halområde og sauna lukker 30 min. før angivne lukketider") ||
      !paragraphs.includes("Vinterferie (uge 8), 15.-21. februar: Åben hver dag 06:00-16:00. Weekenden 08:00- 16:00.") ||
      localDate.format(new Date(source.checkedAt)) > "2027-02-28") {
    throw new Error("Vallensbæk public timetable, closing offsets or holiday notice changed");
  }
  const week = schedule.map(([, value]) => interval(value));
  const groups = [["Svømning", "swim", 30], ["Entré", "entry", 60]];
  const closeAt = ({ start, end }, offset) => {
    if (end - offset <= start) throw new Error("Vallensbæk closing offset exceeds the interval");
    return { start, end: end - offset };
  };
  const closed = ["2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]
    .map(date => ({ from: date, to: date, intervals: [] }));
  // The pool's February dates conflict with its week number and the
  // municipality's 2026/27 school calendar. Apply the stated school-break
  // hours during the municipality's week 8 and flag the disputed weekdays.
  const holiday = [["2026-12-21", "2026-12-23", 360], ["2026-12-27", "2026-12-27", 480], ["2026-12-28", "2026-12-30", 360],
    ["2027-01-04", "2027-01-04", 360], ["2027-02-22", "2027-02-26", 360]];
  return {
    hours: groups.map(([label, kind, offset]) => ({ label, kind, notes: [], source, week: week.map(day => [closeAt(day, offset)]),
      validTo: "2027-02-28" })),
    exceptions: [...closed, { from: "2027-02-15", to: "2027-02-19", unconfirmed: true }, ...groups.flatMap(([, kind, offset]) =>
      holiday.map(([from, to, start]) => ({ from, to, kind, intervals: [closeAt({ start, end: 960 }, offset)] })))],
  };
}

function parseHinnerup(html, source) {
  const $ = document(html, source);
  const copy = text($("main").text());
  const christmas = "Juleferien 2026/2027: 19. dec. til 4. Januar – Begge dage inkluderet. OBS! – følgende dage er lukkedage: 23.12-2026 – 26.12-2026 31.12-2026 & 01.01-2027";
  const today = localDate.format(new Date(source.checkedAt));
  if (!copy.includes("Alle bassiner er åbne i alle offentlige åbningstider") || !copy.includes(christmas) ||
      !copy.includes("Vinterferie: 15. februar – 21. februar (begge dage inkluderet).") || today > "2027-02-28") {
    throw new Error("Hinnerup public access or holiday edition changed");
  }
  const headings = $("main h2").filter((_, node) => days.includes(text($(node).text()))).toArray();
  if (headings.length !== 14 || headings.some((node, index) => text($(node).text()) !== days[index % 7])) {
    throw new Error("Missing Hinnerup regular or holiday weekdays");
  }
  const weeks = headings.map(node => {
    const times = $(node).closest(".elementor-widget-heading").next().find("li").toArray().map(li => text($(li).text()));
    if (!times.length) throw new Error("Missing Hinnerup opening-hours row");
    if (times.length === 1 && times[0] === "Lukket") return [];
    return times.map(value => {
      const [range, programme] = value.match(/^(.+?)(?:\s*–\s*(Morgensvømning|Banesvømning)(?: \(OBS: ingen morgensvømning onsdag i sommerferien\))?)?$/u).slice(1);
      return { ...interval(range), ...(programme && { note: programme }) };
    });
  });
  const label = "Offentlig svømning";
  const groups = { validFrom: "2026-12-11", validTo: "2027-02-28", source, notes: [] };
  const row = (date, intervals) => ({ from: date, to: date, kind: "swim", label, intervals });
  const closed = new Set(["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01"]);
  const holidays = [["2026-12-19", 17], ["2027-02-15", 7]].flatMap(([start, count]) =>
    Array.from({ length: count }, (_, offset) => {
      const date = addDays(start, offset);
      return row(date, closed.has(date) ? [] : weeks[7 + weekday(date)]);
    }));
  return {
    hours: [
      { ...groups, kind: "swim", label, week: weeks.slice(0, 7) },
      { ...groups, kind: "entry", label: "Sidste indgang ikke bekræftet", week: days.map(() => null) },
    ],
    exceptions: holidays,
  };
}

function parseNordvest(html, source) {
  const $ = document(html, source);
  const copy = text($("main").text());
  if (!copy.includes("I perioden fra marts 2026 til minimum foråret 2027") ||
      !copy.includes("Pensionistsvømning") || !copy.includes("Forbeholdt baby badning, gravide og genoptræning") ||
      !copy.includes("Motion for gravide med instruktør") || $("main table").length !== 2 ||
      localDate.format(new Date(source.checkedAt)) > "2027-02-28") {
    throw new Error("Nordvest temporary public timetable or restrictions changed");
  }
  const hours = [["Det store og det lille bassin", 25], ["Varmtvandsbassinet"]].map(([label, poolLength], index) => {
    const table = $("main table").eq(index);
    const [header, ...rows] = rowsOf($, table);
    const caption = index ? "Åbningstider for varmvandsbassinet" : "Åbningstider for det store og det lille bassin";
    if (text(table.find("caption").text()) !== caption || header?.join("|") !== days.join("|") ||
        rows.length !== (index ? 3 : 4) || rows.some(row => row.length !== 7)) {
      throw new Error("Nordvest basin table changed: " + label);
    }
    const week = days.map((_, day) => rows.flatMap(row => {
      if (!row[day]) return [];
      const tagged = /\*{1,3}$/u.test(row[day]);
      return [{ ...interval(row[day].replace(/\*+$/u, "")), ...(tagged && { restricted: true }) }];
    }));
    return { kind: "swim", label, week, source, notes: [], validTo: "2027-02-28",
      ...(poolLength && { poolLength }) };
  });
  return { hours, preserveExistingExceptions: true };
}

export const danishLocalSwimPools = [
  { id: "dk-egelund-svoemmehal", url: egelundUrl, parse: parseEgelund },
  { id: "dk-svoemmehallen-paa-centrumpladsen", url: centrumUrl, parse: parseCentrum },
  { id: "dk-vallensbaek-vand-og-idraetsby", url: vallensbaekUrl, parse: parseVallensbaek },
  { id: "dk-hinnerupbadet", url: hinnerupUrl, parse: parseHinnerup },
  { id: "dk-svoemmecenter-nordvest", url: nordvestUrl, parse: parseNordvest },
];
