import { load } from "cheerio";
import { assertVisibleIcelandHoursDocument, isVisibleIcelandEvidence } from "./iceland-operating-notices.mjs";

const normalized = value => value.replace(/\s+/gu, " ").trim();
const dateIn = (source, timeZone) => new Intl.DateTimeFormat("en-CA", { timeZone }).format(new Date(source.checkedAt));
// The reviewed regular timetables cover this edition, including days before a refresh.
const editionStart = "2026-12-07";
const asDate = (d, m, y) => y + "-" + m.padStart(2, "0") + "-" + d.padStart(2, "0");

function interval(value) {
  const match = /^(\d{1,2})[.:]([0-5]\d)\s*[-–]\s*(\d{1,2})[.:]([0-5]\d)$/u.exec(normalized(value));
  if (!match) throw new Error("Unrecognised public swim interval: " + value);
  const [, sh, sm, eh, em] = match;
  const start = +sh * 60 + +sm;
  const end = +eh * 60 + +em;
  if (start >= end || end > 1440) throw new Error("Invalid public swim interval");
  return { start, end };
}

const regularHours = (label, kind, week, validFrom, validTo, source) =>
  ({ label, kind, week, validFrom, validTo, source, notes: [] });

const finWeekdays = ["ma", "ti", "ke", "to", "pe", "la", "su"];
const finTime = "\\d{1,2}[.:][0-5]\\d\\s*[-–]\\s*\\d{1,2}[.:][0-5]\\d";
const finWeekLine = new RegExp("^–\\s+([a-z, –-]+?)\\s+(" + finTime + "|suljettu)$", "u");
const finDateLine = /^(.*?)\s*(\d{1,2})\.(\d{1,2})\.(20\d{2})(?:\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(20\d{2})(?=\s+suljettu))?\s*(?:[-–]\s*)?(.+)$/u;
const finHolidayDays = ["2026-12-23", "2026-12-24", "2026-12-25", "2026-12-26", "2026-12-31", "2027-01-01", "2027-01-06"];
const espooPools = new Set(["espoonlahden", "keski-espoon", "leppavaaran", "matinkylan"]);
const vantaaPools = new Set(["hakunilan", "korson", "martinlaakson", "myyrmaen", "tikkurilan"]);
const finPoolSlug = id => /^fi-([a-z-]+)-uimahalli$/u.exec(id)?.[1];

export function finnishCityPoolUrl(id) {
  const slug = finPoolSlug(id);
  if (espooPools.has(slug)) return "https://www.espoo.fi/fi/liikunta-ja-luonto/sisaliikuntatilat/uimahallit/" + slug + "-uimahalli";
  if (vantaaPools.has(slug)) return "https://www.vantaa.fi/fi/palveluhakemisto/toimipiste/" + slug + "-uimahalli";
}

