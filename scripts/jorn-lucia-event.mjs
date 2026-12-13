import {createHash} from "node:crypto";
import {load} from "cheerio";
import {normal} from "./stockholm.mjs";

export const jornEventIndex = "https://jorn.se/evenemang/";
export const jornLuciaPoster = "https://jorn.se/wp-content/uploads/2026/11/Luciabad-2.jpg";
const posterSha256="87eaf72d03cda35b9a6ca76c829fad94d3ec8a0b35515e33ffec3dbefe8918e5";
const date="2026-12-13";
const text="Gratis luciabad kl. 13.00–14.30. Evenemanget pågår till kl. 15.00.";

export function jornLuciaListed(html) {
  const page=load(html);
  if (page("link[rel=canonical]").attr("href")!==jornEventIndex) return false;
  const linked=page(".entry-content .wp-block-image figure a").filter((_,e)=>{
    const anchor=page(e);
    return anchor.attr("href")===jornLuciaPoster&&anchor.find("img.wp-image-14357").length===1;
  });
  const timestamp=linked.closest(".wp-block-image").prev("p").find("strong").toArray().map(e=>normal(page(e).text()));
  return linked.length===1 && timestamp.length===2 && /^söndag 13 december$/iu.test(timestamp[0]) &&
    /^kl[.] 13:00\s*[-–]\s*15:00$/u.test(timestamp[1]);
}

export function applyJornLucia(section, prior, today, confirmed) {
  if (today!==date) return;
  const group=section.hours.find(h=>h.kind==="swim"&&h.label==="Allmäntbad");
  if (!group || section.exceptions.some(x=>x.from<=date&&date<=x.to&&x.kind===group.kind&&x.label===group.label)) return;
  const existing=prior?.notices?.find(n=>n.from===date&&n.to===date&&n.url===jornEventIndex&&n.text===text);
  const old=prior?.exceptions?.find(x=>x.from===date&&x.to===date&&x.kind===group.kind&&x.label===group.label&&
    x.intervals?.length===1&&x.intervals[0].start===780&&x.intervals[0].end===870);
  if (!(confirmed===true || confirmed===undefined&&existing&&old)) return;
  section.exceptions.push({from:date,to:date,kind:group.kind,label:group.label,intervals:[{start:780,end:870}]});
  if (!section.notices.some(n=>n.from===date&&n.url===jornEventIndex)) section.notices.push({from:date,to:date,text,url:jornEventIndex});
}

export async function collectJornLucia(section, prior, today, fetchOfficial, trySource) {
  if (today!==date) return;
  const verified=await trySource(jornEventIndex,async()=>{
    if (!jornLuciaListed(await fetchOfficial(jornEventIndex))) return false;
    const bytes=await fetchOfficial(jornLuciaPoster,"bytes");
    return bytes instanceof Uint8Array && bytes.length<=800000 &&
      createHash("sha256").update(bytes).digest("hex")===posterSha256;
  });
  applyJornLucia(section,prior,today,verified);
}
