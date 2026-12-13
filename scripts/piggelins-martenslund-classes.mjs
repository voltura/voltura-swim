import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { dateOf } from "./swedish-timetable.mjs";
import { addDays } from "../src/availability.ts";

const operator = "https://www.piggelins.se/anmalan/";
const course = "https://dinkurs.se/users/489/forms/eventlist.asp?position=513";

export function piggelinsMartenslundClassDates(index, html, today) {
  const page = load(index);
  const links = page("iframe").filter((_, node) => {
    const iframe = page(node);
    return iframe.attr("src") === course || iframe.attr("data-litespeed-src") === course;
  });
  if (page("link[rel=canonical]").attr("href") !== operator || links.length !== 1) {
    throw new Error("Unverified operator link to Piggelins course");
  }
  const $ = load(html);
  if ($("table.dinkurs_table").length !== 1) throw new Error("Unverified Piggelins course list");
  return [...new Set($("table.dinkurs_table tr").toArray().flatMap(row => {
    const [label, place, length, , action] = $(row).children("td").toArray().map(cell => normal($(cell).text()));
    if (place !== "Mårtenslund, Lund" || !/^\d+ ggr$/u.test(length ?? "") || action !== "BOKA HÄR") return [];
    const clock = label?.match(/^\p{L}+\s+\d{1,2}:\d{2}\s*-\s*Krabban Kursstart:\s*(\d{1,2} \p{L}+ 20\d{2})$/u)?.[1];
    const date=clock && dateOf(clock,today);
    return date && date>=today && date<=addDays(today,120) ? [date] : [];
  }))].sort();
}

export async function collectPiggelinsMartenslundClasses(section, prior, fetchOfficial, trySource, checkedAt, today) {
  const result = await trySource(operator, async () => {
    const [index, raw] = await Promise.all([fetchOfficial(operator), fetchOfficial(course,"bytes")]);
    if (!(raw instanceof Uint8Array)) throw new Error("Missing Piggelins course encoding");
    return piggelinsMartenslundClassDates(index,new TextDecoder("windows-1252").decode(raw),today);
  });
  const previous = prior?.amenities.classes;
  if (result?.length) {
    section.amenities.classes={available:true,source:{url:operator,checkedAt}};
    const visit = section.visit ?? {notes:[], links:[]};
    if (!visit.links.some(link=>link.url===operator)) visit.links.push({title:"Boka simkurser på Mårtenslund",url:operator});
    section.visit=visit;
  } else if (result === undefined && previous?.source?.url === operator) {
    section.amenities.classes=previous;
  }
}
