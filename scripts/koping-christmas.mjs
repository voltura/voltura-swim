import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, dateOf, lines, weekdays } from "./swedish-timetable.mjs";

const seasonStart = "2026-12-13";
const seasonEnd = "2027-01-10";
const days = ["sön", "mån", "tis", "ons", "tor", "fre", "lör"];
const weekdayOf = date => new Date(date + "T12:00:00Z").getUTCDay();
const clean = ($, node) => normal($(node).text());
const removeHidden = node => !node.closest("[hidden],[aria-hidden=true i],[inert]").length;
const exactClock = /^\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2}$/u;

function windows(text) {
  const values = text.split(",").map(value => value.trim());
  if (!values.every(value => exactClock.test(value))) throw Error("Invalid Köping holiday clock");
  const ranges = values.map(value => clockRanges(value)?.[0]);
  if (ranges.some((range, i) => !range || (i > 0 && ranges[i - 1].end > range.start))) {
    throw Error("Conflicting Köping holiday clocks");
  }
  return ranges;
}

function apply(exceptions, groups, date, ordinary, morning = [], event = false, lapUnconfirmed = false) {
  const shift = lead => ordinary.map(item => ({ ...item, end: item.end - lead }))
    .filter(item => item.start < item.end);
  addOverride(exceptions, groups[0], date, event ? ordinary : shift(30));
  if (lapUnconfirmed) exceptions.push({ from: date, to: date, label: groups[1].label, kind: groups[1].kind, unconfirmed: true });
  else addOverride(exceptions, groups[1], date, morning.map(item => ({ ...item, note: "Endast motionssim" })));
  addOverride(exceptions, groups[2], date, [...morning, ...(event ? ordinary : shift(60))]);
}

function publishedWeek($, headingId, title, edition, expectedHeader) {
  const section = $("h2" + headingId).filter((_, node) => removeHidden($(node)) && clean($, node) === title);
  const scope = section.nextUntil("h2").filter((_, node) => removeHidden($(node)));
  if (section.length !== 1 || scope.filter("h3").length !== 1 ||
      normal(scope.filter("h3").text()).replace(/\s*[–—-]\s*/u, "-") !== edition ||
      scope.filter("table").length !== 1) throw Error("Unverified Köping holiday table edition");
  const [header, ...rows] = scope.filter("table").find("tr").toArray().filter(node => removeHidden($(node)))
    .map(node => $(node).children("th,td").toArray().map(item => lines($, item).join(" ")));
  if (header?.join("|") !== expectedHeader || rows.length !== 7 ||
      rows.some((row, i) => row.length !== header.length || row[0].toLowerCase() !== weekdays[i])) {
    throw Error("Incomplete Köping holiday table");
  }
  return rows;
}

function holidayList($, headingId, title) {
  const heading = $("h2" + headingId).filter((_, node) => removeHidden($(node)) && clean($, node) === title);
  const list = heading.nextUntil("h2").filter("ul").filter((_, node) => removeHidden($(node)));
  if (heading.length !== 1 || list.length !== 1) throw Error("Unverified Köping dated holiday exceptions");
  return lines($, list.children("li").filter((_, node) => removeHidden($(node))));
}

