import {load} from "cheerio";
import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
export const sportsparkUrl="https://sportspark.dk/svoemmehal-badeland/";
const names=["Tirsdag","Onsdag","Torsdag","Fredag","Søndag"];
const plain=s=>s.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template";
function visible($,n){
  return !$(n).closest(hidden).length&&!$(n).parents().addBack().toArray().some(e=>
    /display\s*:\s*none|visibility\s*:\s*(?:hidden|collapse)/iu.test($(e).attr("style")??""));
}
// The operator's rendered gus grid changes dates/current-day marker
// independently of the general pool admission and measurements. Remove
// just the generated badges/clock cells, with a closed-list structure and
// allowed values; preserve the static gus source rows, holiday notice,
// general admission, any other message, and all material article text.
export function sportsparkArticle(html,url){
  const $=load(html),grid=$("main > section.fac-skema-section"),rows=grid.find(".fac-skema > .fac-skema-dag");
  if(url!==sportsparkUrl||$('head link[rel=canonical]').attr("href")!==url||
      plain($("head title").text())!=="Svømmehal & Badeland i Oksbøl | Sportspark"||
      grid.length!==1||!visible($,grid[0])||rows.length!==5)throw Error("Sportspark public article identity changed");
  for(const [i,n] of rows.toArray().entries()){
    const row=$(n),name=row.children(".fac-skema-hd"),times=row.children(".fac-skema-tider"),badge=row.children(".fac-skema-idag");
    if(name.length!==1||plain(name.text())!==names[i]||times.length!==1||badge.length>1||
        badge.length===1&&plain(badge.text())!=="I dag"||!visible($,n)||!visible($,times[0]))
      throw Error("Sportspark gus row structure changed");
    for(const child of times.contents().toArray()){
      if(child.type==="text"&&!plain(child.data??""))continue;
      if(child.name!=="span")throw Error("Sportspark gus time structure changed");
      const span=$(child),value=plain(span.text());
      if(span.is(".fac-skema-tid")&&/^\d{2}\.\d{2}$/u.test(value)&&span.children().length===0)continue;
      if(span.is(".fac-skema-tom")&&value==="LukketGeschlossenGeslotenClosed")continue;
      throw Error("Sportspark gus status has new meaning");
    }
    badge.remove();times.remove();
  }
  return nordicPageFingerprint($.html(),url);
}
