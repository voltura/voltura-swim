import { dateOf, clockRanges } from "./swedish-timetable.mjs";
import { addDays } from "../src/availability.ts";

export const torvallaHoursUrl = "https://www.haninge.se/uppleva-och-gora/simhallar-och-bad/torvalla-simhall/oppettider/";
const start = "2026-12-22", end = "2027-01-03";
const fixtureDates = Array.from({ length: 13 }, (_, index) => addDays(start, index));

export function torvallaWinterHours(rows, label, today, updated) {
  if (!/^2026-\d\d-\d\d$/u.test(updated ?? "") || today < updated || today > end) return [];
  const found = new Map();
  for (const raw of rows) {
    // The operator's one typo is unambiguous in the dated scope and sequence.
    const line = label === "Äventyrsplask" && raw.startsWith("2 janauri:") ? raw.replace("2 janauri:", "2 januari:") : raw;
    const match = line.match(/^(\d{1,2})(?:\s*[–-]\s*(\d{1,2}))?\s+(december|januari):\s*(.+)$/iu);
    if (!match) continue;
    const [, first, last = first, month, text] = match;
    const year = month.toLowerCase() === "december" ? 2026 : 2027;
    const from = dateOf(first + " " + month, today, year), to = dateOf(last + " " + month, today, year);
    if (!from || !to || from < start || to > end || from > to) return [];
    const intervals = /^stängt$/iu.test(text) ? [] :
      /^\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}$/u.test(text) ? clockRanges(text) : null;
    if (intervals === null) return [];
    for (let date = from; date <= to; date = addDays(date, 1)) {
      if (found.has(date)) return [];
      found.set(date, intervals);
    }
  }
  if (!fixtureDates.every(date => found.has(date))) return [];
  return fixtureDates.map(date => ({ date, intervals: found.get(date) })).filter(x => x.date >= today);
}
