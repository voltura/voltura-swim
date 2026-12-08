import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";

const days = ["Mandag", "Tirsdag", "Onsdag", "Torsdag", "Fredag", "Lørdag", "Søndag"];
const localDate = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" });
const asMinutes = (hour, minute) => Number(hour) * 60 + Number(minute);

export function parseCopenhagenPool(html, source) {
  const $ = load(html);
  const tables = $("main table").filter((_, table) => {
    const header = $(table).find("tr").first().find("th").last();
    return header.text().trim() === "Åbningstider";
  });
  if (tables.length !== 1) throw new Error("Expected one regular Copenhagen opening-hours table");
  const week = Array(7).fill(null);
  for (const row of tables.find("tr").toArray().slice(1)) {
    const cells = $(row).find("th, td").toArray();
    if (cells.length !== 2) throw new Error("Unexpected Copenhagen hours row");
    const dayLabel = $(cells[0]).text().trim();
    const [first, last = first] = dayLabel.split(/\s+(?:[-–]|til|og)\s+/u).map(day => days.indexOf(day));
    if (first < 0 || last < first || week.slice(first, last + 1).some(day => day !== null)) {
      throw new Error("Unexpected Copenhagen weekday range");
    }
    // Breaks separate split shifts. Inserting a space also works when the source has no surrounding whitespace.
    const intervalCell = $(cells[1]);
    intervalCell.find("br").replaceWith(" ");
    const value = intervalCell.text().replace(/\s+/gu, " ").trim();
    const intervals = [];
    if (value !== "Lukket") {
      const intervalPattern = /(\d{2}):([0-5]\d)\s*[-–]\s*(\d{2}):([0-5]\d)/gu;
      if (value.replace(intervalPattern, "").trim()) throw new Error("Unexpected Copenhagen hours text");
      for (const [, startHour, startMinute, endHour, endMinute] of value.matchAll(intervalPattern)) {
        const start = asMinutes(startHour, startMinute);
        const end = asMinutes(endHour, endMinute);
        if (start >= end || end > 1440 || intervals.at(-1)?.end > start) throw new Error("Invalid Copenhagen interval");
        intervals.push({ start, end });
      }
      if (!intervals.length) throw new Error("Missing Copenhagen hours");
    }
    week.fill(intervals, first, last + 1);
  }
  if (source.url.endsWith("/tingbjerg") && week.slice(0, 5).every(day => day === null)
    && week.slice(5).every(day => day?.length)) {
    // Tingbjerg's weekday school sessions are outside the public timetable.
    week.fill([], 0, 5);
  }
  if (week.includes(null) || !week.some(day => day.length)) throw new Error("Incomplete Copenhagen opening hours");
  // The default table covers the whole selected week, including weekdays before the refresh.
  const today = localDate.format(new Date(source.checkedAt));
  const validFrom = addDays(today, -weekday(today));
  const validTo = addDays(validFrom, 6);
  return [{ label: "Offentlig svømning", kind: "swim", week, validFrom, validTo, notes: [], source }];
}
