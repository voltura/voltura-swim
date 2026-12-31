import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
const id="dk-amazing-space-angleterre",site="https://amazing-space.dk/hotel-dangleterre/",
  url="https://www.dangleterre.com/da/wellness",contact="https://amazing-space.dk/contact/",
  reviewedAt="2026-12-31T15:36:32.602Z",from="2026-12-31",through="2027-01-31",
  local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"}),
  pin=["Amazing Space Hotel d’Angleterre","Amazing Space","101","Amazing Space Hotel d’Angleterre","Hovedvagtsgade 3, 1103 København K","indoor",true];
const pages=[
 [url,"6942338a897c3a135940a201403f052a1dcaab94d670990e4eea89dcbeb3c301",[
   "Poolen er åben mandag–fredag kl. 07.00–21.00 og lørdag–søndag kl. 08.00–19.00.",
   "Børn er velkomne i poolen på alle tidspunkter. Af hensyn til deres egen sikkerhed skal børn under 16 år være ledsaget af en voksen."]],
 [site,"403510bb88c67a6973e6a972b446fa1aa20e16b3456b907988bbc5a8f7a3c903",[
   "Adgang til spaområdet er inkluderet i alle krops- og massagebehandlinger.",
   "Vi anbefaler derfor altid vores gæster at ankomme ca. 1 time forud for selve behandlingen"]],
 [contact,"23d6740f33fce7351a9cd57cdfe716279ff00d74bb6a375206a459c63cbd061a",[
   "Mandag – Fredag 07:00 – 21:00 Lørdag – Søndag 08:00 – 19:00 Helligdage – Jul og Nytår 09:00 – 19:00"]],
];
const note="Pooladgang med booket behandling. Kropsbehandling og massage inkluderer spa; ved hånd-, fod- og ansigtsbehandling tilkøbes adgang. Ledige tider bekræftes ved booking.";
const interval=(start,end)=>({start,end,restricted:true,publicBookable:true,note});
export function amazingSpaceProgramme(source){
 if(source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(reviewedAt))||local.format(new Date(source.checkedAt))>through)
  throw Error("Unreviewed Amazing Space edition");
 return {hours:[{kind:"swim",label:"Pool ved Amazing Space (booking)",facilityOnly:true,
  week:[...Array.from({length:5},()=>[interval(420,1260)]),[interval(480,1140)],[interval(480,1140)]],
  validFrom:from,validTo:through,source,notes:[
    "Annonceret poolåbning; ikke en bekræftelse på bookbar behandling. Børn under 16 år skal ledsages af en voksen. Poolen er ubemandet.",note]}],
  // Spa reception names holiday hours without actual dates; avoid treating
  // those as confirmed pool access for treatment guests over New Year.
  exceptions:[{kind:"swim",from,to:"2027-01-01",unconfirmed:true}],
  hoursSupplement:{url:site,checkedAt:source.checkedAt}};
}
export function danishAmazingSpaceRoute(f,now){
 if(f.id!==id||+now<Date.parse(reviewedAt)||local.format(now)>through)return;
 const matches=(f,s)=>{
  if(f.id!==id||f.sections.length!==1||f.sections[0]!==s||s.id!==id||s.website!==site||
    !matchesNordicReviewPin(f,s,pin)||s.closure||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||s.notices?.length||s.sources?.specialHours)return false;
  const old=s.sources?.hours;
  if(same(old,{url:site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
  if(old?.url!==url||!(Date.parse(old.checkedAt)>=Date.parse(reviewedAt))||Date.parse(old.checkedAt)>+now)return false;
  const p=amazingSpaceProgramme(old);
  return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
 };
 return {id,url,through,matches,async collect({facility,section,source,fetchImpl}){
  if(!matches(facility,section)||source.url!==url)throw Error("Amazing Space programme ownership changed");
  await Promise.all(pages.map(async([target,digest,proof])=>{
   const a=reviewedArticleFingerprint(await fetchNordicSource(target,{fetchImpl}),target);
   if(a.digest!==digest||proof.some(p=>!a.text.includes(p)))throw Error("Amazing Space evidence changed: "+target);
  }));
  return amazingSpaceProgramme(source);
 }};
}
