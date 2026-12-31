import {isDeepStrictEqual as same} from "node:util";
import {load} from "cheerio";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";

const id="dk-hvidovre-friluftsbad",site="https://friluftsbadet.hvidovre.dk/",url=site+"aabningstider/";
const reviewedAt="2026-12-31T11:59:53.807Z",through="2027-05-31",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const destination=["Hvidovre Friluftsbad","Hvidovre Kommune","167","Hvidovre Friluftsbad","Præstemosen 209B, 2650 Hvidovre","outdoor",false];
export const hvidovreSeasonClosure={from:"2026-12-31",to:through,url,text:"Lukket for sæsonen. Friluftsbadet oplyser, at det åbner igen 1. juni 2027."};
export function danishHvidovreSeasonRoute(f,now){
 if(f.id!==id||+now<Date.parse(reviewedAt)||local.format(now)>through)return;
 const matches=(facility,s)=>{
   if(facility.id!==id||facility.sections?.length!==1||facility.sections[0]!==s||s.id!==id||s.website!==site||
     !matchesNordicReviewPin(facility,s,destination)||s.outdoorStatusRequired!==true||s.memberSwimming||
     s.hours.length||s.exceptions.length||s.holidays.length||s.notices?.length||s.sources?.hoursSupplement||
     !same(s.sources?.hours,{url:site,checkedAt:""}))return false;
   return !s.closure&&!s.sources.status||same(s.closure,hvidovreSeasonClosure)&&s.sources.status?.url===url&&
      Number.isFinite(Date.parse(s.sources.status.checkedAt))&&Date.parse(s.sources.status.checkedAt)<=+now;
 };
 return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(reviewedAt)))
     throw Error("Hvidovre seasonal closure ownership changed");
   const h=await fetchNordicSource(url,{fetchImpl}),$=load(h),p=reviewedArticleFingerprint(h,url);
   if($("link[rel=canonical]").length!==1||$("link[rel=canonical]").attr("href")!==site+"aabningstider"||
     p.digest!=="2244f941f930061a74d5a4528a7a2218e80cd61c669fbc2f4f2573123130f553"||
     !p.text.includes("Hvidovre Friluftsbad er lukket for i år, men vi åbner igen 1. juni 2027."))
      throw Error("Hvidovre published reopening date or programme changed");
   // The same source still has labelled 2026 reservations; this is a
   // dated closure observation, NOT a verified 2027 swimming timetable.
   return {hours:[],closure:structuredClone(hvidovreSeasonClosure),
     identity:{name:"Hvidovre Friluftsbad",address:"Præstemosen 209B, 2650 Hvidovre"}};
 }};
}
