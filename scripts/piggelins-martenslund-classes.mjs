import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { dateOf } from "./swedish-timetable.mjs";
import { addDays } from "../src/availability.ts";

export const piggelinsCourseIndex = "https://www.piggelins.se/anmalan/";
const piggelinsCourses = {
  "piggelins-martenslund": {
    place: "Mårtenslund, Lund", lesson: "Krabban", position: 513, title: "Boka simkurser på Mårtenslund",
  },
  "piggelins-ronnen": {
    place: "Rönnen, Malmö", lesson: "Pingvinen", position: 516, title: "Boka simkurser på Rönnen",
  },
};
const courseUrl = position => "https://dinkurs.se/users/489/forms/eventlist.asp?position=" + position;

export function piggelinsClassDates(index, html, today, venueId) {
  const { place, lesson, position } = piggelinsCourses[venueId];
  const course = courseUrl(position);
  const page = load(index);
  const links = page("iframe").filter((_, node) => {
    const iframe = page(node);
    return iframe.attr("src") === course || iframe.attr("data-litespeed-src") === course;
  });
  if (page("link[rel=canonical]").attr("href") !== piggelinsCourseIndex || links.length !== 1) {
    throw new Error("Unverified operator link to Piggelins course");
  }
  const $ = load(html);
  if ($("table.dinkurs_table").length !== 1) throw new Error("Unverified Piggelins course list");
  return [...new Set($("table.dinkurs_table tr").toArray().flatMap(row => {
    const [label, venue, length, , action] = $(row).children("td").toArray().map(cell => normal($(cell).text()));
    if (venue !== place || !/^\d+ ggr$/u.test(length ?? "") || action !== "BOKA HÄR") return [];
    const match = label?.match(/^\p{L}+\s+\d{1,2}:\d{2}\s*-\s*(\p{L}+) Kursstart:\s*(\d{1,2} \p{L}+ 20\d{2})$/u);
    const clock = match?.[1] === lesson ? match[2] : undefined;
    const date=clock && dateOf(clock,today);
    return date && date>=today && date<=addDays(today,120) ? [date] : [];
  }))].sort();
}

export async function collectPiggelinsClasses(section, prior, fetchOfficial, trySource, checkedAt, today) {
  const config = piggelinsCourses[section.id];
  if (!config) return;
  const result = await trySource(piggelinsCourseIndex, async () => {
    const [index, raw] = await Promise.all([fetchOfficial(piggelinsCourseIndex), fetchOfficial(courseUrl(config.position),"bytes")]);
    if (!(raw instanceof Uint8Array)) throw new Error("Missing Piggelins course encoding");
    return piggelinsClassDates(index,new TextDecoder("windows-1252").decode(raw),today,section.id);
  });
  const previous = prior?.amenities.classes;
  if (result?.length) {
    section.amenities.classes={available:true,source:{url:piggelinsCourseIndex,checkedAt}};
    const visit = section.visit ?? {notes:[], links:[]};
    if (!visit.links.some(link=>link.url===piggelinsCourseIndex)) {
      section.visit={...visit,links:[...visit.links,{title:config.title,url:piggelinsCourseIndex}]};
    }
  } else if (result === undefined && previous?.source?.url === piggelinsCourseIndex) {
    section.amenities.classes=previous;
  } else if (result?.length === 0 && section.amenities.classes?.source?.url === piggelinsCourseIndex) {
    section.amenities.classes={available:null};
  }
}
