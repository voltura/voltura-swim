import { addDays, holidayDates, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, dateOf, isoWeekStart, lines, weekdays } from "./swedish-timetable.mjs";

// During the winter break the council moves the applicable timetable above the expandable panels.
// Its date rows, including a second Monday, are a safer key than either DOM position or week number.
export function jonkopingEdition($, tables, today) {
  const starts = $("main h2").toArray().flatMap(node => {
    const title = normal($(node).text()).match(/^Öppettider från (?:den )?(\d{1,2} \p{L}+ 20\d{2})$/iu);
    return title ? [dateOf(title[1], today)] : [];
  });
  if (!starts.length) return;
  const [start] = starts;
  const weekly = tables.filter(({ rows }) => rows[0]?.[0] === "Dag" &&
    rows.length === 8 && rows.slice(1).every(([day], i) => day.toLowerCase().startsWith(weekdays[i]) && !day.includes("/")));
  if (starts.length !== 1 || !start || weekly.length !== 1) throw Error("Ambiguous Jönköping ordinary timetable");
  return { start, weekly: weekly[0].rows, dated: tables.filter(table => table !== weekly[0] && table.rows[0]?.[0] === "Dag") };
}

function rowDates(line, edition) {
  const result = [];
  for (const [, day, value] of line.matchAll(/(mån|tis|ons|tor|fre|lör|sön)\p{L}*\s+(?:den )?(\d{1,2}\/\s*\d{1,2})/giu)) {
    const date = dateOf(value.replace(/\s/gu, ""), edition.start);
    if (!date || date >= edition.start || date < addDays(edition.start, -42) ||
        !weekdays[weekday(date)].startsWith(day.toLowerCase())) throw Error("Invalid Jönköping timetable date");
    result.push(date);
  }
  return result;
}

export function jonkopingWinter($, edition, specs, groups, gate, today, read) {
  const exceptions = [];
  const daySet = new Set();
  for (const group of [...groups, gate]) group.validFrom = edition.start;
  for (const { table, rows: [headers, ...rows] } of edition.dated) {
    const preamble = lines($, $(table).prevUntil("table", "p,ul"));
    const reception = new Map();
    for (const line of preamble) {
      if (/^(?:från och med|receptionens öppettider)/iu.test(line)) continue;
      const dates = rowDates(line, edition);
      if (!dates.length) continue;
      const windows = clockRanges(line.replace(/\d{1,2}\/\s*\d{1,2}/gu, ""));
      for (const date of dates) {
        if (!windows || reception.has(date)) throw Error("Unclear Jönköping reception time");
        reception.set(date, windows);
      }
    }
    for (const [label, ...cells] of rows) {
      const dates = rowDates(label, edition);
      if (!dates.length) throw Error("Missing Jönköping holiday date");
      for (const date of dates) {
        const entry = reception.get(date);
        if (!entry || daySet.has(date)) throw Error("Incomplete or duplicate Jönköping date: " + date);
        daySet.add(date);
        addOverride(exceptions, gate, date, entry);
        for (const [i, spec] of specs.entries()) {
          if (spec.datedFromReception && !preamble.some(text =>
            /Motionss?im och träning följer receptionens öppettider[.] Du får simma och träna 30 minuter efter receptionens sluttid[.]/iu.test(text))) {
            throw Error("Missing Rosenlundsbadet holiday swimming cutoff");
          }
          const windows = spec.datedFromReception ? entry.map(interval => ({ ...interval, end: interval.end + spec.datedFromReception }))
            : read(cells, headers.slice(1), spec, label);
          if (!windows) throw Error("Missing Jönköping holiday hours for " + spec.label);
          addOverride(exceptions, groups[i], date, windows);
        }
      }
    }
  }
  if (today >= addDays(edition.start, -14)) {
    for (let date = today; date < edition.start; date = addDays(date, 1)) {
      if (!daySet.has(date)) throw Error("Missing Jönköping calendar day: " + date);
    }
  }
  return exceptions;
}

export function norrahammarClasses($, start, lap, exceptions) {
  for (const paragraph of $("main p").toArray()) {
    const rows = lines($, $(paragraph));
    if (rows.at(-1) !== "Under vattengympan är det ingen motionssimning.") continue;
    const match = rows[0].match(/^Vattengympa vecka (\d{1,2})[-–](\d{1,2}) \(ingår i badavgiften\)$/iu);
    if (!match || !lap || rows.length < 3 || Number(match[1]) < 1 || Number(match[2]) > 53 || Number(match[1]) > Number(match[2])) {
      throw Error("Unclear Norrahammar water class period");
    }
    for (const row of rows.slice(1, -1)) {
      const day = weekdays.indexOf(row.split(" ")[0].toLowerCase());
      const clocks = clockRanges(row);
      if (day < 0 || clocks?.length !== 1) throw Error("Unclear Norrahammar water class time");
      const [slot] = clocks;
      for (let week = Number(match[1]); week <= Number(match[2]); week++) {
        const date = addDays(isoWeekStart(start.slice(0, 4), week), day);
        if (date < start) continue;
        const remaining = lap.week[day].flatMap(interval => [
          { ...interval, end: Math.min(interval.end, slot.start) },
          { ...interval, start: Math.max(interval.start, slot.end) },
        ]).filter(part => part.start < part.end);
        addOverride(exceptions, lap, date, remaining);
      }
    }
  }
}

const names = new Map([
  ["trettondedag jul", "trettondagen"], ["långfredag", "långfredagen"],
  ["kristi himmelsfärdsdag", "kristi himmelsfärd"], ["alla helgonsdag", "alla helgons dag"],
  ["allhelgonaafton", "dag före alla helgons dag"],
]);

export function jonkopingHolidayLimits($, start, gate, exceptions) {
  const dates = holidayDates(Number(start.slice(0, 4)));
  const title = $("main h2").filter((_, node) =>
    /^(?:Öppettider helgdagar|Avvikande öppettider i samband med helgdagar)$/iu.test(normal($(node).text())));
  const pane = title.closest(".sol-js-collapsible-header").parent().parent();
  if (!/Öppettiderna gäller receptionen[.] Badtiden upphör 30 minuter efter (?:att )?receptionen har stängt[.]/iu
    .test(lines($, pane.find("p")).join(" "))) return;
  // A published closure with approximate boundaries proves the intervening full months only.
  const summer = lines($, pane.find("p")).map(line =>
    line.match(/^Vi har även stängt från början av (maj|juni) till (?:mitten på|början på) september[.]?$/iu)).find(Boolean);
  if (summer) {
    const year = start.slice(0, 4);
    exceptions.push({ from: year + (summer[1] === "maj" ? "-06-01" : "-07-01"), to: year + "-08-31", intervals: [] });
  }
  for (const line of lines($, pane.find("li"))) {
    const row = line.toLowerCase().match(/^([\p{L} ]+) (stängt|\d{1,2}[.:]\d\d\s*[-–]\s*\d{1,2}[.:]\d\d)$/u);
    const date = row && dates[names.get(row[1]) ?? row[1]];
    if (!date || date < start) continue;
    const entry = clockRanges(row[2]);
    addOverride(exceptions, gate, date, entry);
    // The cashier's times bound swimming, but cannot open an otherwise unavailable pool.
    if (entry.length) exceptions.push({ from: date, to: date, kind: "swim", floor: entry[0].start, cap: entry[0].end + 30 });
    else exceptions.push({ from: date, to: date, kind: "swim", intervals: [] });
  }
}
