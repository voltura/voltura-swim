import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";
import { clockRanges, dateOf, lines } from "./swedish-timetable.mjs";

export const borasTeachingSchedule = "https://www.boras.se/upplevaochgora/simhallarochbadplatser/simhallar/stadsparksbadet/schemaundervisningsbassangv2833.4.2e63e6881969f7c3e771fa1d.html";
const title = "Lediga tider i undervisningsbassängen under jullovet";

export function borasTeachingHoliday(html, prior, today, checkedAt) {
  const recover = () => prior?.schedules?.find(s => s.url === borasTeachingSchedule && s.to >= today);
  if (!html) return recover();
  const $ = load(html);
  const marker = $("#h-Schemaundervisningsbassangjullov18december10januari");
  const bounds = normal(marker.text()).match(/^Schema undervisningsbassäng jullov (\d{1,2}) december\s*[-–]\s*(\d{1,2}) januari$/iu);
  const footer = $("p").toArray().flatMap(n => normal($(n).text())
    .match(/^Senast ändrad:\s*(\d{1,2} \p{L}+),? (20\d{2})$/iu)?.slice(1).join(" ") ?? []);
  const published = footer.length === 1 && dateOf(footer[0], today);
  const root = $("#svid12_6b9461e619afcc9519375251 .sv-text-portlet-content");
  if (marker.length !== 1 || !bounds || !published || root.length !== 1 ||
      !lines($, $("#svid12_2e63e6881969f7c3e771fa25")).some(l => /när undervisningsbassängen är ledig/iu.test(l))) return recover();
  const year = Number(published.slice(0,4)), from = dateOf(bounds[1]+" december",published,year);
  const to = dateOf(bounds[2]+" januari",published,year+1);
  if (!from || !to || to < today || published > from || addDays(published,60) < from || to > addDays(from,35)) return recover();
  let day, expected = from, count = 0;
  const windows = [];
  for (const elem of root.children().toArray()) {
    if (elem.name === "p") {
      const row = lines($,elem);
      if (row.length !== 1 || !/^\d{1,2} (?:december|januari)$/iu.test(row[0])) return recover();
      if (day && !count) return recover();
      day = dateOf(row[0],published,/januari$/iu.test(row[0])?year+1:year);
      if (!day || day !== expected || day > to) return recover();
      expected = addDays(day,1);
      count = 0;
    } else if (elem.name === "ul" && day) {
      for (const row of lines($,elem)) {
        const open = /^Klockan (\d{1,2}[.:]\d\d\s*[-–]\s*\d{1,2}[.:]\d\d)(\*)?$/iu.exec(row);
        if (!open && /^Stängt[.]?$/iu.test(row)) { count++; continue; }
        const intervals = open && clockRanges(open[1]);
        if (intervals?.length !== 1) return recover();
        count++;
        if (open[2]) continue; // Digital aqua class is not general access.
        const [interval] = intervals;
        if (windows.some(w => w.date === day && w.start < interval.end && interval.start < w.end)) return recover();
        windows.push({ date:day, ...interval, publicLanes:null, activities:["Undervisningsbassängen ledig"] });
      }
    } else {
      return recover();
    }
  }
  if (day !== to || !count || !windows.length) return recover();
  return { title, url:borasTeachingSchedule, from, to, checkedAt, windows };
}
