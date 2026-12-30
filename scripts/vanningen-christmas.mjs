import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, emptyWeek, lines, makeGroup, minutes } from "./swedish-timetable.mjs";

const url = "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/oppettider-och-kontakt";
const from = "2026-12-21", to = "2027-01-06";
const caption = "Tabellen visar öppettider under jul och nyår för det allmänna badet på Vanningen. Endast träningsbassängen är öppen.";
const recurring = "Vuxensim och morgonsim fortsätter som vanligt under ordinarie öppettider, dagar vi har öppet som helg är det inget morgonsim eller vuxensim (23/12 och 6/1).";
const wall = "Längre ner hittar du tider som gäller utanför dessa datum.";
export const vanningenHolidayNotice = "Träningsbassängen och undervisningsbassängen har separata jultider.";

const shorterCaption = "Tabellen visar öppettider under jul och nyår för det allmänna badet på Vanningen.";
const datedFrom = "2026-12-29";
export const vanningenDatedOnly = ($, table) => lines($, table.children("caption"))[0] === shorterCaption;

export function vanningenChristmasTable($, source, today, prior) {
  const expect = today <= to && prior?.notices?.some(item => item.url === url &&
    (item.from === from || item.from >= datedFrom && item.from <= to) && item.to === to && item.text === vanningenHolidayNotice);
  const fromPage = $("main time[datetime]").first().attr("datetime")?.slice(0, 10);
  // The municipality removes elapsed dates each morning. The page timestamp
  // must still match the start of the complete remaining holiday board.
  const revised = fromPage >= datedFrom && fromPage <= to;
  const tables = $("main table").filter((_, node) => lines($, $(node).children("caption"))[0] === (revised ? shorterCaption : caption));
  if (!tables.length && !(today <= to && (expect || revised || fromPage === "2026-12-17"))) return tables;
  const canonical = $("link[rel=canonical]").attr("href");
  const proof = lines($, tables.children("caption"));
  const supported = revised ? today >= fromPage && today <= to && Number.isFinite(Date.parse(fromPage)) &&
    new Date(fromPage).toISOString().slice(0, 10) === fromPage && lines($, $("main p")).includes(
    "Under jul och nyår gäller andra öppettider för badhuset. Endast träningsbassängen är öppen.") :
    fromPage === "2026-12-17" && proof.includes(wall) && proof.includes(recurring);
  if (tables.length !== 1 || source.url !== url || !canonical || new URL(canonical, url).href !== url || !supported) {
    throw new Error("Missing or incomplete reviewed Vanningen Christmas edition");
  }
  return tables;
}

export function vanningenChristmas($, table, swim, entry, recurringSwim, recurringEntry) {
  const revised = vanningenDatedOnly($, table);
  const firstDay = revised ? $("main time[datetime]").first().attr("datetime").slice(0, 10) : from;
  const parsed = new Map();
  for (const tr of table.find("tr").toArray()) {
    const cols = $(tr).children("th,td");
    const [label] = lines($, cols.eq(0));
    const slots = lines($, cols.eq(1));
    const match = /^(?:(\d{1,2})[-–])?(\d{1,2})\/(12|1)(?:\s.*)?$/u.exec(label ?? "");
    if (cols.length !== 2 || !match) throw new Error("Unrecognized Vanningen Christmas date row");
    const [, first, last, month] = match;
    const iso = day => (month === "12" ? "2026-12-" : "2027-01-") + day.padStart(2, "0");
    const start = iso(first ?? last), end = iso(last);
    if (start < firstDay || end > to || start > end ||
        [start, end].some(date => !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0, 10) !== date)) {
      throw new Error("Invalid Vanningen Christmas date");
    }
    const closed = slots.length === 1 && slots[0] === "Stängt";
    // The later board puts morning and adult sessions in the dated rows,
    // with an explicit gap before adult swimming and no adjacent weekly table.
    const extra = [];
    if (revised && (start === "2026-12-30" || start === "2027-01-04")) {
      if (start !== end || slots.shift() !== "07.00-08.30 Morgonsim") throw Error("Incomplete Vanningen morning programme");
      extra.push({ start: 420, end: 510, note: "Motionssim" });
      // The 30 December update explicitly removed adult swimming from
      // Wednesday's dated row. Monday 4 January still has that session.
      const edition = $("main time[datetime]").first().attr("datetime").slice(0, 10);
      if (start === "2027-01-04" || edition === "2026-12-29" || slots[0] === "10.00-12.00 Vuxensim") {
        if (slots.shift() !== "10.00-12.00 Vuxensim") throw Error("Incomplete Vanningen adult programme");
        extra.push({ start: 600, end: 720, note: "18-årsgräns", restricted: true });
      }
    }
    const windows = closed ? [] : slots.slice(0, 2).map((text, i) => {
      if (revised) text = text.replace(/ Motionssim$/u, " Motionssimning");
      const match = /^(\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2})\s+(Lek och bad|Motionssimning)$/iu.exec(text);
      if (!match || match[2].toLowerCase() !== (i === 0 ? "lek och bad" : "motionssimning")) {
        throw new Error("Unexpected Vanningen holiday activity");
      }
      return { ...clockRanges(match[1])[0], note: i === 0 ? "Lek och bad" : "Motionssim" };
    });
    const limit = /^(?:Kassan stänger kl[.] )(\d{1,2})[.:](\d{2})[.]?$/iu.exec(slots[2] ?? "");
    const gateEnd = limit && minutes(limit[1], limit[2]);
    if (!closed && (slots.length !== 3 || windows.length !== 2 || windows[0].end !== windows[1].start ||
      extra.length && extra.at(-1).end > windows[0].start ||
      !Number.isFinite(gateEnd) || !(gateEnd > windows[1].start && gateEnd <= windows[1].end))) {
      throw new Error("Incomplete Vanningen holiday water or gate times");
    }
    for (let date = start; date <= end; date = addDays(date, 1)) {
      if (parsed.has(date)) throw new Error("Overlapping Vanningen holiday dates");
      if (revised) {
        const gate = closed ? [] : extra.map(({ start, end }) => ({ start, end }));
        if (!closed) {
          if (gate.at(-1)?.end === windows[0].start) gate.at(-1).end = gateEnd;
          else gate.push({ start: windows[0].start, end: gateEnd });
        }
        parsed.set(date, [[...extra, ...windows], gate]);
        continue;
      }
      const day = weekday(date);
      const extras = !closed && !["2026-12-23", "2027-01-06"].includes(date);
      // Explicit morning/adult sessions are excluded when they touch the
      // published holiday window, which takes precedence.
      const preSwim = extras ? recurringSwim[day].filter(slot => slot.end <= windows[0].start) : [];
      const preEntry = extras ? recurringEntry[day].filter(slot => slot.end <= windows[0].start) : [];
      parsed.set(date, [closed ? [] : [...preSwim, ...windows],
        closed ? [] : [...preEntry, { start: windows[0].start, end: gateEnd }]]);
    }
  }
  const exceptions = [];
  for (let date = firstDay; date <= to; date = addDays(date, 1)) {
    const windows = parsed.get(date);
    if (!windows) throw new Error("Incomplete Vanningen Christmas date range");
    addOverride(exceptions, swim, date, windows[0]);
    addOverride(exceptions, entry, date, windows[1]);
  }
  return { exceptions, notice: { from: firstDay, to, url, text: vanningenHolidayNotice } };
}

