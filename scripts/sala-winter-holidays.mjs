import { addDays } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, lines } from "./swedish-timetable.mjs";

const holidayNote = "Skollov";
const unique = ($, list, title) => {
  const match = list.filter((_, item) => normal($(item).text()) === title);
  return match.length === 1 ? match : $();
};

export function salaWinterMondays($, region, calendar, previous, today, [swim, , entry], exceptions, lead) {
  const month = Number(today.slice(5, 7));
  if (![11, 12, 1].includes(month) || $("h1").length !== 1 || normal($("h1").text()) !== "Lärkans familjebad") return;
  const parts = region.filter("p").toArray().flatMap(node => {
    const rows = lines($, node);
    return rows.flatMap((line, i) => line === "Skollov:" ? [rows[i + 1] ?? ""] : []);
  });
  const window = parts.length === 1 && parts[0].match(
    /^Vi öppnar kl\. \d{1,2}[.:]\d{2} alla dagar, även måndagar \(kl\. (\d{1,2}[.:]\d{2}[-–]\d{1,2}[.:]\d{2})\)\.$/iu);
  const intervals = window && clockRanges(window[1]);
  if (!intervals || intervals.length !== 1 || intervals[0].end - intervals[0].start <= lead) return;
  const [time] = intervals;
  const slots = [[swim, time.end], [entry, time.end - lead]];
  const year = Number(today.slice(0, 4)) - (month === 1 ? 1 : 0);
  const december = year + "-12-10";
  const january = (year + 1) + "-01-20";
  const hasOverride = (date, group) => exceptions.some(e => e.from <= date && date <= e.to &&
    (!e.label || e.label === group.label) && (!e.kind || e.kind === group.kind));
  if (!calendar) {
    // When the second source is down, preserve only rows with our prior marker
    // and unchanged exact scope, clock and cutoff from the primary source.
    const kept = [];
    for (const [group, end] of slots) {
      for (const row of previous?.exceptions ?? []) {
        const [range] = row.intervals ?? [];
        if (row.from === row.to && row.from >= today && row.from >= december && row.from <= january &&
            new Date(row.from).getUTCDay() === 1 && row.label === group.label && row.kind === group.kind &&
            row.intervals?.length === 1 && range.note === holidayNote && range.start === time.start &&
            range.end === end && !hasOverride(row.from, group)) {
          kept.push(row);
        }
      }
    }
    exceptions.push(...kept.sort((a, b) => a.from.localeCompare(b.from) || (a.kind === "swim" ? -1 : 1)));
    return { retained: kept.length > 0 };
  }
  if (calendar("h1").length !== 1 || normal(calendar("h1").text()) !== "Läsårstider") return;
  const edition = unique(calendar, calendar("h2"), "Läsårstider " + year + "/" + (year + 1));
  const primary = unique(calendar, edition.nextUntil("h2").filter("h3"), "Grundskola");
  const content = primary.nextUntil("h2,h3");
  const autumn = unique(calendar, content.filter("h4"), "Höstterminen " + year);
  const spring = unique(calendar, content.filter("h4"), "Vårterminen " + (year + 1));
  const autumnRows = lines(calendar, autumn.next("p"));
  const springRows = lines(calendar, spring.next("p"));
  const from = autumnRows.flatMap(row => {
    const match = row.match(/^Terminslut:\s*\p{L}+ (\d{1,2}) december$/iu);
    return match ? [year + "-12-" + match[1].padStart(2, "0")] : [];
  });
  const to = springRows.flatMap(row => {
    const match = row.match(/^Terminstart:\s*\p{L}+ (\d{1,2}) januari$/iu);
    return match ? [(year + 1) + "-01-" + match[1].padStart(2, "0")] : [];
  });
  if (from.length !== 1 || to.length !== 1 || from[0] < december || from[0] > year + "-12-25" ||
      to[0] > january || to[0] < (year + 1) + "-01-02" || !Number.isFinite(Date.parse(from[0])) ||
      !Number.isFinite(Date.parse(to[0]))) return;
  for (let date = addDays(from[0], 1); date < to[0]; date = addDays(date, 1)) {
    if (date >= today && new Date(date).getUTCDay() === 1) {
      for (const [group, end] of slots) {
        if (!hasOverride(date, group)) addOverride(exceptions, group, date, [{ ...time, end, note: holidayNote }]);
      }
    }
  }
}
