import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const id="dk-nimat-spa",site="https://arthurhotels.com/hotel-kong-arthur/wellness/nimat-spa/",
  url="https://nimat.dk/en/opening-hours/",rituals="https://nimat.dk/en/the-rituals/",
  praktisk="https://nimat.dk/Praktisk-info/",reviewedAt="2026-12-31T15:31:17.544Z",
  from="2026-12-31",through="2027-01-31",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"}),
  pin=["Ni’mat Spa","Ni’mat Spa","101","Ni’mat Spa","Nørre Søgade 11, 1370 København K","indoor",true];
const pages=[
 [url,"d84a340b77441aa09842b6dfc9b15462c338cf12c166a40995e4c7d08acc91c7",[
 "Thursday 31/12-26 10:00 – 18:00 Friday 1/1-27 10:00 – 18:00","Monday – Friday 09:00 – 21:00 Saturday 10:00 – 20:00 Sunday 10:00 – 18:00"]],
 [rituals,"df76caf70b5c7b037739862ebd0a0da3338ca535e05b49586fe0dd81a4a229e8",[
 "The individual Rituals cannot be purchased separately.","You can book your treatments online via our booking system.","The Water Temple is included in 5 of our 6 packages"]],
 [praktisk,"bfc19c20d5e93dbedf41bdb34496f040eb277990a5d6cf7398973623f3319caf",[
 "Da Vandtemplet er indrettet som et roligt og afslappende område, er det forbeholdt voksne gæster.",
 "Det er muligt at tilkøbe adgang til vores Vandtempel i forbindelse med en behandling."]],
];
const note="Vandtemplet er for voksne. Adgang med en behandling eller en spa-pakke; bestil tid, ledighed er ikke bekræftet.";
const interval=(start,end)=>({start,end,restricted:true,publicBookable:true,note});
export function nimatProgramme(source){
 if(source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(reviewedAt))||local.format(new Date(source.checkedAt))>through)
  throw Error("Unreviewed Ni’mat edition");
 return {hours:[{kind:"swim",label:"Spa (Vandtemplet – booking)",facilityOnly:true,
  week:[...Array.from({length:5},()=>[interval(540,1260)]),[interval(600,1200)],[interval(600,1080)]],
  validFrom:from,validTo:through,source,notes:["De publicerede åbningstider gælder spaen, ikke en bekræftet ledig bookingtid.",note]}],
  exceptions:[{kind:"swim",from,to:"2027-01-01",intervals:[interval(600,1080)]}],
  hoursSupplement:{url:rituals,checkedAt:source.checkedAt}};
}
export function danishNimatRoute(f,now){
 if(f.id!==id||+now<Date.parse(reviewedAt)||local.format(now)>through)return;
 const matches=(f,s)=>{
  if(f.id!==id||f.sections.length!==1||f.sections[0]!==s||s.id!==id||s.website!==site||
    !matchesNordicReviewPin(f,s,pin)||s.closure||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||s.notices?.length||s.sources?.specialHours)return false;
  const old=s.sources?.hours;
  if(same(old,{url:site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
  if(old?.url!==url||!(Date.parse(old.checkedAt)>=Date.parse(reviewedAt))||Date.parse(old.checkedAt)>+now)return false;
  const p=nimatProgramme(old);
  return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
 };
 return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
  if(!matches(facility,section)||source.url!==url)throw Error("Ni’mat programme ownership changed");
  await Promise.all(pages.map(async([target,digest,proof])=>{
   const a=reviewedArticleFingerprint(await fetchNordicSource(target,{fetchImpl}),target);
   if(a.digest!==digest||proof.some(p=>!a.text.includes(p)))throw Error("Ni’mat spa evidence changed: "+target);
  }));
  return nimatProgramme(source);
 }};
}