function currentIndoor($, groups) {
  const week = publishedWeek($, "#h-OppettiderJullovet", "Öppettider Jullovet", "18 december-10 januari 2027", "Dag|Tid")
    .map(row => windows(row[1]));
  const rows = holidayList($, "#h-AvvikandeoppettiderunderJulNyar", "Avvikande öppettider under Jul & Nyår");
  const closed = ["Julafton, 24 december (Stängt)", "Juldagen, 25 december (Stängt)",
    "Nyårsafton, 31 december (Stängt)", "Nyårsdagen, 1 januari (Stängt)"];
  const special = rows.map(row => /^Trettondag jul, 6 januari \(Öppet: (.+)\)$/iu.exec(row)).filter(Boolean);
  if (rows.length !== 5 || !closed.every(label => rows.includes(label)) || special.length !== 1) {
    throw Error("Unverified Köping holiday closures");
  }
  const holidays = new Set(["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);
  const epiphany = windows(special[0][1]), exceptions = [];
  for (let date = "2026-12-18"; date <= seasonEnd; date = addDays(date, 1)) {
    apply(exceptions, groups, date, holidays.has(date) ? [] :
      date === "2027-01-06" ? epiphany : week[(weekdayOf(date) + 6) % 7], [], false, !holidays.has(date));
  }
  return exceptions;
}

function currentMalma($, groups) {
  const week = publishedWeek($, "#h-OppettiderJullov", "Öppettider Jullov", "21 december-9 januari 2027",
    "Dag|Öppettider|Morgon/kvällssim – endast motionssim");
  const expected = ["21/12 och 28/12 Inget kvällsim", "", "30/12 Morgonsim kl. 06.45-8.00", "",
    "8/1 Morgonsim kl. 06.45-8.00", "", ""];
  if (week.some((row, i) => row[2] !== expected[i])) throw Error("Unverified Malmabadet morning programme");
  const rows = holidayList($, "#h-Avvikandeoppettider", "Avvikande öppettider");
  const special = rows.map(row => /^6 januari: Öppet kl (.+) \(Vattengympa, kl[.] 12[.]00-12[.]45\)$/iu.exec(row)).filter(Boolean);
  if (rows.length !== 3 || special.length !== 1 ||
      !rows.includes("23-26 december (Stängt)") || !rows.includes("31 december - 1 januari (Stängt)")) {
    throw Error("Unverified Malmabadet holiday closures");
  }
  const ordinary = week.map(row => /^Stängt$/iu.test(row[1]) ? [] : windows(row[1]));
  const epiphany = windows(special[0][1]), morning = windows("06.45-8.00"), exceptions = [];
  for (let date = "2026-12-21"; date <= "2027-01-09"; date = addDays(date, 1)) {
    const closed = date >= "2026-12-23" && date <= "2026-12-26" || date === "2026-12-31" || date === "2027-01-01";
    apply(exceptions, groups, date, closed ? [] : date === "2027-01-06" ? epiphany :
      ordinary[(weekdayOf(date) + 6) % 7], ["2026-12-30", "2027-01-08"].includes(date) ? morning : []);
  }
  return exceptions;
}

function indoor($, groups) {
  const heading = $("p.tableheading > strong").filter((_, node) =>
    removeHidden($(node)) && /^Öppettider Jullovet\b/iu.test(clean($, node)));
  if (heading.length !== 1 || !/^Öppettider Jullovet 21 december\s*[-–]\s*10 januari 2027$/iu.test(normal(heading.text()))) {
    throw Error("Missing Köping Christmas timetable edition");
  }
  const week = new Map();
  for (const tr of heading.parent().next("table").find("tr").toArray()) {
    if (!removeHidden($(tr))) continue;
    const cols = $(tr).children("th,td");
    const day = weekdays.indexOf(clean($, cols[0]).toLowerCase());
    if (cols.length !== 2 || day < 0 || week.has(day)) throw Error("Conflicting Köping Christmas weekdays");
    week.set(day, windows(clean($, cols[1])));
  }
  if (week.size !== 7) throw Error("Incomplete Köping Christmas week");

  const notice = $("h2").filter((_, node) => removeHidden($(node)) &&
    /^Avvikande öppettider i Jul & Nyår$/iu.test(clean($, node)));
  const items = notice.nextAll("ul").first().children("li").filter((_, node) => removeHidden($(node)));
  const rows = lines($, items);
  const closed = rows.filter(row => /^Julafton,\s*Juldagen,\s*Nyårsafton och Nyårsdagen är badet stängt[.!]?$/iu.test(row));
  const special = rows.map(row => /^Trettondag jul 6\/1 öppet (.+)$/iu.exec(row)).filter(Boolean);
  if (notice.length !== 1 || rows.length !== 2 || closed.length !== 1 || special.length !== 1) {
    throw Error("Missing or conflicting Köping Christmas exceptions");
  }
  const holidays = new Set(["2026-12-24", "2026-12-25", "2026-12-31", "2027-01-01"]);
  const epiphany = windows(special[0][1]);
  const exceptions = [];
  for (let date = "2026-12-21"; date <= seasonEnd; date = addDays(date, 1)) {
    apply(exceptions, groups, date, holidays.has(date) ? [] :
      date === "2027-01-06" ? epiphany : week.get((weekdayOf(date) + 6) % 7));
  }
  return exceptions;
}

function malmaDate(label, rawDay, rawMonth) {
  const month = Number(rawMonth);
  const day = Number(rawDay);
  const limit = month === 12 ? [18, 31] : month === 1 ? [1, 9] : [];
  if (!limit.length || day < limit[0] || day > limit[1]) throw Error("Invalid Malmabadet holiday date");
  const date = (month === 12 ? "2026-12-" : "2027-01-") + String(day).padStart(2, "0");
  if (label.toLowerCase().slice(0, 2) !== days[weekdayOf(date)].slice(0, 2)) throw Error("Malmabadet date and weekday disagree");
  return date;
}

function malmabadet($, groups) {
  const heading = $("h2#h-Avvikandeoppettider").filter((_, node) => removeHidden($(node)) &&
    /^Avvikande öppettider$/iu.test(clean($, node)));
  const rows = lines($, heading.nextUntil("h2").filter("p.vmkf-p").filter((_, node) => removeHidden($(node))));
  const required = new Set([
    "2026-12-18", "2026-12-19", "2026-12-21", "2026-12-22", "2026-12-23", "2026-12-24",
    "2026-12-25", "2026-12-26", "2026-12-28", "2026-12-29", "2026-12-30", "2026-12-31",
    "2027-01-01", "2027-01-02", "2027-01-04", "2027-01-05", "2027-01-06",
    "2027-01-07", "2027-01-08", "2027-01-09",
  ]);
  if (heading.length !== 1 || !rows.length) throw Error("Missing Malmabadet Christmas edition");
  const exceptions = [];
  const seen = new Set();
  for (let i = 0; i < rows.length; i++) {
    const row = /^(\p{L}{2,4})\s+(\d{1,2})\/(\d{1,2})(?:\s*[-–]\s*(\p{L}{2,4})\s+(\d{1,2})\/(\d{1,2}))?\s+(.+)$/u.exec(rows[i]);
    if (!row) throw Error("Unrecognized Malmabadet holiday row");
    const [, label, d, m, endLabel, endDay, endMonth, text] = row;
    const from = malmaDate(label, d, m);
    const to = endLabel ? malmaDate(endLabel, endDay, endMonth) : from;
    const closed = /^stängt[.!]?$/iu.test(text);
    if (to < from || (to !== from && !closed)) throw Error("Invalid Malmabadet closure range");
    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (!required.has(date) || seen.has(date)) throw Error("Conflicting Malmabadet holiday dates");
      seen.add(date);
    }
    if (closed) {
      for (let date = from; date <= to; date = addDays(date, 1)) apply(exceptions, groups, date, []);
      continue;
    }
    const event = /^(\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2}) Familjebad med disco\. Ingen anmälan krävs$/iu.exec(text);
    if (event) {
      if (from !== "2026-12-18" || !/^17[.:]30[-–]20[.:]00 Disco från 7 år och uppåt\. Föranmälan krävs$/iu.test(rows[++i] ?? "")) {
        throw Error("Unclear Malmabadet public and prebooked disco split");
      }
      const [publicEvent] = windows(event[1]);
      if (publicEvent.end !== 1050) throw Error("Overlapping Malmabadet disco programmes");
      apply(exceptions, groups, from, [publicEvent], [], true);
      continue;
    }
    const clocks = text.replace(/\s+Inget kvällssim$/iu, "").replace(/\s+\(Trettondedag jul\)$/iu, "").replace(/\s+Morgonsim(?=,)/iu, "");
    const parsed = windows(clocks);
    const morning = ["2026-12-30", "2027-01-08"].includes(from) && parsed.length === 2 &&
      parsed[0].start === 405 && parsed[0].end === 480 ? parsed.slice(0, 1) : [];
    if (parsed.length !== 1 + morning.length || parsed.at(-1).start < 540) {
      throw Error("Unclear Malmabadet morning and public programme split");
    }
    apply(exceptions, groups, from, parsed.slice(morning.length), morning);
  }
  if (seen.size !== required.size) throw Error("Incomplete Malmabadet Christmas edition");
  return exceptions;
}

