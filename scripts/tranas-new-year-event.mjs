import {load} from "cheerio";
import {normal} from "./stockholm.mjs";
import {lines} from "./swedish-timetable.mjs";

const exactDate = "2026-12-31";
export const tranasNewYearEvent = "https://tranas.se/evenemang/nyarsbad-pa-tranas-simhall/";

export function parseTranasNewYearEvent(html) {
  const $ = load(html);
  const title = $("h1.wp-block-post-title").filter((_, node) => /^Vattenträning på nyår$/iu.test(normal($(node).text())));
  // Use the advertised Stockholm clock. The CMS datetime offset is inconsistent with winter time.
  const day = $("time.date").filter((_, node) => $(node).attr("datetime")?.startsWith(exactDate+"T") &&
    /^31 dec kl 10:30\s*[-–]\s*11:30$/iu.test(normal($(node).text())));
  const proof = lines($, title.siblings("p.wp-block-paragraph"));
  if (title.length !== 1 || day.length !== 1 ||
      !proof.some(row => /Insläppet öppnar kl[.] 10 och vattenträningen startar kl[.] 10[.]30[.]$/iu.test(row)) ||
      !proof.some(row => /^Ingen föranmälan krävs, det är bara att dyka upp[.]$/iu.test(row)) ||
      !proof.some(row => /^Ordinarie pris 82 kr eller 10-kort[.]$/iu.test(row))) return null;
  return {from:exactDate,to:exactDate,url:tranasNewYearEvent,
    text:"Nyårsafton: vattenträning 10.30–11.30, insläpp från 10.00. Drop-in, 82 kr eller 10-kort."};
}

export async function collectTranasNewYearEvent(section, prior, today, fetchOfficial, trySource) {
  const matches = notice => notice.url === tranasNewYearEvent && notice.from === exactDate;
  const retained = prior?.notices.find(matches);
  section.notices = section.notices.filter(notice => !matches(notice));
  if (today > exactDate) return;
  const outcome = await trySource(tranasNewYearEvent, async () => parseTranasNewYearEvent(
    await fetchOfficial(tranasNewYearEvent, "text", {redirect:"error"})));
  const notice = outcome === undefined ? retained : outcome;
  if (notice) section.notices.push(notice);
}
