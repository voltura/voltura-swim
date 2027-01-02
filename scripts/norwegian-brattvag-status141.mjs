import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {isNordicReviewDestination,matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const id="no-brattvag-svommehall",website="https://bra-svom.com/";
const url="https://www.haram.kommune.no/aktuelt/siste-nytt/endeleg-fyller-vi-vatn-i-bassenget-ved-brattvag-ungdomsskule.23251.aspx";
const destination=["Brattvåg svømmehall","Brattvåg Svømmeklubb","1508","Brattvåg svømmehall","Dalevegen, 6270 Brattvåg","indoor",false];
const location=[62.5953672,6.4360895];
const title="Endeleg fyller vi vatn i bassenget ved Brattvåg ungdomsskule - Haram kommune";
const heading="Endeleg fyller vi vatn i bassenget ved Brattvåg ungdomsskule";
const digest="8125237cfc358576c5edbd09a2d630a16ec779605e276483d7fdee889426c29d";
export const brattvagStatusObserved141="2027-01-02T05:19:51.988Z";
const through="2027-01-31",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const review={sectionId:id,url,website,destination,checkedAt:brattvagStatusObserved141,digest};
const proofs=["Etter ein omfattande rehabiliteringsperiode er vi endeleg i gang med å fylle vatn i bassenget i Brattvåg.","Før bassenget kan takast i bruk igjen, må vatnet varmast opp til rett temperatur, og klorverdiane må stabiliserast på riktig nivå.","Vi tar sikte på å opne for bading i andre halvdel av januar 2027.","Sist endra 11.12.2026 13.20"];
export const brattvagClosure141={from:"2027-01-02",url,ongoing:true,
  text:"Kommunens oppdatering 11. desember 2026 sier at bassenget fylles etter rehabilitering. Det må varmes opp og vannverdiene stabiliseres før bruk. Kommunen sikter mot gjenåpning i andre halvdel av januar 2027, men ingen dato er bekreftet per 2. januar. Ordinære tider fra klubben er ikke bekreftet som tilgjengelige før gjenåpning."};
const active=now=>Number.isFinite(+now)&&+now>=Date.parse(brattvagStatusObserved141)&&local.format(now)<=through;
function site(f,s){return f?.id===id&&s?.id===id&&f.sections.length===1&&f.sections[0]===s&&!f.hotel&&!f.upcoming&&
  s.website===website&&same(s.location,location)&&matchesNordicReviewPin(f,s,destination)&&!s.nonPublicAccess&&!s.memberSwimming;}
function owned(s,now){return same(s.closure,brattvagClosure141)&&s.sources.status?.url===url&&
  Date.parse(s.sources.status.checkedAt)>=Date.parse(brattvagStatusObserved141)&&Date.parse(s.sources.status.checkedAt)<=+now;}
function blank(s){return !s.closure&&!s.sources.status;}
export function applyBrattvagStatus141(market,f,s,entry,checkedAt){
  if(market!=="no"||!active(new Date(checkedAt))||!site(f,s)||!blank(s)||!same(entry?.section?.location,location)||
    !isNordicReviewDestination(market,f,s,entry,review,checkedAt))return false;
  // Do not touch ordinary hours, exceptions, notices, prices, or any
  // separately verified physical equipment; closure masks public hours.
  s.closure=structuredClone(brattvagClosure141);s.sources.status={url,checkedAt:brattvagStatusObserved141};return true;
}
export function brattvagStatusEvidence141(page,source,venue){
  if(venue!==id||source?.url!==url||!active(new Date(source.checkedAt))||page?.digest!==digest||page.title!==title||
    !same(page.headings,[heading])||proofs.some(proof=>!page.text.includes(proof)))throw Error("Brattvåg municipal renovation status changed; re-review reopening");
  return {hours:[],closure:structuredClone(brattvagClosure141)};
}
export function parseBrattvagStatus141(html,source,venue){
  return brattvagStatusEvidence141(reviewedArticleFingerprint(html,url),source,venue);
}
export function brattvagStatusRoute141(f,now){
  if(f?.id!==id||!active(now))return undefined;
  const s=f.sections[0];
  // Yield to a newly independently verified reopening/status rather than
  // overwriting it. The finite review horizon is not a reopening date.
  if(!site(f,s)||!(blank(s)||owned(s,now)))return undefined;
  return {id,url:()=>url,through,statusOnly:true,parse:parseBrattvagStatus141,matches(f,s){return site(f,s)&&(blank(s)||owned(s,now));}};
}
