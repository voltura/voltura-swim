import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const id="no-grottebadet",website="https://grottebadet.no/";
export const grotteHolidayArticle=website+"2026/12/01/apningstider-i-juleferien-2/";
export const grotteHolidayPoster=website+"wp-content/uploads/2026/11/Apningstider-Jul-2026_1080x1350.png";
const posterDigest="3d47a6dd9ea2400d52d4cceb5faa53c71fc1f35bd7d0e4e116130c99097c5d4e";
const pin=["Grottebadet","Grottebadet","5503","Grottebadet","Håkons gate 7, 9405 Harstad","indoor",false];
const from="2026-12-21",through="2027-01-03";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dates=Array.from({length:14},(_,i)=>new Date(Date.UTC(2026,11,21+i)).toISOString().slice(0,10));
const swimLabel="Juleferien – publikumsbad",entryLabel="Juleferien – siste innslipp ikke oppgitt";
// Hand-reviewed original operator poster, 960 × 1200. Weekdays and
// dates match 2026–27. The poster explicitly requires leaving the water
// 30 minutes before the advertised hall closure.
const opening=[[11,18],[11,18],[11,15],null,null,[10,18],[11,18],[11,18],[11,18],[11,18],[11,15],null,[10,18],[11,18]];
const obscured=($,node)=>$(node).closest('[hidden],[inert],[aria-hidden=true i],template,s,del,strike').length||
  $(node).parents().addBack().filter("[style]").toArray().some(e=>
    /(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden)\b/iu.test($(e).attr("style")));
function checkSource(source) {
  const today=local.format(new Date(source.checkedAt));
  if(source.url!==grotteHolidayArticle||today<from||today>through)throw Error("Wrong Grottebadet holiday edition");
}
export function grotteHolidayProgramme(source) {
  checkSource(source);
  const proof={url:grotteHolidayPoster,checkedAt:source.checkedAt};
  const hours=[
    {kind:"swim",label:swimLabel,week:Array(7).fill(null),facilityOnly:true,validFrom:from,validTo:through,notes:[],source},
    {kind:"entry",label:entryLabel,week:Array(7).fill(null),validFrom:from,validTo:through,notes:[],source},
  ];
  const exceptions=dates.flatMap((day,i)=>{
    const slot=opening[i];
    const swim={from:day,to:day,label:swimLabel,kind:"swim",source:proof,
      intervals:slot?[{start:slot[0]*60,end:slot[1]*60-30,note:"Bassengområdet må forlates 30 min før stengetid."}]:[]};
    const gate={from:day,to:day,label:entryLabel,kind:"entry",source:proof,...(slot?{unconfirmed:true}:{intervals:[]})};
    return [swim,gate];
  });
  return {hours,exceptions,hoursSupplement:proof};
}
export function verifyGrotteArticle(html,source) {
  checkSource(source);
  const proof=reviewedArticleFingerprint(html,source.url);
  const $=load(html);
  if(proof.title!=="Åpningstider i juleferien - Grottebadet"||proof.canonical!==source.url||
      proof.digest!=="57843eb1a363c700e64162b021420697cac6c74d4ab37bac1be756e48272fe7c"||
      $('meta[property="article:published_time"]').attr("content")!=="2026-12-01T10:49:53+00:00")
    throw Error("Grottebadet holiday article changed");
  const posters=$("main article img").filter((_,e)=>$(e).attr("src")===grotteHolidayPoster.replace(".png","-240x300.png"));
  if(posters.length!==1||obscured($,posters[0])||
      !posters.attr("srcset")?.split(",").some(entry=>entry.trim()===grotteHolidayPoster+" 960w"))
    throw Error("Grottebadet original holiday poster no longer linked");
}
export async function collectGrotteHoliday(source,fetchImpl) {
  checkSource(source);
  const html=await fetchNordicSource(source.url,{fetchImpl});
  verifyGrotteArticle(html,source);
  const response=await fetchSourceResponse(grotteHolidayPoster,{signal:AbortSignal.timeout(10000),headers:{accept:"image/png"}},(u,o)=>{
    if(u.href!==grotteHolidayPoster)throw Error("Grottebadet poster redirected");
    return fetchImpl(u.href,o);
  });
  if(response.url!==grotteHolidayPoster||response.status!==200||response.headers.get("content-type")?.split(";")[0].trim()!=="image/png"){
    await response.body?.cancel();throw Error("Grottebadet original poster unavailable");
  }
  if(createHash("sha256").update(await readSourceResponse(response,"bytes")).digest("hex")!==posterDigest)
    throw Error("Grottebadet holiday poster changed; retain last-good");
  return grotteHolidayProgramme(source);
}
export const grotteHolidayPool={
  id,url:key=>key===id?grotteHolidayArticle:undefined,extraUrl:grotteHolidayPoster,through,collectTimetable:collectGrotteHoliday,
  matches(f,s){
    if(f.id!==id||s.id!==id||f.sections.length!==1||s.website!==website||s.closure||
        !matchesNordicReviewPin(f,s,pin)||s.nonPublicAccess||s.memberSwimming)return false;
    const source=s.sources.hours;
    if(!s.hours.length&&!s.exceptions.length)return source.url===website&&!source.checkedAt&&!s.sources.hoursSupplement;
    if(source.url!==grotteHolidayArticle||!source.checkedAt||!same(s.sources.hoursSupplement,{url:grotteHolidayPoster,checkedAt:source.checkedAt}))return false;
    const prior=grotteHolidayProgramme(source);
    return same(s.hours,prior.hours)&&same(s.exceptions,prior.exceptions);
  }
};