// Only the named 2026–27 edition is supported. Never roll the printed dates forward.
export function kopingChristmas($, venue, source, today, hours, pageDate) {
  if (today < seasonStart || today > seasonEnd || !["kopings-bad-och-sport", "malmabadet"].includes(venue.id)) return null;
  const links = $("link[rel=canonical]");
  if (!links.length) return null;
  if (links.length !== 1 || links.attr("href") !== venue.hoursUrl || source.url !== venue.hoursUrl) {
    throw Error("Wrong Köping municipal holiday source");
  }
  const malma = venue.id === "malmabadet";
  const updated = $("p").toArray().map(node => clean($, node)).filter(line => /^Senast uppdaterad:/iu.test(line));
  // Older field fixtures use the general exception parser; only the dated live pages opt in.
  if (!updated.length && !$(malma ? "#h-Avvikandeoppettider" : "p.tableheading > strong").length) return null;
  const visible = /^Senast uppdaterad:\s*(\d{1,2}\s+\p{L}+\s+20\d{2})$/iu.exec(updated[0] ?? "");
  if (!pageDate || pageDate < "2026-12-09" || pageDate > seasonEnd || updated.length !== 1 ||
      !visible || dateOf(visible[1], pageDate) !== pageDate || hours.length !== 3) {
    throw Error("Unverified Köping municipal holiday edition");
  }
  return malma ? ($("#h-OppettiderJullov").length ? currentMalma($, hours) : malmabadet($, hours))
    : ($("#h-OppettiderJullovet").length ? currentIndoor($, hours) : indoor($, hours));
}
