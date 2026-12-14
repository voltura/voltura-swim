import { normal } from "./stockholm.mjs";
import { bookingHidden, lines, minutes } from "./swedish-timetable.mjs";
import { weekday } from "../src/availability.ts";

const url = "https://upperhouse.se/spa/oppettider/";
const start = "2027-02-21", end = "2027-02-25";
const fullClosure = {from:"2027-02-22", to:"2027-02-24"};
const noticeText = "Upper House Spa, gym och relax stänger för underhåll.";

export function upperHouseMaintenance($, source, today, prior, hours) {
  // The Swedish and English notices omit the year. Their weekdays agree
  // with the reviewed 2027 edition, not an annually recurring closure.
  if (source.url !== url || today > end || !hours) return {exceptions:[],notices:[]};
  const titles = $("main h2").filter((_, x) => /^Underhållsarbete 21\s*[-–]\s*25 februari$/u.test(normal($(x).text())) &&
    !$(x).closest(bookingHidden).length);
  const known = titles.length === 1 && $('link[rel="canonical"]').attr("href") === url;
  const details = known ? lines($, titles.nextUntil("h1,h2,h3","p")) : [];
  const windows = details.map(row => row.match(/^Upper House Spa stänger för planerat underhållsarbete söndagen den 21 februari kl[.] (\d{1,2})[.:](\d{2}) och öppnar åter torsdagen den 25 februari kl[.] (\d{1,2})[.:](\d{2})[.]$/u)).filter(Boolean);
  const scope = details.includes("Under perioden är hela spaavdelningen, inklusive gym, relaxavdelning och omklädningsrum, stängd. Inga behandlingar eller träningsklasser erbjuds.");
  if (!scope || windows.length !== 1) {
    const hasNotice = prior?.notices?.some(n=>n.url===url && n.text===noticeText && n.from===start && n.to===end);
    return hasNotice && prior?.sources?.hours?.url === url ? {
      exceptions: prior.exceptions.filter(item=>item.label===hours.label && item.kind===hours.kind && item.from>=start && item.to<=end && item.to>=today),
      notices: [{from:start,to:end,url,text:noticeText}],
    } : {exceptions:[],notices:[]};
  }
  const [, closingHour, closingMin, openingHour, openingMin] = windows[0];
  const closing = minutes(closingHour,closingMin), opening = minutes(openingHour,openingMin);
  const sunday = hours.week[weekday(start)], thursday = hours.week[weekday(end)];
  if (!sunday?.some(w=>w.start<closing && w.end>=closing) ||
      !thursday?.some(w=>w.start<=opening && w.end>opening)) return {exceptions:[],notices:[]};
  const override = (from,to,intervals)=>({from,to,label:hours.label,kind:hours.kind,intervals});
  return {
    exceptions: [
      override(start,start,sunday.filter(w=>w.start<closing).map(w=>({...w,end:Math.min(w.end,closing)}))),
      override(fullClosure.from,fullClosure.to,[]),
      override(end,end,thursday.filter(w=>w.end>opening).map(w=>({...w,start:Math.max(w.start,opening)}))),
    ].filter(item=>item.to>=today),
    notices: [{from:start,to:end,url,text:noticeText}],
  };
}
