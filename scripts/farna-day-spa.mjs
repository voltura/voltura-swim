import { normal } from "./stockholm.mjs";
import { clockRanges, lines, publicHolidays } from "./swedish-timetable.mjs";
import { holidayDates } from "../src/availability.ts";

export function farnaDaySpa($, venue, source, today, product, parse) {
  const box = $(venue.spaDayHours.selector).filter((_, node) =>
    !$(node).closest("[hidden],[aria-hidden='true'],[inert]").length);
  if (box.length !== 1 || !product ||
      product("link[rel=canonical]").attr("href") !== venue.hoursCalendarUrl ||
      product("h1").length !== 1 || normal(product("h1").text()) !== "Spaentré helg") {
    throw new Error("Missing Färna public day-spa timetable or exact weekend product");
  }
  const offer = lines(product, product("h1").parent());
  if (!offer.some(row => /^Bokningsbart: fre[-–]sön$/iu.test(row))) throw new Error("Missing Färna public weekend scope");
  const am = offer.map(row => row.match(/^Förmiddag: (\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2})$/iu)).filter(Boolean);
  const pm = offer.map(row => row.match(/^Eftermiddag: (\d{2}:\d{2}\s*[-–]\s*\d{2}:\d{2}) \(ej söndag\)$/iu)).filter(Boolean);
  const result = parse($, venue, source, today, product);
  if (result.hours?.length !== 1) throw new Error("Missing Färna public day-spa programme");
  const [hours] = result.hours;
  const strip = rows => rows?.map(({ start, end }) => [start, end]);
  const confirmation = am.length === 1 && pm.length === 1 && strip(clockRanges(am[0][1] + ", " + pm[0][1]));
  if (!confirmation || confirmation.length !== 2 ||
      [4, 5].some(day => JSON.stringify(strip(hours.week[day])) !== JSON.stringify(confirmation)) ||
      hours.week.slice(0, 6).some((day,i) => day?.length !== (i === 0 ? 1 : 2)) ||
      hours.week[6] !== null) throw new Error("Conflicting Färna day-spa product slots");
  // The standalone weekend product explicitly offers the morning on all
  // three days and rules out Sunday afternoon. Do not copy the longer
  // Sunday ritual package, even when it is advertised on the same site.
  const mentionedSunday = lines($, box).filter(row => /^söndag(?:ar)?(?:\s|:|$)/iu.test(row));
  const [bookedMorning] = hours.week[4];
  const brochureSunday = mentionedSunday.length === 1 &&
    mentionedSunday[0].match(/^söndag:\s*(\d{2}[.:]\d{2}\s*[\u002d\u2013\u2014]\s*\d{2}[.:]\d{2})$/iu);
  const interval = brochureSunday && clockRanges(brochureSunday[1])?.[0];
  if (!mentionedSunday.length || interval && interval.start <= bookedMorning.start && interval.end >= bookedMorning.end) {
    hours.week[6] = [bookedMorning];
  }
  const year = Number(today.slice(0, 4));
  for (const y of [year, year + 1]) {
    const dates = holidayDates(y);
    // The operator identifies holiday pricing, not holiday-specific session times.
    for (const date of new Set(publicHolidays.map(name => dates[name]))) {
      if (date && date >= today) result.exceptions.push({ from: date, to: date, label: hours.label, kind: hours.kind, unconfirmed: true });
    }
  }
  // These are a recurring published programme, not date-specific live inventory.
  hours.facilityOnly = true;
  return { ...result, datedOnly: true, reservationOnly: true };
}
