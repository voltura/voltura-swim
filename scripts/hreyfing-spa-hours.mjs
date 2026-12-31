import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse,readSourceResponse } from "./source-response.mjs";

const id="is-hreyfing-spa",slug="hreyfing-spa";
const url="https://www.hreyfing.is/hreyfing-spa/opnunartimi-spa/";
const holidayUrl="https://www.hreyfing.is/um-hreyfingu/jol-2026-opnunartimi/";
export const hreyfingPosterUrl="https://www.hreyfing.is/media/od4fkehq/1-opnunarti-mi-jo-l-4_5.png?width=595&format=webp&quality=100";
const pin=["Hreyfing Spa","Hreyfing","0000","Hreyfing Spa","Álfheimum 74, 104 Reykjavík","mixed",false];
const site="https://www.hreyfing.is/gjafakort/spa-adgangur/";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Atlantic/Reykjavik"});
const from="2026-12-23",through="2027-01-31";
const spaLabel="Opnunartími heilsulindar",entryLabel="Aðgangur háður staðfestingu";
const win=(start,end)=>({start,end});
const week=()=>[...Array.from({length:5},()=>[win(420,1140)]),[win(540,1080)],[win(600,1020)]];
// The exact dated poster has two separate lines for the fitness centre
// and Spa. Only the smaller Spa line is transcribed below.
const holiday=[
  ["2026-12-23","2026-12-23",[win(420,1140)]],
  ["2026-12-24","2026-12-25",[]],
  ["2026-12-26","2026-12-26",[win(600,900)]],
  ["2026-12-27","2026-12-27",[win(600,1020)]],
  ["2026-12-28","2026-12-30",[win(420,1140)]],
  ["2026-12-31","2027-01-01",[]],
];
function programme(source){
  const specialHours={url:holidayUrl,checkedAt:source.checkedAt};
  const hours=[
    {label:spaLabel,kind:"swim",facilityOnly:true,week:week(),validFrom:from,validTo:through,source,
      notes:["Birtur opnunartími heilsulindarinnar; bókun og lausir tímar eru ekki staðfestir."]},
    {label:entryLabel,kind:"entry",week:Array(7).fill(null),validFrom:from,validTo:through,source,notes:[]},
  ];
  const exceptions=holiday.flatMap(([from,to,intervals])=>[
    {from,to,kind:"swim",source:specialHours,intervals},
    {from,to,kind:"entry",source:specialHours,...(intervals.length?{unconfirmed:true}:{intervals:[]})},
  ]);
  return {hours,exceptions,specialHours};
}

export async function fetchHreyfingHoliday({fetchImpl=globalThis.fetch}={}){
  const html=await fetchNordicSource(holidayUrl,{fetchImpl});
  const response=await fetchSourceResponse(hreyfingPosterUrl,{signal:AbortSignal.timeout(12000)},
    (destination,options)=>{
      if(destination.href!==hreyfingPosterUrl)throw Error("Hreyfing holiday poster redirected");
      return fetchImpl(destination.href,options);
    });
  if(!response.ok||response.url!==hreyfingPosterUrl||!/^image\/webp\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Hreyfing holiday poster unavailable");
  }
  return {html,bytes:await readSourceResponse(response,"bytes")};
}
export function parseHreyfingHours(html,source,venue,extra){
  const day=local.format(new Date(source.checkedAt));
  if(venue!==slug||source.url!==url||day<"2026-12-31"||day>through)throw Error("Wrong Hreyfing timetable edition");
  const ordinary=reviewedArticleFingerprint(html,url);
  if(ordinary.title!=="Opnunartími spa | Hreyfing heilsuklúbbur"||
    ordinary.digest!=="a2b0656fe151b08338bf85a5face73c3035be3a30065cc27fc5fbf996593f748")throw Error("Hreyfing Spa ordinary timetable changed");
  const poster=reviewedArticleFingerprint(extra?.html,holidayUrl);
  const $=load(extra.html);
  const images=$("main img").filter((_,e)=>!$(e).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
    $(e).attr("alt")==="Opnunartími yfir hátíðarnar"&&new URL($(e).attr("src")??"",holidayUrl).href===hreyfingPosterUrl);
  if(poster.title!=="Jól 2026 Opnunartími | Hreyfing heilsuklúbbur"||
    poster.digest!=="d9aff2d2f7bc2db98acca38a882838c3cc777b65d026f096d2732c277bb01603"||
    images.length!==1||images.parents().addBack().filter("[style]").toArray().some(e=>
      /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")))||
    !extra.bytes||createHash("sha256").update(extra.bytes).digest("hex")!=="0751a2a20f3d3a3ffa1dc7083e76c8f6ed33796a6e60464539d87b0df8c9200e")
    throw Error("Hreyfing Spa holiday poster changed");
  return programme(source);
}
const exceptionKey=row=>{const value={...row};delete value.source;return value;};
export function hreyfingForRefresh(){
  return {slug,url,extraUrl:holidayUrl,extra:fetchHreyfingHoliday,parse:parseHreyfingHours,
    destination:(f,s)=>f.id===id&&s.id===id&&f.sections.length===1&&s.website===site&&matchesNordicReviewPin(f,s,pin),
    owns(s,source){
      const old=s.sources.hours;
      if(s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length||
        old.url!==url||!old.checkedAt||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
      if(old.checkedAt==="2026-12-07T22:59:05.358Z"&&!s.sources.specialHours){
        return !s.exceptions.length&&same(s.hours,[{label:"Heilsulind",kind:"entry",week:week(),notes:[],source:old}]);
      }
      const p=programme(old);
      return same(s.hours,p.hours)&&same(s.sources.specialHours,p.specialHours)&&s.exceptions.length===p.exceptions.length&&
        s.exceptions.every(x=>x.source?.url===holidayUrl&&Date.parse(x.source.checkedAt)<=Date.parse(old.checkedAt)&&p.exceptions.some(y=>same(exceptionKey(x),exceptionKey(y))))&&
        p.exceptions.every(x=>s.exceptions.some(y=>same(exceptionKey(x),exceptionKey(y))));
    },
  };
}
