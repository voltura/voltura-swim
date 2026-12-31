import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse,readSourceResponse } from "./source-response.mjs";

const id="dk-dgi-huset-vordingborg",site="https://dgihusetvordingborg.dk/";
const url=site+"info/aabningstider/",holidayPage=site+"aabningstider-juleferien/";
const ordinaryPdf=site+"wp-content/uploads/Aabningstider-fra-1.-november-2025.pdf";
const holidayPdf=site+"wp-content/uploads/Juleferie-aabningstider-2026-1.pdf";
const pin=["DGI Huset Vordingborg","","390","DGI Huset Vordingborg","Solbakkevej 42-56, 4760 Vordingborg","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const from="2026-12-21",through="2027-01-31",swimLabel="Vandhuset – adgang til bassiner",entryLabel="Reception – køb af enkeltbilletter";
const win=(start,end)=>({start,end});
const morning=win(360,660),weekend=win(420,900),reception=win(480,1230),weekendReception=win(480,930);
// Only the Vandhuset column, not fitness or the separate sauna extension.
const week=[[morning,win(960,1200)],[win(360,480)],[morning,win(960,1200)],[morning,win(960,1260)],[win(360,1020)],[weekend],[weekend]];
const entryWeek=[[reception],[reception],[reception],[win(480,1290)],[win(480,1140)],[weekendReception],[weekendReception]];
const holidayMorning=win(360,780),holidaySplit=[holidayMorning,win(960,1200)],holidayReception=[win(480,1140)];
const saturdayReception=[weekendReception];
const holiday=[
  ["2026-12-21",holidaySplit,holidayReception],["2026-12-22",[holidayMorning],[win(480,1080)]],
  ["2026-12-23",holidaySplit,holidayReception],["2026-12-24",[win(360,720)],[win(480,660)]],
  ["2026-12-25",[],[]],["2026-12-26",[],[]],["2026-12-27",[weekend],saturdayReception],
  ["2026-12-28",holidaySplit,holidayReception],["2026-12-29",[holidayMorning],[win(480,1080)]],
  ["2026-12-30",holidaySplit,holidayReception],["2026-12-31",[win(360,720)],[win(480,660)]],
  ["2027-01-01",[],[]],["2027-01-02",[weekend],saturdayReception],["2027-01-03",[weekend],saturdayReception],
  ["2027-01-04",holidaySplit,holidayReception],
];
function programme(source){
  const pdf={url:ordinaryPdf,checkedAt:source.checkedAt},supplement={url:holidayPdf,checkedAt:source.checkedAt};
  const hours=[
    {label:swimLabel,kind:"swim",facilityOnly:true,week,validFrom:from,validTo:through,source:pdf,
      notes:["Adgang til omklædning 15 minutter før. Varmtvandsbassiner og sauna kan være optaget af hold."]},
    {label:entryLabel,kind:"entry",week:entryWeek,validFrom:from,validTo:through,source:pdf,
      notes:["Enkeltbilletter købes i receptionens åbningstid."]},
  ];
  const exceptions=holiday.flatMap(([day,swim,entry])=>[
    {from:day,to:day,kind:"swim",source:supplement,intervals:swim},
    {from:day,to:day,kind:"entry",source:supplement,intervals:entry},
  ]);
  return {hours,exceptions,hoursSupplement:supplement};
}
function linked(html,address,title,digest,target){
  const proof=reviewedArticleFingerprint(html,address);
  const $=load(html);
  if(proof.title!==title||proof.canonical!==address||proof.digest!==digest||
    $("main a").filter((_,e)=>$(e).attr("href")===target&&!$(e).closest("[hidden],[inert],[aria-hidden=true i],s,del,strike,template").length&&
      !$(e).parents().addBack().filter("[style]").toArray().some(p=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(p).attr("style")))).length!==1)
    throw Error("Vordingborg authoritative timetable link changed");
}
async function pdfBytes(url,fetchImpl){
  const response=await fetchSourceResponse(url,{signal:AbortSignal.timeout(12000)},(destination,options)=>{
    if(destination.href!==url)throw Error("Vordingborg PDF redirected");return fetchImpl(destination.href,options);
  });
  if(!response.ok||response.url!==url||!/^application\/pdf\b/iu.test(response.headers.get("content-type")??"")){
    await response.body?.cancel();throw Error("Vordingborg PDF unavailable");
  }
  return readSourceResponse(response,"bytes");
}
function provePdf(bytes,digest){
  if(!(bytes instanceof Uint8Array)||createHash("sha256").update(bytes).digest("hex")!==digest)throw Error("Vordingborg PDF edition changed");
}
export function parseVordingborgHours(html,source,venue,extra){
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||day<"2026-12-31"||day>through)throw Error("Wrong Vordingborg timetable edition");
  linked(html,url,"Åbningstider | DGI Huset Vordingborg","ffc2ce1de3add100edc46032dea8a8a396d2beb805c5f41ca5fa5120d24ae6f9",ordinaryPdf);
  linked(html,url,"Åbningstider | DGI Huset Vordingborg","ffc2ce1de3add100edc46032dea8a8a396d2beb805c5f41ca5fa5120d24ae6f9",holidayPage);
  linked(extra?.html,holidayPage,"Åbningstider juleferien | DGI Huset Vordingborg","c5f5d22b0e47fcf16d737e8d14ea6053b2d4a9bc81bc0bb1b5a1f8eca2faa128",holidayPdf);
  provePdf(extra.ordinary,"31c180c0bbf07357f803117b7860b28daca3c59f2ab3a27babb31fe532fd4121");
  provePdf(extra.holiday,"98f2d145fb9c5ca69bd57d13bd32b33ef028dfd5b8e5285bdc67f41336abaa33");
  return programme(source);
}
const exceptionKey=row=>{const value={...row};delete value.source;return value;};
export function vordingborgRoute(facility,now){
  if(facility.id!==id||local.format(now)<"2026-12-31"||local.format(now)>through)return;
  return {id,url,extraUrl:holidayPage,through,parse:parseVordingborgHours,
    async extra({fetchImpl}) {
      const [html,ordinary,holiday]=await Promise.all([fetchNordicSource(holidayPage,{fetchImpl}),pdfBytes(ordinaryPdf,fetchImpl),pdfBytes(holidayPdf,fetchImpl)]);
      return {html,ordinary,holiday};
    },
    matches(f,s){
      if(f.sections.length!==1||s.id!==id||s.website!==site||!matchesNordicReviewPin(f,s,pin)||
        s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length)return false;
      const source=s.sources.hours;
      if(source.url===site&&source.checkedAt===""&&!s.sources.hoursSupplement)return !s.hours.length&&!s.exceptions.length;
      if(source.url!==url||!source.checkedAt||Date.parse(source.checkedAt)>+now)return false;
      const p=programme(source);
      return same(s.hours,p.hours)&&same(s.sources.hoursSupplement,p.hoursSupplement)&&
        s.exceptions.length===p.exceptions.length&&s.exceptions.every(x=>x.source?.url===holidayPdf&&Date.parse(x.source.checkedAt)<=Date.parse(source.checkedAt)&&p.exceptions.some(y=>same(exceptionKey(x),exceptionKey(y))))&&
        p.exceptions.every(x=>s.exceptions.some(y=>same(exceptionKey(x),exceptionKey(y))));
    }};
}
