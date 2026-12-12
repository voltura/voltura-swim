import { normal } from "./stockholm.mjs";
import { addOverride, clockRanges, lines, makeGroup } from "./swedish-timetable.mjs";

export const kallbadhusetHoursUrl = "https://hotelskansen.se/kontakta-oss/oppettider/";
const clock = String.raw`(\d{1,2}[.:]\d{2}\s*[-–]\s*\d{1,2}[.:]\d{2})`;
const regular = new RegExp("^Externa gäster måndag[-–]fredag " + clock + " samt lördag[-–]söndag " + clock + " i mån av plats[.]?$", "iu");
const dated = /^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))?\s+(december|januari):\s*(.+)$/iu;
const editionRules = { pause: [13, 14, 15, 16, 17, 18, 19], holiday: [23, 24, 25, 31, 1] };

export function parseBastadKallbadhuset($, venue, source, today, _support, previous) {
  const title = $("main h3").filter((_, el) => normal($(el).text()) === "KALLBADHUSET");
  if (title.length !== 1 || $("link[rel=canonical]").attr("href") !== kallbadhusetHoursUrl) {
    throw new Error("Missing Båstad Kallbadhuset source identity");
  }
  const paragraphs = title.nextUntil("h1,h2,h3,h4", "p");
  const matches = lines($, paragraphs.first()).map(row => regular.exec(row)).filter(Boolean);
  if (matches.length !== 1) throw new Error("Missing public Kallbadhuset opening hours");
  const workdays = clockRanges(matches[0][1]), weekend = clockRanges(matches[0][2]);
  if (workdays?.length !== 1 || weekend?.length !== 1 ||
      [...workdays, ...weekend].some(r => r.start >= r.end)) throw new Error("Invalid Kallbadhuset opening hours");
  const group = makeGroup(venue.groups[0], [...Array(5).fill(workdays), weekend, weekend], source);
  const exceptions = [];
  const edition = $('meta[property="article:modified_time"]').attr("content")?.match(/^(20\d{2})-12-(\d{2})T/u);
  const options = [["En liten paus före jul:", editionRules.pause], ["Jul och nyår:", editionRules.holiday]];
  for (const [head, days] of options) {
    const p = paragraphs.filter((_, el) => normal($(el).find("strong").first().text()).toLowerCase() === head.toLowerCase());
    if (!p.length) continue;
    const rows = lines($, p);
    // This reviewed edition is dated by the source metadata and exact December 2026 calendar.
    // Unknown future editions fail closed rather than treating a repeat of these rows as annual.
    if (!edition || edition[1] !== "2026" || p.length !== 1 ||
      head === "Jul och nyår:" && !rows.some(row => /gäller för externa gäster, inte övernattande hotellgäster/iu.test(row))) {
      if (today > "2027-01-01" && edition?.[1] === "2026") continue;
      throw new Error("Unverified Kallbadhuset holiday edition");
    }
    const found = new Set();
    for (const row of rows.filter(line => /^\d/u.test(line))) {
      const match = row.match(dated);
      const spans = match && /^stängt[.]?$/iu.test(match[4]) ? [] : match && clockRanges(match[4]);
      if (!match || !spans || spans.length > 1 || spans.some(r => r.start >= r.end)) throw new Error("Invalid Kallbadhuset holiday row");
      const first = Number(match[1]), last = Number(match[2] ?? match[1]);
      const january = match[3].toLowerCase() === "januari";
      if (last < first || last - first > 6) throw new Error("Invalid Kallbadhuset holiday range");
      for (let d = first; d <= last; d++) {
        if (!days.includes(d) || january !== (d === 1) || found.has(d)) throw new Error("Unexpected Kallbadhuset holiday date");
        found.add(d);
        const date = (january ? "2027-01-" : "2026-12-") + String(d).padStart(2, "0");
        if (date >= today) addOverride(exceptions, group, date, spans);
      }
    }
    if (found.size !== days.length) throw new Error("Incomplete Kallbadhuset holiday schedule");
  }
  if (previous?.exceptions?.some(old => old.to >= today && !exceptions.some(row => row.from === old.from))) {
    throw new Error("Could not reverify current Kallbadhuset holiday hours");
  }
  return { hours: [group], exceptions };
}
