import { load } from "cheerio";
import { normal } from "./stockholm.mjs";
import { addDays } from "../src/availability.ts";
import { clockRanges } from "./swedish-timetable.mjs";

const url = "https://lund.se/hogevall/oppettider-priser-och-kontakt/oppettider-pa-hogevall";
const prefix = "Hopptornet och tävlingsbassängen är öppna för allmänheten kl. ";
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
const hm = minute => String(Math.floor(minute/60)).padStart(2,"0")+"."+String(minute%60).padStart(2,"0");

export function parseHogevallHolidayDiving(html,today) {
  const $=load(html), canonical=$('link[rel="canonical"]'), href=canonical.attr("href");
  if(canonical.length!==1||!href||new URL(href,url).href!==url||
      $("h1#h-OppettiderpaHogevall").length!==1||
      normal($("h2#h-Oppettiderjulochnyar2026").text())!=="Öppettider jul och nyår 2026 (21 dec – 10 jan)"||
      normal($("h3#h-Oppettiderforhopptornet + p").text())!==
        "Hopptornet finns vid tävlingsbassängen. Hopptornet och bassängen är öppen för allmänheten på tiderna nedan."||
      $("h3#h-Hopptornet").length!==1||normal($("h3#h-Hopptornet").text())!=="Hopptornet") {
    throw new Error("Unverified Högevall public diving edition");
  }
  const rows=$("h3#h-Hopptornet + table > tbody > tr").toArray();
  const seen=new Set(), notices=[];
  if(rows.length!==dates.size) throw new Error("Incomplete Högevall diving dates");
  for(const entry of rows){
    const row=$(entry), cells=row.children("td");
    const heading=normal(cells.first().text()), span=dates.get(heading);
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

export async function collectHogevallHolidayDiving(section,previous,today,fetchOfficial,trySource) {
  if(section.id!=="hogevall")return;
  const ours=n=>n.url===url&&n.text.startsWith(prefix);
  const old=previous?.notices.filter(n=>ours(n)&&n.from===n.to&&n.to>=today&&n.to<=end)??[];
  const rows=today<=end?await trySource(url,async()=>parseHogevallHolidayDiving(await fetchOfficial(url),today)):[];
  section.notices=[...section.notices.filter(n=>!ours(n)),...(rows??old)];
}
