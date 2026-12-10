import { normal } from "./stockholm.mjs";
import { addDays, weekday } from "../src/availability.ts";

// Tofta Beach Club, pool (toftacamping.se/q-a/).
// The Q&A states the season in one sentence: the pool opens on midsummer day,
// "den 22 juni", and stays open daily 10.00–18.00 until 13 August. The
// seasonPattern parser cannot express this sentence because the daily hours
// sit between the two dates in the text, so this parser reads it directly.
// The literal date 22 June is used as published; note that midsummer day was
// 22 June in 2024, so if the site means midsummer day rather than the literal
// date the opening day will differ in other years.
const months = { jan: 1, feb: 2, mar: 3, apr: 4, maj: 5, jun: 6, jul: 7, aug: 8, sep: 9, okt: 10, nov: 11, dec: 12 };
const season = /Poolen öppnar på midsommardagen den (\d{1,2}) (\p{L}+) och håller öppet dagligen (\d{1,2})[.:](\d{2})-(\d{1,2})[.:](\d{2}) varje dag fram till (\d{1,2}) (\p{L}+)/u;

export function parseToftaPool($, venue, source, today) {
  const text = normal($("main").text() || $("body").text());
  const match = season.exec(text);
  if (!match) throw new Error("Missing Tofta Beach Club pool season");
  const [, openDay, openMonth, startHour, startMinute, endHour, endMinute, closeDay, closeMonth] = match;
  const fromMonth = months[openMonth.toLowerCase().slice(0, 3)];
  const toMonth = months[closeMonth.toLowerCase().slice(0, 3)];
  if (!fromMonth || !toMonth) throw new Error("Invalid Tofta Beach Club pool season");
  const weekStart = addDays(today, -weekday(today));
  const year = Number(weekStart.slice(0, 4));
  const period = [year - 1, year, year + 1].map(startYear => ({
    validFrom: `${startYear}-${String(fromMonth).padStart(2, "0")}-${String(openDay).padStart(2, "0")}`,
    validTo: `${startYear}-${String(toMonth).padStart(2, "0")}-${String(closeDay).padStart(2, "0")}`,
  })).find(candidate => candidate.validTo >= weekStart);
  if (!period || period.validFrom > period.validTo) throw new Error("Invalid Tofta Beach Club pool season");
  const start = Number(startHour) * 60 + Number(startMinute);
  const end = Number(endHour) * 60 + Number(endMinute);
  if (!(start < end && end <= 1440)) throw new Error("Invalid Tofta Beach Club pool hours");
  const spec = venue.groups[0];
  const group = { label: spec.label, kind: spec.kind,
    week: Array.from({ length: 7 }, () => [{ start, end }]), source, notes: [], ...period };
  const currentYear = Number(today.slice(0, 4));
  const seasonYear = Number(period.validFrom.slice(0, 4));
  if (today < period.validFrom) {
    return { hours: [group],
      closure: { from: seasonYear > currentYear ? today : `${seasonYear}-01-01`, to: addDays(period.validFrom, -1),
        text: "Stängt för säsongen", url: source.url } };
  }
  if (today > period.validTo) {
    return { closure: { from: addDays(period.validTo, 1), to: `${seasonYear}-12-31`, text: "Stängt för säsongen", url: source.url } };
  }
  return { hours: [group] };
}
