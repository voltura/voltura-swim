import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { polarUrl,isPolarHolidayVenue } from "./norwegian-polarbadet-holiday.mjs";

export const polarHoursUrl=polarUrl+"aapningstider",polarApiUrl=polarUrl+"api/innhold";
const from="2026-12-31",through="2027-01-31",ordinaryFrom="2027-01-02";
const date=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const holidayWater="Juleåpningstider – publikumsbad",holidayEntry="Juleåpningstider – innslipp ikke bekreftet";
const blank=()=>Array(7).fill(null),hash=x=>createHash("sha256").update(JSON.stringify(x)).digest("hex");
const proof="81a2c4c15b9d936509a633a6cf4744ee5bbe691b359f15116a5081f2fa25c9cc";
const minute=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
export function polarCurrentInEdition(now){
  const today=date.format(now);return today>=from&&today<=through;
}
export async function fetchPolarPublicContent(fetchImpl){
  const response=await fetchSourceResponse(polarApiUrl,{signal:AbortSignal.timeout(16000),headers:{accept:"application/json"}},
    (destination,options)=>fetchImpl(destination.href,options));
  if(!response.ok||response.url&&response.url!==polarApiUrl||!/^application\/json(?:;|$)/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Polarbadet public timetable API response changed");
  }
  return readSourceResponse(response,"json");
}
function holiday(source,reviewed){
  const base={week:blank(),notes:[],source,validFrom:"2026-12-23",validTo:"2027-01-01"};
  const spans=[["2026-12-23","2026-12-26",false],["2026-12-27","2026-12-30",true],["2026-12-31","2027-01-01",false]];
  return {hours:[{kind:"swim",label:holidayWater,facilityOnly:true,...base},{kind:"entry",label:holidayEntry,...base}],
    exceptions:spans.flatMap(([from,to,open])=>[
      {kind:"swim",label:holidayWater,from,to,intervals:open?[{start:600,end:reviewed?870:900,note:reviewed?"Opp av vannet kl. 14.30.":"Siste innslipp er ikke bekreftet."}]:[]},
      {kind:"entry",label:holidayEntry,from,to,...(open?{unconfirmed:true}:{intervals:[]})},
    ])};
}
function programme(source,data){
  const result=holiday(source,true);
  // Public API uses Sunday=0. The official date selector subtracts 30
  // minutes from closing unless the interval publishes an explicit out time.
  const pools=data.timetable.current.week.pool;
  const week=[...pools.slice(1),pools[0]].map(row=>row.map(slot=>({
    start:minute(slot.start),end:slot.out?minute(slot.out):minute(slot.end)-30,
    ...(slot.type==="adults"?{restricted:true,note:"Voksenbad 18+."}:slot.type==="morning"?{note:"Morgenbad."}:{}),
  })));
  result.hours.push({kind:"swim",label:"Publikumsbad",facilityOnly:true,week,validFrom:ordinaryFrom,validTo:through,
    source:{url:polarApiUrl,checkedAt:source.checkedAt},notes:["Grupper kan bruke deler av anlegget. Tidene viser når du må opp av vannet."]},
  {kind:"entry",label:"Siste innslipp ikke bekreftet",week:blank(),validFrom:ordinaryFrom,validTo:through,notes:[],source});
  return result;
}
export function applyPolarCurrent(html,data,facility,source){
  const section=facility.sections[0],local=date.format(new Date(source.checkedAt));
  if(!isPolarHolidayVenue("no",facility,section)||facility.name!=="Polarbadet"||facility.operator!=="Polarbadet"||
      section.name!=="Polarbadet"||!same(section.location,[69.053364,18.4829251])||facility.upcoming||section.closure||
      section.holidays.length||section.reservationOnly||section.nonPublicAccess||section.memberSwimming||section.sources.specialHours)
    return false;
  const $=load(html);
  if(source.url!==polarHoursUrl||!polarCurrentInEdition(new Date(source.checkedAt))||data?.asOf!==local||
    $("script[src='/_next/static/immutable/chunks/2mml6e0nnyzi0.js']").length!==1||
    reviewedArticleFingerprint(html,source.url).digest!=="94a386bde3e1e640be1088e74251b420873ca6e975b57e898699dc9022a693fa"||
    hash([data.hours,data.notices,data.timetable])!==proof)
    throw Error("Polarbadet public schedule, operating notices or reviewed date selector changed; re-review");
  const prior=section.sources.hours;
  if(Date.parse(prior.checkedAt)>=Date.parse(source.checkedAt))return false;
  const old=prior.url===polarUrl&&Date.parse(prior.checkedAt)?holiday(prior,false):undefined;
  const fresh=prior.url===polarHoursUrl?programme(prior,data):undefined;
  const empty=prior.url===polarUrl&&prior.checkedAt===""&&!section.hours.length&&!section.exceptions.length&&!section.sources.hoursSupplement;
  if(!empty&&!(old&&!section.sources.hoursSupplement&&same(section.hours,old.hours)&&same(section.exceptions,old.exceptions))&&
    !(fresh&&same(section.sources.hoursSupplement,{url:polarApiUrl,checkedAt:prior.checkedAt})&&same(section.hours,fresh.hours)&&same(section.exceptions,fresh.exceptions)))return false;
  const next=programme(source,data);
  section.hours=next.hours;section.exceptions=next.exceptions;
  section.sources={...section.sources,hours:source,hoursSupplement:{url:polarApiUrl,checkedAt:source.checkedAt}};
  return true;
}
