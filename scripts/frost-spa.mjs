import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";

// Frost Pool & Sauna, SkiStar Lodge Hundfjället
// (skistar.com/.../frost-pool-sauna/). The opening hours are a table with one
// dated heading per season ("11-17 dec", "18 dec-11 apr") followed by an
// "Alla dagar" row. The spa opens 11 December; before that no season covers
// today and the parser throws, like parseSpaDayHours seasons do, so the
// import keeps last-good hours until opening day. The table footnote
// ("Kvällstid 19.00–22.00 endast vuxna 16+") is a restriction the timetable
// cannot express; the seed records it in the visit notes.
const months = { jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
const headingRange = /^(\d{1,2})[–-](\d{1,2})\s+(\p{L}+)$/u;
const crossRange = /^(\d{1,2})\s+(\p{L}+)[–-](\d{1,2})\s+(\p{L}+)$/u;
const timeRange = /^(\d{1,2}):(\d{2})\s*[-–]\s*(\d{1,2}):(\d{2})/u;

function parseDateRange(text) {
  const simple = headingRange.exec(text);
  if (simple) {
    const month = months[simple[3].toLowerCase().slice(0, 3)];
    if (!month) return null;
    return { from: [Number(simple[1]), month], to: [Number(simple[2]), month] };
  }
  const cross = crossRange.exec(text);
  if (cross) {
    const fromMonth = months[cross[2].toLowerCase().slice(0, 3)];
    const toMonth = months[cross[4].toLowerCase().slice(0, 3)];
    if (!fromMonth || !toMonth) return null;
    return { from: [Number(cross[1]), fromMonth], to: [Number(cross[3]), toMonth] };
  }
  return null;
}

export function parseFrostSpa($, venue, source, today) {
  const block = $("div[data-campaign-id='Öppettider Frost Spa']");
  if (!block.length || !/Kvällstid \(kl\. 19\.00[–-]22\.00\) är spa-området öppet för vuxna \(16\+\)/u.test(normal(block.text()))) {
    throw new Error("Missing Frost Spa opening hours");
  }
  const seasons = [];
  let current = null;
  for (const node of block.find("th, tr").toArray()) {
    const text = normal($(node).text());
    const range = $(node).is("th") ? parseDateRange(text) : null;
    if (range) {
      current = { ...range, intervals: null };
      seasons.push(current);
      continue;
    }
    if ($(node).is("tr") && current && !current.intervals) {
      const match = /^Alla dagar\s*(\d{1,2}:\d{2}\s*[-–]\s*\d{1,2}:\d{2})/u.exec(text);
      const times = match && timeRange.exec(match[1]);
      if (!times) throw new Error("Invalid Frost Spa hours row: " + text);
      current.intervals = [{ start: Number(times[1]) * 60 + Number(times[2]), end: Number(times[3]) * 60 + Number(times[4]) }];
    }
  }
  if (seasons.length !== 2 || seasons.some(season => !season.intervals)) {
    throw new Error("Missing Frost Spa opening hours");
  }
  const weekStart = addDays(today, -weekday(today));
  const year = Number(weekStart.slice(0, 4));
  const spec = venue.groups[0];
  const hours = seasons.map(season => {
    const endYearOffset = Number(season.to[1] < season.from[1]);
    const period = [year - 1, year, year + 1].map(startYear => ({
      validFrom: `${startYear}-${String(season.from[1]).padStart(2, "0")}-${String(season.from[0]).padStart(2, "0")}`,
      validTo: `${startYear + endYearOffset}-${String(season.to[1]).padStart(2, "0")}-${String(season.to[0]).padStart(2, "0")}`,
    })).find(candidate => candidate.validTo >= weekStart);
    if (!period) throw new Error("Invalid Frost Spa season");
    return { label: spec.label, kind: spec.kind,
      week: Array.from({ length: 7 }, () => season.intervals), source, notes: [], ...period };
  }).sort((a, b) => a.validFrom.localeCompare(b.validFrom));
  if (!hours.some(group => group.validFrom <= today && today <= group.validTo)) {
    throw new Error("Unrecognized published spa timetable for " + venue.name);
  }
  return { hours };
}
