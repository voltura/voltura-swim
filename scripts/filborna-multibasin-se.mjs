import { holidayDates, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, dateOf, lines, makeGroup, poolHoursWithin, weekdays } from "./swedish-timetable.mjs";

const venueId = "filborna-arena";
const hoursUrl = "https://filbornaarena.se/oppettider";
const sourceLabel = "Multibassäng, Motionssim & Allmänt bad";
export const filbornaMultibasinLabels = ["Multibassängen, Motionssim", "Multibassängen, Allmänt bad"];

// The new holiday tables distinguish lane access from gym opening hours.
// An empty regular group stays empty. No general swim window can be inferred
// from a lane limit or from the gym column.
export function filbornaHolidayTables($, source, today, hours) {
  const tables = $("table");
  if (!tables.length) return;
  if (source.url !== hoursUrl || tables.length !== 2) throw Error("Missing Filborna holiday tables");
  const exceptions = [];
  const aliases = { lillejulafton: "dag före julafton", skärtorsdagen: "skärtorsdag",
    "kristi himmelsfärdsdag": "kristi himmelsfärd" };
  for (const [index, table] of tables.toArray().entries()) {
    const year = 2026 + index;
    const caption = $(table).children("caption");
    const dates = holidayDates(year);
    const rows = $(table).find("tr").toArray().map(tr =>
      $(tr).children("th,td").toArray().map(cell => lines($, cell).join(" ")));
    if (caption.length !== 1 || lines($, caption).join(" ") !== "Avvikande öppettider " + year ||
        rows.shift()?.join("|") !== "Datum|Gym|Motionssim" || rows.length !== (index ? 20 : 6) ||
        $(table).closest("[hidden],[aria-hidden=true i],template").length) {
      throw Error("Unverified Filborna holiday columns");
    }
    let previous;
    for (const cells of rows) {
      const match = cells[0]?.match(/^(\d{1,2}\/\d{1,2}) (.+)$/u);
      const date = match && dateOf(match[1], today, year);
      const name = match?.[2].toLowerCase();
      if (cells.length !== 3 || !date || dates[aliases[name] ?? name] !== date || previous && date <= previous ||
          !/^(?:\d{1,2}[:.]\d\d\s*[-–]\s*\d{1,2}[:.]\d\d|Stängt)$/u.test(cells[2])) {
        throw Error("Invalid Filborna holiday swim row");
      }
      previous = date;
      const limits = clockRanges(cells[2]);
      if (date < today) continue;
      for (const group of hours) {
        const regular = group.week[weekday(date)];
        const lap = group.poolKind === "lap" || group.label === filbornaMultibasinLabels[0];
        if (regular?.length === 0 || lap && limits.length === 0) addOverride(exceptions, group, date, []);
        else if (lap && regular) addOverride(exceptions, group, date, poolHoursWithin(regular, limits));
        else exceptions.push({ from: date, to: date, label: group.label, kind: group.kind, unconfirmed: true });
      }
    }
  }
  return exceptions;
}

export const filbornaService = { from: "2026-12-21", to: "2026-12-23" };
export function filbornaMultibasinGroups(venue, spec, regular, source, service = false, prior) {
  if (venue.id !== venueId || spec.label !== sourceLabel) return;
  if (source.url !== hoursUrl || spec.kind !== "swim" ||
      venue.pools.filter(pool => pool.name === "Multibassängen" && pool.kind === "leisure" && pool.length === 12.5).length !== 1) {
    throw new Error("Missing exact Filborna multibasin identity");
  }
  const retained = filbornaMultibasinLabels.map(label => prior?.hours.find(group =>
    group.label === label && group.poolName === "Multibassängen" && group.poolLength === 12.5 &&
    group.source.url === hoursUrl && group.source.checkedAt && group.source.checkedAt < filbornaService.from));
  const serviceRow = value => /^STÄNGD FÖR SERVICE 21\s*[-–—]\s*23\/12$/iu.test(value?.trim() ?? "");
  if (service && !weekdays.every((_, day) => serviceRow(regular["day" + (day + 1)]) === (day < 3))) {
    throw new Error("Unconfirmed Filborna service range");
  }
  const byAudience = weekdays.map((_, day) => {
    const row = regular["day" + (day + 1)];
    if (service && serviceRow(row)) return retained.map(group => group?.week[day] ?? null);
    if (typeof row !== "string" || !row.trim()) throw new Error("Missing Filborna multibasin weekday");
    if (/^Stängt$/iu.test(row.trim())) return [[], []];
    const labelled = row.trim().match(/^(\d{1,2}[.:]\d{2}\s*[-–—]\s*\d{1,2}[.:]\d{2})\s+\((motionssim|allmänt bad)\)$/iu);
    if (!labelled) throw new Error("Unrecognized Filborna multibasin audience");
    const intervals = clockRanges(labelled[1]);
    if (intervals?.length !== 1) throw new Error("Missing Filborna multibasin window");
    return labelled[2].toLowerCase() === "motionssim" ? [intervals, []] : [[], intervals];
  });
  return filbornaMultibasinLabels.map((label, index) =>
    makeGroup({ label, kind: "swim", poolKind: "leisure", poolLength: 12.5, poolName: "Multibassängen" },
      byAudience.map(day => day[index]), service && retained[index] ? retained[index].source : source));
}
