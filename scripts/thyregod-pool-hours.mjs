import { load } from "cheerio";
import { isDeepStrictEqual as same } from "node:util";
import { thyregodHolidayOverlay } from "./thyregod-holiday-poster.mjs";

export const thyregodId = "dk-center-thyregod";
export const thyregodUrl = "https://centerthyregod.dk/svommehal-badeland";
const normalize = s => s.replace(/\s+/gu, " ").trim().replace(/\s+–\s+/gu, " - ");
const rows = [
  ["Mandag", "06.00 - 08.00 17.00 - 19.00"], ["Tirsdag", "19.30 - 21.00"],
  ["Onsdag", "06.00 - 08.00 09.30 - 12.00"], ["- Kun voksne", "15.00 - 16.00"],
  ["- Åbent for alle", "16.00 - 19.30"], ["Fredag", "06.00 - 08.00"], ["Lørdag", "10.00 - 13.40"], ["Søndag", "10.00 - 13.40"],
];
const from = "2026-12-10";
const to = "2027-01-10";
export function parseThyregodHours(html, source, id, posters) {
  const localDay = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Copenhagen" }).format(new Date(source.checkedAt));
  const $ = load(html);
  const marker = $("h2,h3").filter((_, node) =>
    normalize($(node).text()) === "Åbningstider og priserOBS. vi ændre åbningstider i skolernes ferie.");
  const found = $("ul").filter((_, node) => $(node).children("li.el-item").find(".el-title").first().text().trim() === "Mandag");
  if (id !== thyregodId || source.url !== thyregodUrl || marker.length !== 1 || found.length !== 1 || localDay < from || localDay > to) {
    throw Error("Thyregod timetable or school holiday rule needs review");
  }
  found.find("br").replaceWith(" ");
  const recorded = found.children("li.el-item").toArray().map(node =>
    [normalize($(node).find(".el-title").text()), normalize($(node).find(".el-content").text())]);
  if (JSON.stringify(recorded) !== JSON.stringify(rows)) throw Error("Thyregod session or restriction changed");
  // No public series is inferred for the separate adult-only swim.
  const week = [[[360,480],[1020,1140]],[[1170,1260]],[[360,480],[570,720],[960,1170]],null,
    [[360,480]],[[600,820]],[[600,820]]].map(day => day?.map(([start,end]) => ({ start,end })) ?? null);
  const exceptions = [];
  for (let time = Date.parse("2026-12-19"); time <= Date.parse("2027-01-03"); time += 86400000) {
    const day = new Date(time).toISOString().slice(0,10);
    exceptions.push({ from: day, to: day, kind: "swim", unconfirmed: true });
  }
  const holiday = thyregodHolidayOverlay(exceptions, source, posters);
  return {
    hours: [{ label: "Offentlig svømning", kind: "swim", week, validFrom: from, validTo: to, source,
      notes: ["Den særskilte voksentid onsdag 15.00–16.00 er ikke medregnet i tiderne for alle.", ...holiday.notes] }],
    exceptions: holiday.exceptions,
    hoursSupplement: holiday.hoursSupplement,
  };
}


// The holiday question can be resolved without modifying an independent
// public programme, separately verified closure, or a newer source stamp.
export function ownsThyregodPrevious(section,html,source,digests) {
  const old=section.sources?.hours;
  if(old?.url!==thyregodUrl||!(Date.parse(old.checkedAt)<=Date.parse(source.checkedAt))||
    section.closure||section.holidays?.length||section.sources?.specialHours)return false;
  const order=x=>x.toSorted((a,b)=>a.from.localeCompare(b.from));
  try {
    const p=parseThyregodHours(html,old,thyregodId,digests);
    if(same(section.hours,p.hours)&&same(order(section.exceptions),order(p.exceptions))&&same(section.sources.hoursSupplement,p.hoursSupplement))return true;
    const legacyHours=p.hours.map(g=>({...g,notes:g.notes.slice(0,1)}));
    const legacyExceptions=p.exceptions.map(({from,to,kind})=>({from,to,kind,unconfirmed:true}));
    return !section.sources.hoursSupplement&&same(section.hours,legacyHours)&&same(order(section.exceptions),order(legacyExceptions));
  }catch{return false;}
}
