import { load } from "cheerio";
import { addDays, weekday } from "../src/availability.ts";
import { normal } from "./stockholm.mjs";
import { clockRanges, dateOf, fullClock } from "./swedish-timetable.mjs";

export const leksandRelaxUrl = "https://leksand.se/uppleva-och-gora/leksandshallen/relaxavdelning";
const title = "Relaxavdelningens avvikande tider";
const weekdays = ["måndag", "tisdag", "onsdag", "torsdag", "fredag", "lördag", "söndag"];
const named = { julafton: "12-24", juldagen: "12-25", nyårsafton: "12-31", nyårsdagen: "01-01" };
const bounds = /^(måndag|tisdag|onsdag|torsdag|fredag|lördag|söndag|julafton|juldagen|nyårsafton|nyårsdagen)\s+(\d{1,2})\s+(december|januari|jaunari)\s+(.+)$/iu;

export function leksandRelaxHolidays(html, today) {
  const page = load(html);
  const scope = page("main #h-Relaxavdelningensoppettider").closest(".sv-text-portlet-content");
  const canonical = page("link[rel=canonical]").attr("href");
  const stamp = page('meta[name="rek:moddate"]').attr("content");
  if (!canonical || new URL(canonical, leksandRelaxUrl).href !== leksandRelaxUrl ||
      normal(page("main h1").text()) !== "Relaxavdelning" || scope.length !== 1 ||
      !/^20\d{2}-\d\d-\d\dT/u.test(stamp ?? "") || !Number.isFinite(Date.parse(stamp))) {
    throw new Error("Unrecognized Leksand Relax edition");
  }
  const published = stamp.slice(0, 10);
  if (published > today || published < addDays(today, -70)) return null;
  const heading = scope.children("p").filter((_, x) => /^Avvikande öppettider:$/iu.test(normal(page(x).text())));
  if (heading.length !== 1) throw new Error("Missing Leksand Relax holiday scope");
  const december = Number(published.slice(0, 4)) - (published.slice(5, 7) === "01" ? 1 : 0);
  const seen = new Map(), days = heading.nextAll("p").toArray().map(x => normal(page(x).text())).filter(Boolean);
  if (days.length < 3 || days.length > 21) throw new Error("Incomplete Leksand Relax holiday edition");
  for (const row of days) {
    const found = bounds.exec(row);
    if (!found) throw new Error("Unknown Leksand Relax holiday row");
    const [, label, numbered, raw, span] = found;
    if (raw === "jaunari" && (Number(numbered) !== 6 || !weekdays.includes(label.toLowerCase()))) {
      throw new Error("Unexpected Leksand Relax date spelling");
    }
    const month = raw === "jaunari" ? "januari" : raw;
    const date = dateOf(numbered + " " + month, today, december + (month.toLowerCase() === "januari" ? 1 : 0));
    const namedSuffix = named[label.toLowerCase()];
    const intervals = clockRanges(fullClock(span));
    if (!date || date < addDays(published, -14) || date > addDays(published, 42) || seen.has(date) || intervals === null ||
        (namedSuffix ? date.slice(5) !== namedSuffix : weekdays[weekday(date)] !== label.toLowerCase())) {
      throw new Error("Conflicting Leksand Relax holiday dates");
    }
    seen.set(date, intervals);
  }
  return seen;
}

export async function collectLeksandRelaxDetails(section, previous, today, stamp, fetchOfficial, trySource) {
  const found = await trySource(leksandRelaxUrl, async () => leksandRelaxHolidays(await fetchOfficial(leksandRelaxUrl), today));
  const carried = previous?.schedules?.find(item => item.title === title && item.url === leksandRelaxUrl && item.to >= today);
  section.schedules = section.schedules.filter(item => item.title !== title || item.url !== leksandRelaxUrl);
  const titlePrefix = "Relaxavdelningen stängd:";
  if (section.visit) section.visit.notes = section.visit.notes.filter(note => !note.startsWith(titlePrefix));
  if (found === undefined) {
    if (carried) section.schedules.push(carried);
    const previousNotice = carried && previous.visit?.notes.find(note => note.startsWith(titlePrefix));
    if (previousNotice && section.visit) section.visit.notes.push(previousNotice);
    return;
  }
  if (!found) return;
  const rows = [...found].filter(([date]) => date >= today).sort(([a],[b]) => a.localeCompare(b));
  const windows = rows.flatMap(([date, slots]) => slots.map(({start,end}) => ({
    date, start, end, publicLanes: null, activities: ["Relaxavdelning, separat entré"],
  })));
  const closures = rows.filter(([, slots]) => slots.length === 0).map(([date]) => {
    const [day, month] = [date.slice(8), date.slice(5, 7)].map(Number);
    return day + "/" + month;
  });
  if (windows.length) section.schedules.push({ title, url: leksandRelaxUrl, checkedAt: stamp,
    from: windows[0].date, to: rows.at(-1)[0], windows });
  if (closures.length) {
    section.visit ??= { notes: [], links: [] };
    section.visit.notes.push(titlePrefix + " " + closures.join(", ") + ".");
  }
}
