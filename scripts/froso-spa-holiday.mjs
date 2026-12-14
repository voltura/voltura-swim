import { normal } from "./stockholm.mjs";
import { clockRanges, lines, makeGroup } from "./swedish-timetable.mjs";
import { addDays, weekday } from "../src/availability.ts";

export const frosoSpaUrl = "https://www.frosoparkhotel.se/spa/";
const holidayFrom = "2026-12-21", holidayTo = "2027-01-10";
const normalize = text => normal(text).replace(/\s*[-–]\s*/gu,"-");
const clock = value => /^\d{1,2}[.:]\d{2}-\d{1,2}[.:]\d{2}$/u.test(value) ? clockRanges(value) : undefined;
const cells = ($, tbody) => $(tbody).find("tr").toArray().map(tr =>
  $(tr).children("td").toArray().map(td=>normalize($(td).text()))).filter(row=>row.length===3);
const regularDays = [["Mån-tor",0,3],["Fre-lör",4,5],["Söndag",6,6]];
const holidayDays = ["Sön-tor","Fre-lör","Nyårsafton"];

function table($, found, expected) {
  if (found.length!==1) return;
  const rows=cells($,found);
  if (rows.length!==expected.length) return;
  const values=new Map();
  for(const [label,text] of rows){
    if (!expected.includes(label)||values.has(label)) return;
    const intervals=clock(text);
    if(intervals?.length!==1)return;
    values.set(label,intervals);
  }
  return values;
}

export function parseFrosoSpa($, venue, source, today, _supportingPage, prior) {
  const canon=$('head link[rel="canonical"]'), sidebar=$(".sidebar__inner__content");
  if(source.url!==frosoSpaUrl || canon.length!==1 || canon.attr("href")!==frosoSpaUrl ||
      sidebar.length!==1 || !venue.reservationOnly ||
      !lines($,$("main p")).some(row=>row.includes("alltid förboka dagspa"))) {
    throw Error("Missing verified Frösö public spa terms");
  }
  const regular=table($,sidebar.children('div:has(>strong:contains("ORDINARIE ÖPPETTIDER"))').next("table"),regularDays.map(([label])=>label));
  if(!regular)throw Error("Missing Frösö public spa hours");
  const week=Array(7).fill(null);
  for(const [key,low,high] of regularDays)for(let i=low;i<=high;i++)week[i]=regular.get(key);
  const group={...makeGroup({label:"Spa",kind:"swim"},week,source),facilityOnly:true};
  const edition=$('head meta[property="article:modified_time"]');
  const panel=sidebar.find("details").filter((_,e)=>normalize($(e).children("summary").text())==="JUL & NYÅR 21 dec-10 jan");
  const holiday=edition.length===1 && edition.attr("content")?.startsWith("2026-12-10T") && panel.length===1
    ? table($,panel.children("table").first(),holidayDays) : undefined;
  const exceptions=[];
  if(holiday && today<=holidayTo) {
    for(let day=today>holidayFrom?today:holidayFrom;day<=holidayTo;day=addDays(day,1)){
      const range=holiday.get(day==="2026-12-31"?"Nyårsafton":[4,5].includes(weekday(day))?"Fre-lör":"Sön-tor");
      exceptions.push({from:day,to:day,label:group.label,kind:group.kind,intervals:range});
    }
  } else if (today<=holidayTo && prior?.sources?.hours?.url===source.url) {
    const retained=(prior.exceptions??[]).filter(e=>e.from===e.to&&e.from>=holidayFrom&&e.to<=holidayTo&&e.to>=today&&e.label===group.label);
    // Overrides inherit the programme's timestamp. A normal table cannot
    // verify holiday rows that the same response no longer contains.
    if (retained.length) return {hours:prior.hours, hoursSource:prior.sources.hours, exceptions:retained, reservationOnly:true};
  }
  // These are access envelopes for a separately booked visit. They
  // are not individual selectable start times or guaranteed capacity.
  return {hours:[group],exceptions,reservationOnly:true};
}