export function parseFinnishCityPool(html, source, id, reviewedUntil) {
  const $ = load(html);
  $("br").replaceWith("\n");
  const espoo = espooPools.has(finPoolSlug(id));
  const centralEspoo = id === "fi-keski-espoon-uimahalli";
  const prefix = espoo ? /^Kassan aukioloajat:/u : /^(?:Aukiolo|Voimassa toistaiseksi):/u;
  const paragraphs = $("main p");
  const candidate = paragraphs.filter((_, n) => prefix.test(normalized($(n).text())));
  const page = normalized($("main").text());
  const cutoff = espoo ? 40 : 30;
  if (candidate.length !== 1 ||
      espoo && !centralEspoo && !page.includes("Uintiaika päättyy 40 minuuttia kassan sulkemisen jälkeen") ||
      !espoo && !/uintiaika päättyy klo 20\.30/u.test(page)) {
    throw new Error("Missing public cash-desk hours or pool exit rule");
  }
  const today = dateIn(source, "Europe/Helsinki");
  const until = reviewedUntil ?? "2027-01-31";
  if (today < editionStart || today > until) throw new Error("Finnish city timetable needs review for the next edition");
  const week = Array(7).fill(null);
  const dated = new Map();
  const lines = candidate.text().split("\n").map(normalized).filter(Boolean).slice(1);
  for (const line of lines) {
    const regular = finWeekLine.exec(line);
    if (regular) {
      const [, days, slot] = regular;
      for (const group of days.split(",").map(value => value.trim())) {
        const [first, last = first] = group.split(/\s*[-–]\s*/u).map(day => finWeekdays.indexOf(day));
        if (first < 0 || last < first || week.slice(first, last + 1).some(value => value !== null)) throw new Error("Unexpected Finnish weekday group");
        week.fill(slot === "suljettu" ? [] : [interval(slot)], first, last + 1);
      }
      continue;
    }
    const match = finDateLine.exec(line);
    if (!match) throw new Error("Finnish public timetable changed: " + line);
    const [, label, d, m, y, d2, m2, y2, value] = match;
    const from = asDate(d, m, y);
    const to = d2 ? asDate(d2, m2, y2) : from;
    if (from > until || to < editionStart) continue;
    if (!/^(?:Joulu|Tapaninpäivä|Uudenvuoden|Loppiai|Uintikilpailut|Allasosasto|Uimahalli on kilpailukäytössä|Aikajakso)/u.test(label)) {
      throw new Error("Unknown Finnish schedule exception: " + label);
    }
    let slots = [];
    let earlierEntry;
    if (value !== "suljettu") {
      const range = new RegExp("^(" + finTime + ")(?: (.+))?$", "u").exec(value);
      if (!range) throw new Error("Unrecognised Finnish exception hours");
      const [, span, remark] = range;
      slots = [interval(span)];
      if (remark) {
        if (id !== "fi-tikkurilan-uimahalli") throw new Error("Unrecognised Finnish exception note");
        if (remark === "Kassa avataan klo 12.30") earlierEntry = 750;
        else if (remark !== "Kassa sulkeutuu klo 14, uintiaika päättyy klo 14.30 ja hallista poistuttava klo 15.00") {
          throw new Error("Unrecognised Tikkurila competition note");
        }
      }
    }
    const fromTime = Date.parse(from);
    const toTime = Date.parse(to);
    if (!Number.isFinite(fromTime) || !Number.isFinite(toTime) || fromTime > toTime) throw new Error("Invalid Finnish schedule date");
    for (let time = fromTime; time <= toTime; time += 86400000) {
      const day = new Date(time).toISOString().slice(0, 10);
      dated.set(day, { slots, earlierEntry });
    }
  }
  if (week.includes(null)) throw new Error("Incomplete Finnish weekday timetable");
  const open = (slots, offset) => slots.map(({ start, end }) => ({ start, end: end + offset }));
  const womenOnlySlot = centralEspoo && /Naisten uintivuoro.*sunnuntaisin klo 9-10\.30/u.test(page);
  if (centralEspoo && !womenOnlySlot) throw new Error("Keski-Espoo women-only session needs review");
  const applyWomenOnly = (slots, index) => womenOnlySlot && index === 6
    ? [{ start: 540, end: 630, restricted: true, note: "Naisten uintivuoro" }, ...slots] : slots;
  const swimOffset = centralEspoo ? 0 : cutoff;
  const definitions = [
    [centralEspoo ? "Yleisöuinti kassan aukioloaikana" : "Yleisöuinti", "swim", swimOffset],
    ["Kassan aukiolo", "entry", 0],
  ];
  // Espoo publishes a facility timetable; a physical pool length does not establish a timed swim at that distance.
  const hours = definitions.map(([label, kind, offset]) => ({
    ...regularHours(label, kind, week.map((slots, index) => applyWomenOnly(open(slots, offset), index)), editionStart, until, source),
    ...(espoo && kind === "swim" && { facilityOnly: true }),
  }));
  const days = new Set([...finHolidayDays.filter(day => day >= editionStart), ...dated.keys()]);
  const exceptions = definitions.flatMap(([, kind, offset]) => [...days].sort().map(day => {
    const record = dated.get(day);
    if (!record) return { from: day, to: day, kind, unconfirmed: true };
    const intervals = open(record.slots, offset);
    if (kind === "entry" && record.earlierEntry !== undefined) intervals[0].start = record.earlierEntry;
    return { from: day, to: day, kind, intervals };
  }));
  return { hours, exceptions };
}


