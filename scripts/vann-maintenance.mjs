import { load } from "cheerio";
import { weekday } from "../src/availability.ts";
import { dateOf, lines, weekdays } from "./swedish-timetable.mjs";

export const vannTerms = "https://www.vann.se/allmanna-villkor/";
const noticePrefix = "Inomhusspa stängt för underhåll.";
const prefix = /^(\p{L}+) (\d{1,2})\/12\s*[-–]\s*(\p{L}+) (\d{1,2})\/12 är spa stängt för årligt underhållsarbete[.] Våra varma utomhuspooler, VANN Trädgård samt Fjordbastun är under denna period öppna som vanligt[.]$/u;

export function vannMaintenance(html, today) {
  const $ = load(html);
  const canonical = $('link[rel="canonical"]');
  const date = $("meta[property='article:modified_time']");
  const modified = date.attr("content")?.match(/^(20\d{2})-(0[9]|1[012])-\d{2}T/u);
  const find = id => lines($, $(`${id} .wpb_text_column > .wpb_wrapper > p`)).filter(text => /årligt underhållsarbete/u.test(text));
  const terms = find("#spavillkor"), child = find("#barntider");
  const row = terms.length === 1 && child.length === 1 && child[0] === terms[0] && terms[0].match(prefix);
  if (canonical.length !== 1 || canonical.attr("href") !== vannTerms || date.length !== 1 || !modified || !row ||
    modified[0].slice(0, 10) > today) throw Error("Missing corroborated VANN maintenance edition");
  const from = dateOf(row[2] + "/12", today, modified[1]);
  const to = dateOf(row[4] + "/12", today, modified[1]);
  if (!from || !to || from > to || Number(row[4]) - Number(row[2]) > 21 ||
    weekdays[weekday(from)] !== row[1].toLowerCase() || weekdays[weekday(to)] !== row[3].toLowerCase()) {
    throw Error("Unrecognized VANN maintenance dates");
  }
  if (to < today) return null;
  return { from, to, url: vannTerms,
    text: `${noticePrefix} Varma utomhuspooler, VANN Trädgård och Fjordbastun är öppna som vanligt. Kontrollera vad som ingår i ditt dagspa.` };
}

export async function collectVannMaintenance(section, prior, today, fetchOfficial, trySource) {
  const result = await trySource(vannTerms, async () => vannMaintenance(await fetchOfficial(vannTerms), today));
  const owned = n => n.url === vannTerms && n.text?.startsWith(noticePrefix);
  const last = (prior?.notices ?? section.notices).find(n => owned(n) && n.to && n.to >= today);
  section.notices = section.notices.filter(n => !owned(n));
  const retained = result === undefined ? last : result;
  if (retained) section.notices.push(retained);
}