export function vanningenTeachingChristmas($, table, source, today) {
  const teachingUrl = "https://vellinge.se/uppleva-och-gora/motionera-simma-och-trana/badhus/vanningen/bassanger-bubbelpool-och-bastu";
  const revised = /Måndag 28\/12/u.test(table.text());
  const first = revised ? "2026-12-28" : "2026-12-19";
  if (today > to || source.url !== teachingUrl || !revised && !/Måndag 21\/12/u.test(table.text())) return;
  const canonical = $("link[rel=canonical]").attr("href");
  const edition = $("main time[datetime]").first().attr("datetime")?.slice(0, 10);
  const proof = "Under jul och nyår har vi undervisningsbassängen öppen 12-16 under ordinarie öpettider och när vi har öppet som helg gäller tiden 10-15 (23/12 och 6/1).";
  if (!canonical || new URL(canonical, teachingUrl).href !== teachingUrl || edition !== (revised ? "2026-12-27" : "2026-12-17") || edition > today ||
    !lines($, table.closest(".sv-collapsible-content").find("p")).some(row => row.startsWith(proof))) {
    throw new Error("Unrecognized Vanningen teaching-pool holiday edition");
  }
  const dated = new Map();
  const weekdays = ["Måndag", "Tisdag", "Onsdag", "Torsdag", "Fredag", "Lördag", "Söndag"];
  const pool = { ...makeGroup({ label: "Undervisningsbassängen", kind: "swim", poolKind: "teaching" }, emptyWeek(), source),
    validFrom: first, validTo: to };
  const restriction = "För barn under 7 år med vuxen i bassängen";
  for (const tr of table.find("tr").toArray()) {
    const cols = $(tr).children("th,td");
    const [label] = lines($, cols.eq(0));
    const cells = lines($, cols.eq(1));
    const match = /^(\p{L}+) (\d{1,2})\/(12|1)$/u.exec(label ?? "");
    const date = match && (match[3] === "12" ? "2026-12-" : "2027-01-") + match[2].padStart(2, "0");
    if (cols.length !== 2 || !date || date < first || date > addDays(first, 6) ||
       match[1] !== weekdays[weekday(date)] || dated.has(date) || cells.length !== 1) {
      throw new Error("Invalid Vanningen teaching-pool holiday day");
    }
    const value = cells[0];
    const intervals = value === "Stängt" ? [] :
      (/^\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2}$/u.test(value) ? clockRanges(value) : null);
    if (!intervals) throw new Error("Unrecognized Vanningen teaching-pool holiday hours");
    dated.set(date, intervals.map(x => ({ ...x, restricted: true, note: restriction })));
  }
  if (dated.size !== 7) throw new Error("Incomplete Vanningen teaching-pool holiday date range");
  dated.set("2027-01-06", [{ start: 600, end: 900, restricted: true, note: restriction }]);
  const exceptions = [];
  for (const [date, intervals] of [...dated].sort(([a],[b]) => a.localeCompare(b))) {
    addOverride(exceptions, pool, date, intervals);
  }
  return { pool, exceptions };
}