export const reykjavikHoursUrl = "https://reykjavik.is/sundlaugar/afgreidslutimi";
const reykjavikColumns = {
  "is-arbaejarlaug": ["Árbæjarl.", "Árbæjarlaug"],
  "is-breidholtslaug": ["Breiðholtsl."],
  "is-dalslaug": ["Dalslaug"],
  "is-grafarvogslaug": ["Grafarvogsl."],
  "is-klebergslaug": ["Klébergslaug", "Klébergsl."],
  "is-laugardalslaug": ["Laugardalsl."],
  "is-sundholl-reykjavikur": ["Sundhöll"],
  "is-vesturbaejarlaug": ["Vesturbæjarl."],
};
export const isReykjavikPool = id => Object.hasOwn(reykjavikColumns, id);
const icelandWeekend = ["Mán.", "Þri.", "Mið.", "Fim.", "Fös.", "Lau.", "Sun."];
const reykjavikHolidays = [
  ["23. desember", "2026-12-23"],
  ["24. desember", "2026-12-24"],
  ["25. desember", "2026-12-25"],
  ["26. desember", "2026-12-26"],
  ["31. desember", "2026-12-31"],
  ["1. janúar", "2027-01-01"],
];

function readTables($) {
  $("br").replaceWith(" ");
  return $("main table, [role='main'] table").toArray().map(table => $(table).find("tr").toArray().map(row =>
    $(row).children("td, th").toArray().map(cell => normalized($(cell).text()))));
}
const icelandInterval = value => value === "Lokað" ? [] : [interval(value)];

export function parseReykjavikPool(html, source, id) {
  const $ = load(html);
  const prose = normalized($("main, [role='main']").text());
  const today = dateIn(source, "Atlantic/Reykjavik");
  const until = "2027-01-06";
  if (!prose.includes("Afgreiðslutímar á almennum frídögum 2026") || today < editionStart || today > until) {
    throw new Error("Missing reviewed Reykjavík holiday edition");
  }
  const tables = readTables($);
  const weekly = tables.filter(table => table[1]?.[0] === "Mán.");
  const holiday = tables.filter(table => table[0]?.[0] === "Frídagur");
  if (weekly.length !== 1 || holiday.length !== 1 || weekly[0].length !== 8) throw new Error("Unexpected Reykjavík timetable layout");
  const aliases = reykjavikColumns[id] ?? [];
  const normalColumn = weekly[0][0].findIndex(name => aliases.includes(name));
  const holidayColumn = holiday[0][0].findIndex(name => aliases.includes(name));
  if (normalColumn <= 0 || holidayColumn <= 0 || weekly[0][0].length !== 9 || holiday[0][0].length !== 9) {
    throw new Error("Missing named Reykjavík pool");
  }
  const week = weekly[0].slice(1).map((row, i) => {
    if (row.length !== 9 || row[0] !== icelandWeekend[i]) throw new Error("Unexpected Reykjavík weekday");
    return icelandInterval(row[normalColumn]);
  });
  const exceptions = reykjavikHolidays.map(([label, day]) => {
    const rows = holiday[0].filter(row => row[0]?.startsWith(label + " -"));
    if (rows.length !== 1 || rows[0].length !== 9 || day === "2027-01-01" && !rows[0][0].endsWith("2027")) {
      throw new Error("Missing exact Reykjavík holiday: " + label);
    }
    return { from: day, to: day, kind: "swim", intervals: icelandInterval(rows[0][holidayColumn]) };
  });
  return { hours: [{ ...regularHours("Almennur opnunartími", "swim", week, editionStart, until, source), facilityOnly: true }], exceptions };
}

const kopavogurPools = { "is-sundlaug-kopavogs": "kopavogslaug", "is-salalaug": "salalaug" };
export function kopavogurHoursUrl(id) {
  return Object.hasOwn(kopavogurPools, id)
    ? "https://www.kopavogur.is/lif-i-baenum/hreyfing-og-utivist/sundlaugar/" + kopavogurPools[id] : undefined;
}

