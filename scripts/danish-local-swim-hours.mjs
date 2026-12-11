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

const vestbadUrl = "https://vestbad.halbooking.dk/newlook/proc_info.asp?side=14";
const vestbadStatus = "https://vestbad.halbooking.dk/newlook/proc_info.asp?side=25";
const outdoorId = "dk-vestbad-friluftsbad";

function vestbadPage(html, heading) {
  const $ = load(html);
  $("script,style,noscript,template,[hidden],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(node).attr("style"))).remove();
  const page = $(".padding10 > h2").filter((_, n) => text($(n).text()) === heading).parent();
  if (text($("title").text()) !== "Vestbad" || page.length !== 1 || $("meta[http-equiv=refresh i]").length) {
    throw new Error("Unrecognized Vestbad page for " + heading);
  }
  return { $, page };
}

function parseVestbad(html, source, id, status) {
  const { $, page } = vestbadPage(html, "Åbningstider");
  const drift = vestbadPage(status, "Driftstatus på bassiner");
  const states = drift.page.find("strong").toArray().map(n => text(drift.$(n).text()));
  const copy = text(drift.page.text());
  if (!states.includes("25-meter svømmebassin - ÅBENT") ||
      !states.some(line => line.startsWith("Friluftsbad (se særskilte tidspunkter under åbningstider) - 25 meter-bassin ÅBENT -")) ||
      /\b(?:lukket|lukker|aflyst|reparation|renovering)\b/iu.test(copy.replace("øvrige aktiviteter lukket grundet vandgennemstrømning og sikkerhed.", ""))) {
    throw new Error("Vestbad operating status needs review at " + vestbadStatus);
  }
  const tables = page.find("table");
  const [title, header, ...rows] = rowsOf($, tables.eq(0));
  // The middle column is fitness. The warm-water class timetable is a separate table.
  if (id !== "dk-vestbad" || source.url !== vestbadUrl || tables.length !== 3 ||
      title?.join("") !== "Vestbads åbningstider" || header?.join("|") !== "|Svøm|Fitness|Friluftsbad 25 m. bassin fra uge 36" ||
      rows.length !== 8 || rows[7].join("|") !== "Helligdage|Se nedenfor" ||
      !page.find("li").toArray().some(n => text($(n).text()) === "Adgang til Svøm/Fitness lukker ½ time før lukketid") ||
      /\b(?:lukket|aflyst|renovering)\b/iu.test(text(page.clone().find("table").remove().end().text()).replace("er bassinet lukket pga. undervisning", ""))) {
    throw new Error("Vestbad timetable or entry policy changed");
  }
  const week = column => days.map((day,i) => {
    const row = rows[i];
    if (row.length !== 4 || row[0] !== day) throw new Error("Vestbad weekday columns changed");
    return row[column] === "LUKKET" ? [] : [interval(row[column])];
  });
  const entry = windows => windows.map(({start,end}) => {
    if (end - start <= 30) throw new Error("Vestbad entry window too short");
    return {start, end:end - 30};
  });
  // March school holidays conflict with April Easter labels. Do not extrapolate.
  const validFrom = "2026-12-01", validTo = "2027-03-19";
  const today = localDate.format(new Date(source.checkedAt));
  const holidays = rowsOf($, tables.eq(2));
  const dates = ["19. Dec.", "23. Dec.", "24. Dec.", "25. Dec.", "26. Dec.", "27–30. Dec.", "31. Dec.",
    "2027", "1. Jan.", "2. Jan.", "3. Jan.", "Uge 7:13. – 21. Feb.", "Uge 8:20. – 28. Feb."];
  if (today < validFrom || today > validTo || holidays[0]?.[0] !== "Skoleferier/Helligdage - åbningstider" ||
      holidays[1]?.join("|") !== "2026||Svøm|Fitness" || holidays[10]?.join("|") !== "2027||Svøm|Fitness" ||
      holidays[2]?.[0] !== "10-18. Okt." || holidays[16]?.[0] !== "Uge 12: 20-29. Mar." ||
      dates.some((date, i) => holidays[i+3]?.[0] !== date)) throw new Error("Vestbad holiday edition changed");
  const exceptions = [], outdoorExceptions = [];
  for (const [i, date] of dates.entries()) {
    if (date === "2027") continue;
    const value = holidays[i+3][2];
    if (value === "Normal åbningstid") continue;
    const day = /^(\d+)\. (Dec|Jan)\.$/u.exec(date);
    if (!day) throw new Error("Vestbad holiday period needs review");
    const from = (day[2] === "Dec" ? "2026-12-" : "2027-01-") + day[1].padStart(2,"0");
    const intervals = value === "LUKKET" ? [] : [interval(value)];
    exceptions.push({from, to:from, kind:"swim", intervals}, {from, to:from, kind:"entry", intervals:entry(intervals)});
    // The holiday table has no outdoor column.
    outdoorExceptions.push({from, to:from, kind:"swim", unconfirmed:true});
  }
  const group = (label, week) => ({kind:"swim", label, week, notes:[], source, validFrom, validTo});
  const indoor = group("Svømmehal", week(1));
  return { hours:[indoor, {...group("Sidste adgang", indoor.week.map(entry)), kind:"entry", entryBeforeSwim:true}],
    exceptions, outdoor:{hours:[group("25 m udendørs bassin", week(3))], exceptions:outdoorExceptions} };
}

const gudskovUrl = "https://fyzfit.dk/svoemning/";
const gudskovThrough = "2026-12-18";
const solbjergUrl = "https://xn--svm-1na.solbjerg-if.dk/%C3%A5ben-svoemmehal/";
const solbjergHoliday = new URL("/generel/ferieplan/",solbjergUrl).href;
const solbjergBreak = {from:"2026-12-19", to:"2027-01-03", intervals:[]};

function localPage(html, title) {
  const $ = load(html);
  $("style,script,noscript,template,nav,[hidden],[inert],[aria-hidden=true i]").remove();
  $("[style]").filter((_, node) => /(?:display\s*:\s*none|visibility\s*:\s*hidden)/iu.test($(node).attr("style"))).remove();
  if (text($("title").text()) !== title || $("meta[http-equiv=refresh i]").length) throw Error("Unexpected pool page");
  $("br").replaceWith(" ");
  return $;
}

function parseGudskov(html,source) {
  const $ = localPage(html,"FyzFit - Gå til svømning på Nordfyn");
  const body = text($("body").text());
  const rows = rowsOf($,"table");
  if ($("link[rel=canonical]").attr("href") !== gudskovUrl || !body.includes("Gudskov Svømmehal") ||
      !body.includes("Svømmehallen kan benyttes til motionssvømning inden for åbningstiden herunder.") ||
      !body.includes("der skal altid være en voksen over 18 år til stede") ||
      !body.includes("betaler du entré via Mobilepay") ||
      /lukket|ferie|julen?|aflyst|undtag|ændrede|helligdag/iu.test(body.replace("Lukket til børnefødselsdage","")) ||
      rows.length !== 7 || rows.some((row,i)=>row.length!==2 || row[0]!==days[i]) ||
      rows[6][1] !== "Lukket til børnefødselsdage") throw Error("Gudskov timetable or access changed");
  const weekend = /^(.+?) - Motionister (.+?) - Leg børn iflg\. voksne$/u.exec(rows[5][1]);
  if (!weekend) throw Error("Gudskov Saturday audiences changed");
  const swim = rows.slice(0,5).map(([,value]) => value.split(" og ").map(interval));
  swim.push([interval(weekend[1])],[]);
  const family = days.map(()=>[]);
  family[5].push(interval(weekend[2]));
  // Only ordinary opening hours are posted. Do not extrapolate into Christmas.
  const group = (label,week) => ({label,kind:"swim",source,notes:[],week,validFrom:"2026-12-11",validTo:gudskovThrough});
  return {hours:[group("Motionssvømning",swim),group("Leg med børn",family)],preserveExistingExceptions:true};
}

function parseSolbjerg(html,source,id,holiday) {
  const $ = localPage(html,"Svømning - Åben Svømmehal");
  const calendar = localPage(holiday,"Svømning - Ferieplan");
  const body = text($("body").text());
  const dates = text(calendar("body").text());
  const opening = /hver lørdag fra kl\. (\d{1,2}\.\d{2} til \d{1,2}\.\d{2})\./u.exec(body);
  if (!opening || !body.includes("Billetter købes direkte hos livredderen via MobilePay") ||
      body.match(/hver lørdag/giu)?.length !== 1 || !body.includes("Åben svømmehal") ||
      ![body,dates].every(t=>t.includes("Solbjerg IF Svømning") && t.includes("Kærgårdsvej 4, 8355 Solbjerg")) ||
      /ferie|lukke|ændred|aflyst|undtag/iu.test(body) ||
      /aflyst|ændred|lukket|undtag/iu.test(dates) ||
      !dates.includes("Ferieplan - Efterår 2026") ||
      !dates.includes("Juleafslutning 19.12.2026 - 03.01.2027 alle nævnte datoer inkl.") ||
      dates.match(/\d{2}\.\d{2}\.\d{4}/gu)?.length !== 4) throw Error("Solbjerg opening or holiday plan changed");
  const week = days.map(()=>[]);
  week[5].push(interval(opening[1]));
  return {hours:[{label:"Offentlig svømning",kind:"swim",week,source,notes:[],validFrom:"2026-12-11",validTo:solbjergBreak.to}],
    exceptions:[structuredClone(solbjergBreak)],hoursSupplement:{url:solbjergHoliday,checkedAt:source.checkedAt}};
}

function localPool(id,url,through,parse,extraUrl) {
  return {id,url,through,parse,extraUrl,
    extra: async ({source,facility,section,sharedPage}) => {
      const day = localDate.format(new Date(source.checkedAt));
      if (day < "2026-12-11" || day > through || facility.sections.length!==1 || section.id!==id ||
          section.website!==url || section.sources.hours.url!==url || section.closure ||
          Date.parse(section.sources.hours.checkedAt)>Date.parse(source.checkedAt) ||
          section.hours.some(g=>g.source?.url!==url) ||
          (extraUrl && section.exceptions.some(e=>e.from!==solbjergBreak.from || e.to!==solbjergBreak.to || e.intervals?.length!==0)))
        throw Error(id+" timetable needs review");
      if (extraUrl) return sharedPage(extraUrl);
    }};
}

export const danishLocalSwimPools = [
  localPool("dk-gudskov-svoemmehal-fyzfit",gudskovUrl,gudskovThrough,parseGudskov),
  localPool("dk-solbjerg-svoemmehal",solbjergUrl,solbjergBreak.to,parseSolbjerg,solbjergHoliday),
  { id: "dk-vestbad", url: vestbadUrl, parse: parseVestbad,
    statusUrl: vestbadStatus, statusSections: ["dk-vestbad", outdoorId], additionalHours: [outdoorId],
    extra: ({ sharedPage }) => sharedPage(vestbadStatus),
    applyDetails(facility, section, parsed) {
      const outdoor = facility.sections.find(item => item.id === outdoorId);
      if (section.id !== "dk-vestbad" || !outdoor) throw new Error("Vestbad sections changed");
      const hours = section.sources.hours;
      const status = {url:vestbadStatus, checkedAt:hours.checkedAt};
      section.sources.status = status;
      Object.assign(outdoor, parsed.outdoor, {sources:{...outdoor.sources, hours, status}});
    } },
  { id: "dk-egelund-svoemmehal", url: egelundUrl, parse: parseEgelund },
  { id: "dk-svoemmehallen-paa-centrumpladsen", url: centrumUrl, parse: parseCentrum },
  { id: "dk-vallensbaek-vand-og-idraetsby", url: vallensbaekUrl, parse: parseVallensbaek },
  { id: "dk-hinnerupbadet", url: hinnerupUrl, parse: parseHinnerup },
  { id: "dk-svoemmecenter-nordvest", url: nordvestUrl, parse: parseNordvest },
];
