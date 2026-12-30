import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";
import { clockRanges } from "./swedish-timetable.mjs";

const url = "https://lund.se/hogevall/oppettider-priser-och-kontakt/oppettider-pa-hogevall";
const prefix = "Hopptornet och tävlingsbassängen är öppna för allmänheten kl. ";
const familyPrefix = "Familjetid i kombibassängen kl. ";
const end = "2027-01-10";
const dates = new Map([
  ["21–23 december",["2026-12-21","2026-12-23"]],
  ["24 december (julafton)",["2026-12-24","2026-12-24"]],
  ["25 december (juldagen)",["2026-12-25","2026-12-25"]],
  ["26–30 december",["2026-12-26","2026-12-30"]],
  ["31 december (nyårsafton)",["2026-12-31","2026-12-31"]],
  ["1 januari 2027 (nyårsdagen)",["2027-01-01","2027-01-01"]],
  ["2–6 januari 2027",["2027-01-02","2027-01-06"]],
  ["9–10 januari 2027",["2027-01-09","2027-01-10"]],
]);
const splitDates = new Map([
  ["21 december", ["2026-12-21", "2026-12-21"]],
  ["22 december", ["2026-12-22", "2026-12-22"]],
  ["23 december", ["2026-12-23", "2026-12-23"]],
  ...[...dates].slice(1),
]);
const hm = minute => String(Math.floor(minute/60)).padStart(2,"0")+"."+String(minute%60).padStart(2,"0");

function validEdition($) {
  const canonical=$('link[rel="canonical"]'), href=canonical.attr("href");
  const title = $("h2[id^='h-Oppettiderjulochnyar2026']");
  if (canonical.length !== 1 || !href || URL.parse(href, url)?.href !== url ||
      $("h1#h-OppettiderpaHogevall").length !== 1 || title.length !== 1 ||
      title.closest("[hidden],[aria-hidden=true i],template").length) return;
  if (normal(title.text()) === "Öppettider jul och nyår 2026 (21 dec – 10 jan)") return dates;
  if (title.attr("id") === "h-Oppettiderjulochnyar202621decembertill10januari" &&
      normal(title.text()) === "Öppettider jul och nyår 2026 (21 december till 10 januari)") return splitDates;
}

export function parseHogevallHolidayDiving(html,today) {
  const $=load(html);
  const published = validEdition($);
  if(!published||
      normal($("h3#h-Oppettiderforhopptornet + p").text())!==
        "Hopptornet finns vid tävlingsbassängen. Hopptornet och bassängen är öppen för allmänheten på tiderna nedan."||
      $("h3#h-Hopptornet").length!==1||normal($("h3#h-Hopptornet").text())!=="Hopptornet") {
    throw new Error("Unverified Högevall public diving edition");
  }
  const rows=$("h3#h-Hopptornet + table > tbody > tr").toArray();
  const seen=new Set(), notices=[];
  if(rows.length!==published.size) throw new Error("Incomplete Högevall diving dates");
  for(const entry of rows){
    const row=$(entry), cells=row.children("td");
    const heading=normal(cells.first().text()), span=published.get(heading);
    if(cells.length!==2||!span||seen.has(heading)) throw new Error("Unverified Högevall diving date");
    seen.add(heading);
    const clocks=cells.eq(1).children("p").map((_,x)=>normal($(x).text())).get();
    const slots=clocks.map(clock=>/^\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}$/u.test(clock)
      ? clockRanges(clock)?.[0] : null);
    if(!slots.length||slots.length>4||slots.some((slot,i)=>!slot||i>0&&slots[i-1].end>slot.start)) {
      throw new Error("Invalid Högevall public diving clocks");
    }
    const text=prefix+slots.map(({start,end})=>hm(start)+"–"+hm(end)).join(", ")+".";
    for(let d=span[0];d<=span[1];d=addDays(d,1)) if(d>=today)notices.push({from:d,to:d,url,text});
  }
  return notices;
}

export function parseHogevallHolidayFamily(html,today) {
  const $=load(html);
  const heading=$("h3#h-Familjetiderikombibassangen");
  const depth=heading.next("p");
  if(!validEdition($)||heading.length!==1||normal(heading.text())!=="Familjetider i kombibassängen"||
    !/^Djup 75\s*[-–]\s*80 cm$/u.test(normal(depth.text()))) {
    throw new Error("Unverified Högevall family-swim edition");
  }
  const rows=depth.next("table").children("tbody").children("tr").toArray();
  const notices=[],seen=new Set();
  if(rows.length!==15) throw new Error("Incomplete Högevall family timetable");
  for(const entry of rows){
    const cells=$(entry).children("td"), label=normal(cells.first().text()), clock=normal(cells.eq(1).text());
    const match=label.match(/^(\d{1,2})(?:\s*[-–]\s*(\d{1,2}))? (december|januari)( 2027)?(?: \((?:julafton|juldagen|nyårsafton|nyårsdagen)\))?$/u);
    if(cells.length!==2||!match||!/^\d{1,2}[.:]\d{2}\s*[–-]\s*\d{1,2}[.:]\d{2}$/u.test(clock)) {
      throw new Error("Invalid Högevall family day or clock");
    }
    const [, first,last,month,year]=match, jan=month==="januari";
    if(jan!==Boolean(year)||Number(last??first)<Number(first)) throw new Error("Invalid Högevall family date range");
    const [window]=clockRanges(clock)??[];
    if(!window) throw new Error("Missing Högevall family swim interval");
    for(let d=Number(first);d<=Number(last??first);d++){
      const date=(jan?"2027-01-":"2026-12-")+String(d).padStart(2,"0");
      if(date<"2026-12-21"||date>end||!Number.isFinite(Date.parse(date))||
        new Date(date).toISOString().slice(0,10)!==date||seen.has(date)) throw new Error("Invalid or duplicate Högevall family date");
      seen.add(date);
      if(date>=today)notices.push({from:date,to:date,url,text:familyPrefix+hm(window.start)+"–"+hm(window.end)+" (75–80 cm djup)."});
    }
  }
  if(seen.size!==21) throw new Error("Missing Högevall family dates");
  return notices;
}

export async function collectHogevallHolidayDiving(section,previous,today,fetchOfficial,trySource) {
  if(section.id!=="hogevall")return;
  const ours=(n,text)=>n.url===url&&n.text.startsWith(text);
  const recover=text=>previous?.notices.filter(n=>ours(n,text)&&n.from===n.to&&n.to>=today&&n.to<=end)??[];
  const html=today<=end?await trySource(url,()=>fetchOfficial(url)):undefined;
  const diving=today>end?[]:html?await trySource(url,async()=>parseHogevallHolidayDiving(html,today)):undefined;
  const family=today>end?[]:html?await trySource(url,async()=>parseHogevallHolidayFamily(html,today)):undefined;
  section.notices=[...section.notices.filter(n=>!ours(n,prefix)&&!ours(n,familyPrefix)),
    ...(diving??recover(prefix)), ...(family??recover(familyPrefix))];
}
