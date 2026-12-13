import { normal } from "./stockholm.mjs";
import { lines } from "./swedish-timetable.mjs";

const spa = "https://www.nayaretreat.se/spa-pa-oland/";
export const nayaWinterSource = "https://www.nayaretreat.se/om-naya/";
const closureText = "Relaxen är stängd när hotellet är stängt.";
const periods = [{from:"2026-12-21",to:"2026-12-27"},{from:"2027-01-02",to:"2027-01-31"}];

export function nayaWinter($spa, $winter, source, today, prior) {
  const relevant = periods.find(period=>period.to>=today);
  if (!relevant) return;
  const metadata=$winter?.('head meta[property="article:modified_time"]');
  const current = source.url===spa && $spa('head link[rel="canonical"]').attr("href")===spa &&
    $winter?.('head link[rel="canonical"]').attr("href")===nayaWinterSource &&
    metadata?.length===1 && metadata.attr("content")?.startsWith("2026-11-23T");
  const closes = current && lines($winter,$winter("main p")).some(text=>
    /^Stora delar av året[.] Stängt måndag[–-]onsdag till 30 april, tisdag från 4 maj till 25 maj, 21[–-]27 december och 2[–-]31 januari[.] Bokningen visar vilka datum som är öppna[.]$/u.test(normal(text)));
  const spaFollows = current && lines($spa,$spa("main p")).some(text=>text.startsWith("Ja, de dagar hotellet har öppet. Bastun, jacuzzin och poolen"));
  if (closes && spaFollows) return { ...relevant,url:nayaWinterSource,text:closureText };
  // Only keep an already verified matching edition. Do not copy the
  // contradictory December 28–30 editorial dates or infer a new season.
  const old=prior?.closure;
  if (old?.url===nayaWinterSource && old.text===closureText && old.from===relevant.from && old.to===relevant.to) return old;
}