export function parseKopavogurPool(html, source) {
  const $ = load(html);
  const today = dateIn(source, "Atlantic/Reykjavik");
  const until = "2027-01-06";
  const winter = $("main p").toArray().map(node => normalized($(node).text())).filter(line => line.startsWith("Vetrartími"));
  const slots = winter[0]?.match(/^Vetrartími \(1\. október til 30\. apríl\)\s*Mánudaga til föstudaga kl\. (\d{2}:\d{2}) til (\d{2}:\d{2})\s*Laugar- og sunnudaga kl\. (\d{2}:\d{2}) til (\d{2}:\d{2})$/u);
  if (winter.length !== 1 || !slots || today < editionStart || today > until) throw new Error("Missing reviewed Kópavogur winter timetable");
  const tables = readTables($).filter(table => table[0]?.[0] === "Dagsetning" && table[0]?.[1] === "Opnunartími");
  if (tables.length !== 1) throw new Error("Missing Kópavogur holiday table");
  const [work, weekend] = [interval(slots[1] + "-" + slots[2]), interval(slots[3] + "-" + slots[4])];
  const holidays = ["Þorláksmessa","Aðfangadagur","Jóladagur","Annar í jólum","Gamlársdagur","Nýársdagur"];
  const exceptions = reykjavikHolidays.map(([, day], index) => {
    const rows = tables[0].filter(row => row[0]?.toLowerCase() === holidays[index].toLowerCase());
    if (rows.length !== 1) {
      if (!rows.length && index === 2) return { from: day, to: day, kind: "swim", unconfirmed: true };
      throw new Error("Missing Kópavogur holiday decision");
    }
    return { from: day, to: day, kind: "swim", intervals: icelandInterval(rows[0][1]) };
  });
  return { hours: [regularHours("Vetraropnun", "swim", [work, work, work, work, work, weekend, weekend].map(i => [i]), editionStart, until, source)], exceptions };
}

const hafnarfjordurPools = {
  "is-asvallalaug": "asvallalaug",
  "is-sudurbaejarlaug": "sudurbaejarlaug",
  "is-sundholl-hafnarfjardar": "sundholl-hafnarfjardar",
};
export const hafnarfjordurPoolUrl = id => Object.hasOwn(hafnarfjordurPools, id) ?
  "https://hafnarfjordur.is/sundlaug/" + hafnarfjordurPools[id] + "/" : undefined;

export const hafnarfjordurHolidayUrl = "https://hafnarfjordur.is/opnunartimi-sundlauganna-um-jol-og-aramot/";

function hafnarfjordur2026(html, source, id, dated) {
  const title = {
    "is-asvallalaug": "Ásvallalaug", "is-sudurbaejarlaug": "Suðurbæjarlaug",
    "is-sundholl-hafnarfjardar": "Sundhöll Hafnarfjarðar",
  }[id];
  const $ = load(html);
  // This municipality embeds the timetable itself in an aside. Exclude
  // only its clock icon and day/time cells from the separate competing-notice scan.
  const scan = $.root().clone();
  scan.find("main aside .days, main aside .days ~ .time, main aside img[alt=Opnunartími]").remove();
  assertVisibleIcelandHoursDocument(scan.html());
  const notice = load(assertVisibleIcelandHoursDocument(dated));
  const scope = $("main .days").toArray();
  const marker = scope.filter(node => normalized($(node).text()) === "Almennur opnunartími");
  const index = scope.indexOf(marker[0]);
  if (!title || source.url !== hafnarfjordurPoolUrl(id) || normalized($("main h1").text()) !== title ||
      marker.length !== 1 || !scope.every(node => isVisibleIcelandEvidence($, node)) ||
      normalized(notice("main h1").text()) !== "Opnunartími sundlauganna um jól og áramót" ||
      notice("main table,main th,main td").toArray().some(node => !isVisibleIcelandEvidence(notice, node))) {
    throw Error("Hafnarfjörður weekly pool or dated notice changed");
  }
  // The undated holiday list ahead of the regular week disagrees with
  // the municipality's explicit 2026–27 notice. Do not mix its values
  // into this year's six dates. January 2 is absent from the dated table.
  const prior = scope.slice(0, index).map(node => normalized($(node).text()));
  const labels = ["Þorláksmessa, 23. desember", "Aðfangadagur, 24. desember", "Jóladagur, 25. desember",
    "Annar í jólum, 26. desember", "27. og 28. desember", "29. og 30. desember",
    "Gamlársdagur, 31. desember", "Nýársdagur, 1. janúar", "2. janúar"];
  if (prior.length && (!/^Hátíðar opnunar[t]?ími$/u.test(prior[0]) ||
      prior.length !== 10 || !labels.every((text, i) => text === prior[i + 1]))) {
    throw Error("Hafnarfjörður undated holiday list changed");
  }
  const short = id === "is-sundholl-hafnarfjardar";
  const groups = short ? [["Mánudaga–föstudaga", 5], ["Laugardag–sunnudag", 2]] :
    [["Mánudaga–fimmtudaga", 4], ["Föstudaga", 1], ["Laugardaga", 1], ["Sunnudaga", 1]];
  const rows = scope.slice(index + 1);
  if (rows.length !== groups.length) throw Error("Incomplete Hafnarfjörður week");
  const week = groups.flatMap(([label, count], i) => {
    const day = $(rows[i]);
    const time = day.siblings(".time");
    if (normalized(day.text()).replace(/\s*[-–]\s*/gu, "–") !== label ||
        time.length !== 1 || !isVisibleIcelandEvidence($, time[0])) throw Error("Invalid Hafnarfjörður weekdays");
    return Array(count).fill(icelandInterval(normalized(time.text())));
  });
  const tables = readTables(notice);
  const datedLabels = ["Þorláksmessa Mið. 23. des.", "Aðfangadagur Fim. 24. des.", "Jóladagur Fös. 25. des.",
    "Annar í jólum Lau. 26. des.", "Gamlársdagur Fim. 31. des.", "Nýársdagur Fös. 1. jan. 2027"];
  if (tables.length !== 1 || tables[0].length !== 7 ||
      tables[0][0].join("|") !== "Dagur|Ásvallalaug og Suðurbæjarlaug|Sundhöll Hafnarfjarðar") {
    throw Error("Missing dated Hafnarfjörður holiday columns");
  }
  const specialHours = { url: hafnarfjordurHolidayUrl, checkedAt: source.checkedAt };
  const exceptions = reykjavikHolidays.map(([, date], i) => {
    const row = tables[0][i + 1];
    if (row.length !== 3 || row[0] !== datedLabels[i]) throw Error("Unexpected Hafnarfjörður holiday or calendar year");
    const slots = row.slice(1).map(icelandInterval);
    return { from: date, to: date, kind: "swim", intervals: slots[short ? 1 : 0], source: specialHours };
  });
  if (prior.length) exceptions.push({ from: "2027-01-02", to: "2027-01-02", kind: "swim", unconfirmed: true });
  const swim = regularHours("Almennur opnunartími", "swim", week, editionStart, "2027-01-31", source);
  return { hours: [{ ...swim, facilityOnly: true }], exceptions, specialHours };
}

