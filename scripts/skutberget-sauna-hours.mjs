import { normal } from "./stockholm.mjs";
import { clockRanges, lines, makeGroup } from "./swedish-timetable.mjs";

export const skutbergetHours = "https://skutbergetsmotionscentral.se/oppettider/";
const confirmedSpa = "Bastun har öppet samma tider som motionscentralen men bastuaggregaten stängs av 30 minuter innan stängning.";
const holidayDays = [
  ["Julafton","12-24"],["Juldagen","12-25"],["Annandagen","12-26"],["Nyårsafton","12-31"],
  ["Nyårsdagen","01-01"],["Trettondagsafton","01-05"],["Trettondagen","01-06"],
];
function parseClock(text) {
  if (/^STÄNGT$/iu.test(text)) return [];
  const match=text.match(/^(\d{1,2})\s*[-–]\s*(\d{1,2})$/u);
  return match && clockRanges(match[1]+":00-"+match[2]+":00");
}

export function parseSkutbergetSauna($, _venue, source, today, _supportingPage, prior) {
  const canon=$('head link[rel="canonical"]'), h1=$(".page-content h1"), content=$(".page-content");
  if(source.url!==skutbergetHours || canon.length!==1 || canon.attr("href")!==skutbergetHours ||
     content.length!==1 || h1.length!==1 || normal(h1.text())!=="Motionscentralens öppettider") {
    throw Error("Missing verified Skutberget sauna timetable");
  }
  const rows=lines($,content);
  if(!rows.some(row=>row.startsWith(confirmedSpa))) throw Error("Missing Skutberget sauna-specific access");
  const regular=[
    [/^Måndagar, onsdagar, fredagar: (.+)$/u,[0,2,4]],
    [/^Tisdagar, torsdagar: (.+)$/u,[1,3]],
    [/^Lördagar, söndagar: (.+)$/u,[5,6]],
  ];
  const week=Array(7).fill(null);
  for(const [pattern,days] of regular){
    const matches=rows.flatMap(row=>[row.match(pattern)].filter(Boolean));
    const intervals=matches.length===1 && parseClock(matches[0][1]);
    if(intervals?.length!==1) throw Error("Incomplete Skutberget sauna timetable");
    for(const day of days) week[day]=intervals;
  }
  const group={...makeGroup({label:"Bastu",kind:"swim"},week,source),facilityOnly:true};
  const edition=$('head meta[property="article:modified_time"]');
  const matches=rows.indexOf("Avvikande öppettider:");
  const exact=edition.length===1 && edition.attr("content")?.startsWith("2026-12-08T") &&
    rows.some(row=>/^EXTRAÖPPET 9\/12: 9-21$/u.test(row)) && matches>=0;
  let exceptions=[];
  if(exact) {
    for(const [index,[name,monthDay]] of holidayDays.entries()){
      const match=rows[matches+index+1]?.match(new RegExp("^"+name+": (.+)$","u"));
      const intervals=match && parseClock(match[1]);
      if(!intervals) { exceptions=[]; break; }
      const date=(monthDay.startsWith("01")?"2027-":"2026-")+monthDay;
      if(date>=today)exceptions.push({from:date,to:date,label:group.label,kind:group.kind,intervals});
    }
  }
  if(!exceptions.length && prior?.sources?.hours?.url===source.url) {
    const dates=new Set(holidayDays.map(([,monthDay])=>(monthDay.startsWith("01")?"2027-":"2026-")+monthDay));
    exceptions=(prior.exceptions??[]).filter(e=>e.from===e.to&&e.to>=today&&dates.has(e.from)&&e.label===group.label&&e.kind===group.kind);
  }
  return {hours:[group], exceptions};
}
