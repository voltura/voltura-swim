import { normal } from "./stockholm.mjs";
import { clockRanges, dateOf, lines, weekdays } from "./swedish-timetable.mjs";
import { addDays, weekday } from "../src/availability.ts";

export const kalixHoursUrl = "https://www.kalix.se/Uppleva/SportCity/Oppettider/";
const start = "2026-12-21", end = "2027-01-10";
const named = {
  "12-24": "Julafton", "12-25": "Juldagen", "12-26": "Annandag jul",
  "12-31": "Nyårsafton", "01-01": "Nyårsdagen", "01-05": "Trettondagsafton", "01-06": "Trettondagen",
};

export function kalixHoliday($, url, today, prior) {
  if (url !== kalixHoursUrl || today < "2026-12-01" || today > end) return [];
  const heading = $("main h3").filter((_, x) => /^Julens öppettider(?:\s*[-–—]\s*SportCity)?$/u.test(normal($(x).text())));
  const block = heading.parent();
  const fail = () => {
    if (heading.length || prior?.sources?.hours?.url === url && prior.exceptions?.some(e =>
      e.from === e.to && e.from >= start && e.from <= end && e.from >= today)) {
      throw Error("Incomplete Kalix SportCity holiday edition");
    }
    return [];
  };
  if (heading.length !== 1 || !lines($, block.children("p")).some(row => /^21 december 2026\s*[-–—]\s*10 januari 2027$/u.test(row)) ||
      !lines($, block.children("p")).includes("Inget morgonsim eller kvällssim på röda dagar.")) return fail();
  const tables = block.find("table").toArray().map(table =>
    $(table).find("tr").toArray().map(tr => $(tr).children("th,td").toArray().map(cell => lines($, cell).join(" "))));
  const found = tables.filter(table => table[0]?.join("|") === "Datum|Bad|Gym");
  if (found.length !== 1 || found[0].length !== 22) return fail();
  const laps = new Map();
  for (const activity of ["Morgonsim", "Kvällssim"]) {
    const matches = lines($, block.children("h4")).map(row => row.match(
      new RegExp("^" + activity + " kl (\\d{2}[.:]\\d{2}[–-]\\d{2}[.:]\\d{2}) (.+)[.]$", "u"))).filter(Boolean);
    if (matches.length !== 1) return fail();
    const windows = clockRanges(matches[0][1]);
    if (windows?.length !== 1) return fail();
    const dates = matches[0][2].split(/,\s*|\s+och\s+/u).map(text =>
      dateOf(text, start, text.endsWith(" januari") ? 2027 : 2026));
    if (!dates.length || new Set(dates).size !== dates.length || dates.some(date => !date || date < start || date > end)) return fail();
    for (const date of dates) laps.set(date, [...(laps.get(date) ?? []), { ...windows[0], note: activity }]);
  }
  return found[0].slice(1).map(([row, swim, gym], i) => {
    const date = addDays(start, i);
    const label = row.match(/^(?:(\p{L}+)\s+)?(\d{1,2}\/\d{1,2})(?:\s+(.+))?$/u);
    const expected = named[date.slice(5)];
    if (!label || dateOf(label[2], date, date.slice(0,4)) !== date ||
        (expected ? label[3] !== expected : label[1]?.toLowerCase() !== weekdays[weekday(date)])) {
      throw Error("Unexpected date in Kalix SportCity holiday edition");
    }
    const pool = clockRanges(swim), training = clockRanges(gym);
    if (pool === null || training === null || pool.length > 1 || training.length > 1) {
      throw Error("Unconfirmed Kalix SportCity holiday hours");
    }
    return { date, pool, lap: laps.get(date) ?? [], gym: training };
  }).filter(x => x.date >= today);
}