export function parseHafnarfjordurPool(html, source, id, dated) {
  const $ = load(html);
  const today = dateIn(source, "Atlantic/Reykjavik");
  if (today >= "2026-12-30") {
    if (today > "2027-01-31") throw Error("Hafnarfjörður timetable needs review");
    return hafnarfjordur2026(html, source, id, dated);
  }
  const until = "2027-01-06";
  const weekly = $("main .days").toArray().map(node =>
    [normalized($(node).text()).replace(/\s*[-–]\s*/gu, "–"), normalized($(node).siblings(".time").text())])
    .filter(([label, value]) => label && value);
  const groups = id === "is-sundholl-hafnarfjardar"
    ? [["Mánudaga–föstudaga", 5], ["Laugardag–sunnudag", 2]]
    : [["Mánudaga–fimmtudaga", 4], ["Föstudaga", 1], ["Laugardaga", 1], ["Sunnudaga", 1]];
  if (today < editionStart || today > until || weekly.length !== groups.length) {
    throw new Error("Missing reviewed Hafnarfjörður weekly timetable");
  }
  const week = groups.flatMap(([label, days], index) => {
    if (weekly[index][0] !== label) throw new Error("Unexpected Hafnarfjörður weekday: " + label);
    return Array(days).fill(icelandInterval(weekly[index][1]));
  });
  const tables = readTables($).filter(table => table[0]?.[0] === "Frídagar" && table[0]?.[1] === "Opnunartímar");
  if (tables.length !== 1) throw new Error("Missing Hafnarfjörður holiday table");
  const holidays = ["Þorláksmessa", "Aðfangadagur jóla", "Jóladagur", "Annar í jólum", "Gamlársdagur", "Nýársdagur"];
  const exceptions = reykjavikHolidays.map(([, day], index) => {
    const rows = tables[0].filter(row => row[0] === holidays[index]);
    if (rows.length !== 1 || rows[0].length !== 2) throw new Error("Missing Hafnarfjörður holiday: " + holidays[index]);
    return { from: day, to: day, kind: "swim", intervals: icelandInterval(rows[0][1]) };
  });
  return { hours: [{ ...regularHours("Almennur opnunartími", "swim", week, editionStart, until, source), facilityOnly: true }], exceptions };
}

