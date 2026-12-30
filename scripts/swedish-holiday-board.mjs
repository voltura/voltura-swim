import { addDays, weekday } from "../src/availability.ts";
import { addOverride, clockRanges, emptyWeek, makeGroup, weekdays } from "./swedish-timetable.mjs";

// Some venues replace the whole week with consecutive dated rows during school holidays.
// Verify each label and the entire range before admitting any date. In particular, never
// use the weekday alone as an ordinary weekly schedule.
export function holidayBoard(rows, from, to, { columns = 2, names = {} } = {}) {
  if (!rows.length || addDays(from, rows.length - 1) !== to) throw Error("Incomplete dated holiday table");
  return rows.map(([raw, ...values], i) => {
    const date = addDays(from, i);
    const label = weekdays[weekday(date)] + " " + Number(date.slice(8)) + "/" + Number(date.slice(5, 7));
    if (values.length !== columns - 1 || raw?.toLowerCase() !== (names[date] ?? label).toLowerCase()) {
      throw Error("Invalid holiday table date or columns for " + date);
    }
    return [date, ...values];
  });
}

export function datedPoolHours(board, source) {
  const validFrom = board[0][0], validTo = board.at(-1)[0];
  const swim = { ...makeGroup({ label: "Simhall", kind: "swim" }, emptyWeek(), source), validFrom, validTo };
  const exceptions = [];
  for (const [date, value] of board) {
    const parts = value.split(/\s+(?:samt|&)\s+/iu);
    const intervals = clockRanges(value);
    if (!intervals || intervals.length && (intervals.length !== parts.length ||
      parts.some(text => !/^\d\d?[.:]\d\d\s*[-–]\s*\d\d?[.:]\d\d$/u.test(text)) ||
      intervals.some((slot, i) => i && slot.start < intervals[i - 1].end)) ||
      !intervals.length && !/^stängt$/iu.test(value)) throw Error("Invalid holiday time for " + date);
    addOverride(exceptions, swim, date, intervals);
  }
  return { hours: [swim], exceptions, datedOnly: true };
}