export const ouluHoursUrl = "https://www.ouka.fi/en/swimming-pools";
const ouluHalls = {
  "fi-linnanmaan-uimahalli": ["linnanmaan-uimahalli", "bc0c0c2c-5774-48a9-9013-843405ad379a"],
  "fi-raatin-uimahalli": ["raatin-uimahalli", "b9e640a4-08dc-41da-8543-39077522dc1d"],
  "fi-haukiputaan-uimahalli-vesi-jatuli": ["uimahalli-vesi-jatuli", "492a455d-b59a-4c1d-8638-8943ae18de71"],
};
export const ouluPoolUrl = id => Object.hasOwn(ouluHalls, id) ?
  "https://www.ouka.fi/uimahallit/" + ouluHalls[id][0] : undefined;
export const ouluDirectoryUrl = id => Object.hasOwn(ouluHalls, id) ?
  "https://www.suomi.fi/palvelut/palvelupiste/" + ouluHalls[id].join("-oulun-kaupunki/") : undefined;

// Oulu removes the Christmas rows once those dates have passed. The venue
// table still covers the ordinary week. Its third column can repeat a dated
// override and is not an alternative set of times for the weekday.
function januaryOulu($, directory, source, table, lines, today) {
  const id = Object.keys(ouluHalls).find(key => ouluPoolUrl(key) === source.url);
  const title = normalized($("main h1").text());
  const directoryUrl = ouluDirectoryUrl(id);
  const matches = (page, url) => page("head link[rel~=canonical i]").length === 1 &&
    page("head link[rel~=canonical i]").attr("href") === url;
  if (!id || !matches($, source.url) || !matches(directory, directoryUrl) || !title ||
      normalized(directory("h1").text()) !== title) throw new Error("Unrecognised Oulu timetable destination");
  const until = "2027-01-31";
  const first = today > "2027-01-06" ? "2027-01-07" : today > "2027-01-01" ? "2027-01-02" : "2026-12-28";
  const dated = new Map(), notes = [];
  const linna = id === "fi-linnanmaan-uimahalli";
  const raatin = id === "fi-raatin-uimahalli";
  const jatuli = id === "fi-haukiputaan-uimahalli-vesi-jatuli";
  let abbreviatedEpiphany = false;
  const sameSpan = (a, b) => a?.start === b?.start && a?.end === b?.end;
  const fail = () => { throw new Error("Oulu dated timetable needs review"); };
  const time = String.raw`\d{1,2}(?:\.\d{2})?`;
  const row = new RegExp(`^(\\d{1,2})\\.(\\d{1,2})\\.(20\\d{2})? (suljettu|(?:avoinna )?(?:klo )?(${time})\\s*[-–]\\s*(${time}))(?:, kassa suljetaan klo (${time})| \\(palvelupiste suljetaan klo (${time})\\))?$`, "iu");
  const clock = value => value.includes(".") ? value : value + ".00";
  function override(line, dayIndex) {
    // Vesi-Jatuli now abbreviates this single named Epiphany date to
    // "27". Require the exact Wednesday row and the independent full
    // four-digit Suomi.fi date below; never generalize two-digit years.
    if (jatuli && dayIndex === 2 && line === "6.1.27 9.00-17.00") {
      abbreviatedEpiphany = true;
      line = "6.1.2027 9.00-17.00";
    }
    const match = row.exec(line);
    if (!match) fail();
    const [, day, month, year, , start, end, kasa, service] = match;
    const date = asDate(day, month, year ?? (month === "12" ? "2026" : "2027"));
    const dayOfWeek = (new Date(date).getUTCDay() + 6) % 7;
    if (dayOfWeek !== dayIndex || !["2026-12-31","2027-01-01","2027-01-06"].includes(date)) fail();
    const spans = start ? [interval(clock(start) + "-" + clock(end))] : [];
    if (kasa || service) {
      const [hour, minute] = clock(kasa ?? service).split(".").map(Number);
      if (!spans[0] || minute >= 60 || hour * 60 + minute !== spans[0].end - 60) fail();
    }
    if (dated.has(date) && !sameSpan(dated.get(date)[0], spans[0])) fail();
    dated.set(date, spans);
  }
  const week = table.find("tr").toArray().map((tr, i) => {
    const [day, span, note] = $(tr).children("td").toArray().map(cell => normalized($(cell).text()));
    if (day !== finWeekdays[i] || !span?.startsWith("klo ")) throw new Error("Unexpected Oulu weekday row");
    if (note && !(linna && i === 2 && note === "30.12. klo 11.30 vesivoimistelu virtuaalisena")) override(note, i);
    return interval(span.slice(4));
  });
  if (week.length !== 7) throw new Error("Incomplete Oulu weekday timetable");
  for (const line of lines) {
    if (!/\d{1,2}\.\d{1,2}\./u.test(line)) continue;
    const index = finWeekdays.indexOf(line.slice(0, 2));
    if (index < 0 || line[2] !== " ") fail();
    override(line.slice(3), index);
  }
  const serviceHours = directory(".service-hours-item");
  const titleSelector = ".service-hours-item-title";
  const weeklyDays = ["maanantai", "tiistai", "keskiviikko", "torstai", "perjantai", "lauantai", "sunnuntai"];
  const compared = new Set();
  for (const node of serviceHours.children("div").not(titleSelector).toArray()) {
    const value = normalized(directory(node).text());
    const parts = /^([a-z]+)(?:-([a-z]+))? (.+)$/u.exec(value);
    if (!parts) continue;
    const start = weeklyDays.indexOf(parts[1]), end = weeklyDays.indexOf(parts[2] ?? parts[1]);
    if (start < 0 || end < start) fail();
    const published = interval(parts[3]);
    for (let i = start; i <= end; i++) {
      if (compared.has(i)) fail();
      compared.add(i);
      if (sameSpan(week[i], published)) continue;
      if (!linna || i !== 1 || week[i].start !== 375 || week[i].end !== 1260 || published.start !== 375 || published.end !== 1320) fail();
      notes.push("Tiistaisin halli sulkeutuu uimahallin oman sivun mukaan klo 21. Suomi.fi ilmoittaa klo 22.");
    }
  }
  if (compared.size !== 7) fail();
  const known = new Set();
  for (const node of serviceHours.toArray()) {
    const item = directory(node);
    const match = /^(\d{1,2})\.(\d{1,2})\.(20\d{2}) (.+)$/u.exec(normalized(item.children(titleSelector).text()));
    if (!match) continue;
    const date = asDate(match[1], match[2], match[3]);
    if (date < first || date > until) continue;
    const value = normalized(item.children("div").text());
    const spans = value === "Suljettu" ? [] : [interval(value)];
    if (known.has(date)) fail();
    known.add(date);
    if (date === "2027-01-06" && match[4] === "loppiainen" && !dated.has(date)) dated.set(date, spans);
    if (!dated.has(date)) fail();
    const primary = dated.get(date)[0], other = spans[0];
    if (sameSpan(primary, other)) continue;
    // The local timetable explicitly gives these two starts. The municipal
    // service directory lists a different start but the same closing.
    if (linna && date === "2026-12-31" && primary?.start === 375 && other?.start === 420 && primary.end === 900 && other.end === 900) {
      notes.push("31.12. halli avautuu uimahallin oman sivun mukaan klo 6.15. Suomi.fi ilmoittaa klo 7.");
    } else if (raatin && date === "2027-01-06" && primary?.start === 480 && other?.start === 420 && primary.end === 930 && other.end === 930) {
      notes.push("Loppiaisena halli avautuu uimahallin oman sivun mukaan klo 8. Suomi.fi ilmoittaa klo 7.");
    } else fail();
  }
  if (abbreviatedEpiphany && !known.has("2027-01-06")) fail();
  for (const date of ["2026-12-31","2027-01-01","2027-01-06"]) {
    if (date >= first && !dated.has(date)) fail();
  }
  return ouluProgramme(source, week, dated, first, until, notes, { ...source, url: directoryUrl });
}

export function parseOuluPool(html, source, directoryHtml = "") {
  const $ = load(html);
  const today = dateIn(source, "Europe/Helsinki");
  const current = today >= "2026-12-30";
  if (current) $("script,style,template,[hidden],[aria-hidden=true i],[style*='display:none' i],[style*='display: none' i]").remove();
  $("br").replaceWith("\n");
  const headings = $("h3").filter((_, node) => normalized($(node).text()) === "Aukioloajat:");
  const table = headings.next("table");
  const paragraphs = table.nextUntil(":not(p)");
  const lines = paragraphs.toArray().flatMap(node => $(node).text().split("\n").map(normalized).filter(Boolean));
  const directory = load(directoryHtml);
  const serviceHours = directory(".service-hours-item");
  const regularSunday = serviceHours.children("div").toArray().map(node => normalized(directory(node).text()))
    .filter(value => value.startsWith("lauantai-sunnuntai "));
  const epiphany = serviceHours.filter((_, node) =>
    normalized(directory(node).children(".service-hours-item-title").text()) === "6.1.2027 loppiainen");
  if (!current && directoryHtml && epiphany.length !== 1) throw new Error("Missing 6 January in the Oulu service directory");
  const until = current ? "2027-01-31" : "2027-01-06";
  if (headings.length !== 1 || table.length !== 1 ||
      !lines.some(line => line.includes("sisäänpääsy päättyy tuntia ennen hallin sulkeutumista.") &&
        line.includes("kuntoiluaika päättyy 30 minuuttia ennen hallin sulkemista.")) ||
      today < editionStart || today > until) throw new Error("Missing Oulu timetable or current holiday edition");
  if (current) return januaryOulu($, directory, source, table, lines, today);
  const ambiguousDays = [];
  const week = table.find("tr").toArray().map((row, index) => {
    const [day, span, note] = $(row).children("td").toArray().map(cell => normalized($(cell).text()));
    if (day !== finWeekdays[index] || !span?.startsWith("klo ") || note && note !== "suljettu") {
      throw new Error("Unexpected Oulu weekday row");
    }
    const window = interval(span.slice(4));
    if (note === "suljettu") {
      const corroborated = index === 6 && regularSunday.length === 1 && interval(regularSunday[0].slice("lauantai-sunnuntai ".length));
      if (!corroborated || corroborated.start !== window.start || corroborated.end !== window.end) ambiguousDays.push(index);
    }
    return window;
  });
  if (week.length !== 7) throw new Error("Incomplete Oulu weekday timetable");
  const dated = new Map();
  for (const line of lines) {
    const range = /^[a-z-]+ (\d{1,2})\.\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(20\d{2}) suljettu$/u.exec(line);
    if (range) {
      const [, first, last, month, year] = range;
      if (+first > +last || +last > 31) throw new Error("Invalid Oulu holiday range");
      for (let day = +first; day <= +last; day++) dated.set(asDate(String(day), month, year), []);
      continue;
    }
    const action = / (suljettu|avoinna klo (.+))$/u.exec(line);
    if (!action) continue;
    for (const date of line.slice(0, action.index).matchAll(/(\d{1,2})\.(\d{1,2})\.(20\d{2})?/gu)) {
      const [, day, month, year = "2026"] = date;
      dated.set(asDate(day, month, year), action[2] ? [interval(action[2])] : []);
    }
  }
  if (finHolidayDays.slice(0, -1).some(day => !dated.has(day))) throw new Error("Incomplete Oulu Christmas timetable");
  if (!dated.has(until) && epiphany.length === 1) {
    const value = normalized(epiphany.children("div").text());
    dated.set(until, value === "Suljettu" ? [] : [interval(value)]);
  }
  for (let date = new Date(editionStart); date.toISOString().slice(0, 10) <= until; date.setUTCDate(date.getUTCDate() + 1)) {
    const day = date.toISOString().slice(0, 10);
    if (!dated.has(day) && (day === until || ambiguousDays.includes((date.getUTCDay() + 6) % 7))) dated.set(day, null);
  }
  return ouluProgramme(source, week, dated, editionStart, until);
}

function ouluProgramme(source, week, dated, first, until, notes = [], hoursSupplement) {
  const kinds = [["Yleisöuinti", "swim", 30], ["Kassan aukiolo", "entry", 60]];
  const offsetEnd = ({ start, end }, offset) => {
    if (end - offset <= start) throw new Error("Invalid Oulu admission or swim window");
    return { start, end: end - offset };
  };
  return {
    ...(hoursSupplement && { hoursSupplement }),
    hours: kinds.map(([label, kind, offset]) => ({
      ...regularHours(label, kind, week.map(span => [offsetEnd(span, offset)]), first, until, source),
      ...(kind === "swim" && { notes }),
    })),
    exceptions: [...dated].filter(([day]) => day >= first && day <= until).flatMap(([day, spans]) => kinds.map(([, kind, offset]) =>
      ({ from: day, to: day, kind, ...(spans ? { intervals: spans.map(span => offsetEnd(span, offset)) } : { unconfirmed: true }) }))),
  };
}
