import {isDeepStrictEqual as same} from "node:util";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {matchesNordicReviewPin} from "./nordic-review-destination.mjs";
import {kastrupHarbourSaunaUrl} from "./kastrup-harbour-sauna-source.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const venues=[
 {id:"dk-kastrup-lystbadehavns-sauna",site:kastrupHarbourSaunaUrl,through:"2027-04-30",
   pin:["Kastrup Lystbådehavns Sauna","Tårnby Kommune","185","Kastrup Lystbådehavns Sauna","Kastrup Lystbådehavn, 2770 Kastrup","mixed",true],
   checkedAt:"2026-12-31T11:30:18.944Z",pages:[[kastrupHarbourSaunaUrl,"96ebc6cf147e266ea4dfae1f7faaba7738654d07455b345b895e2347c9ab452f"]]},
 {id:"dk-la-banchina",site:"https://www.labanchina.dk/sauna",through:"2027-01-31",
   pin:["La Banchina Sauna","La Banchina","101","La Banchina Sauna","Refshalevej 141, 1432 København K","mixed",false],
   checkedAt:"2026-12-31T11:27:06.586Z",pages:[
     ["https://www.labanchina.dk/visit/","6354a7790bd8a5e45ef8b122332f9879189d3314451d891c18d2bb342a4b9b9d"],
     ["https://www.labanchina.dk/sauna","945ea58d7f204d24593f9381dd601635b4582c0dbb791f4c89f4e5f7771bcf29"],
     ["https://www.labanchina.dk/drop-in-sauna-copenhagen","303caa6636b9c4fa45a1db34904558aa5fe22242fbd4204eca71eb7f3367e8c6"]]},
 {id:"dk-laeso",site:"https://saltkur.dk/booking/",through:"2027-03-17",
   pin:["Læsø Kur","Læsø Kur","825","Læsø Kur","Vesterø Havnegade 28, 9940 Læsø","mixed",false],
   checkedAt:"2026-12-31T11:27:07.457Z",pages:[["https://saltkur.dk/","62e3afd026ca0ec3fed6f87e3e28c7e01603463e2429d19da1b9a8e07723b5a4"]]},
];
const kasWeek=()=>Array.from({length:7},()=>[{start:390,end:660},{start:840,end:1140}]);
function kasHours(source,legacy=false){
 return [{kind:"entry",label:"Sauna",week:kasWeek(),notes:legacy?[]:[
   "Køb dagsbillet eller sæsonkort; adgangskoden sendes til din mail. Der er plads til 20 personer ad gangen. Saunaen har en badebro i nærheden, men åbningstiderne siger ikke noget om badevandets kvalitet."],
   source,validFrom:"2026-11-03",validTo:"2027-04-30"}];
}
const reserve=(start,end,note)=>({start,end,restricted:true,note});
export const laBanchinaVisitOld="Bestil privat sauna i 1 time og 45 minutter. På søndage fra 18. oktober til udgangen af marts sælger baren også pladser til en times fællessauna under Soup & Sauna.";
export const laBanchinaVisitNew="Privat sauna mandag–lørdag i 1 time og 45 minutter, 800 kr. mandag–torsdag og 950 kr. fredag–lørdag for hele saunaen (højst 8 personer). Søndag i vintersæsonen er der fællessauna til 125 kr. pr. person for en time, uden forhåndsbooking. Mad og drikke er ikke inkluderet.";
export function danishWinterSaunaProgramme(id,source){
 const v=venues.find(x=>x.id===id);
 if(!v)throw Error("Unknown winter sauna venue");
 if(id==="dk-kastrup-lystbadehavns-sauna")return {hours:kasHours(source),exceptions:[]};
 if(id==="dk-laeso")return {hours:[],exceptions:[],closure:{
   from:"2026-10-18",to:"2027-03-17",url:source.url,text:"Vinterlukket 18. oktober 2026 til 17. marts 2027. Operatøren oplyser sæsonstart 18. marts; de næste åbningstider er ikke bekræftet."
 }};
 const base={kind:"entry",source,validFrom:"2026-12-31",validTo:v.through},note="Privat sauna i 1 time og 45 minutter; book et ledigt tidsrum.";
 const slot=(a,b)=>reserve(a,b,note);
 return {hours:[
   {...base,label:"Privat sauna – booking (mandag–lørdag)",week:[[slot(480,960)],[slot(480,960)],...[0,1,2,3].map(()=>[slot(480,1260)]),[]],
     notes:["Saunaens åbning følger restauranten. Privat booking koster 800 kr. mandag–torsdag og 950 kr. fredag–lørdag for hele saunaen, maks. 8 personer. Tidsrummet garanterer ikke en ledig booking."]},
   {...base,label:"Fællessauna – søndag (drop-in)",source:{url:v.pages[2][0],checkedAt:source.checkedAt},week:[[],[],[],[],[],[],[{start:480,end:960}]],
     notes:["125 kr. pr. person for en time; maks. 8 personer. Pladser sælges i baren efter først til mølle, ingen garanti for ledighed. Sidste hold starter kl. 15 eller 16 afhængigt af dagen. Ingen privat søndagsbooking i vintersæsonen."]}],
   exceptions:[{from:"2026-12-31",to:"2027-01-02",kind:"entry",intervals:[]}],
   hoursSupplement:{url:v.pages[1][0],checkedAt:source.checkedAt}};
}
export function danishWinterSaunaRoute(f,now){
 const v=venues.find(x=>x.id===f.id);
 if(!v||+now<Date.parse(v.checkedAt)||local.format(now)>v.through)return;
 const url=v.pages[0][0],matches=(f,s)=>{
   const old=s.sources?.hours;
   if(f.id!==v.id||f.sections.length!==1||f.sections[0]!==s||s.id!==v.id||s.website!==v.site||
     !matchesNordicReviewPin(f,s,v.pin)||s.memberSwimming||s.nonPublicAccess||s.holidays?.length||
     s.notices?.length||s.sources?.specialHours)return false;
   if(v.id==="dk-laeso"){
     if(same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement&&!s.closure&&!s.sources.status)return true;
     const status=s.sources.status;
     return same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement&&status?.url===url&&
       Number.isFinite(Date.parse(status.checkedAt))&&Date.parse(status.checkedAt)<=+now&&same(s.closure,danishWinterSaunaProgramme(v.id,status).closure);
   }
   if(s.closure)return false;
   if(v.id==="dk-la-banchina"&&same(old,{url:v.site,checkedAt:""})&&!s.hours.length&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
   if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now)return false;
   if(v.id==="dk-kastrup-lystbadehavns-sauna")return !s.exceptions.length&&!s.sources.hoursSupplement&&
      [false,true].some(legacy=>same(s.hours,kasHours(old,legacy)));
   const p=danishWinterSaunaProgramme(v.id,old);
   return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
 };
 return {id:v.id,url,through:v.through,matches,async collect({facility,section,source,fetchImpl}){
   if(!matches(facility,section)||source.url!==url||Date.parse(source.checkedAt)<Date.parse(v.checkedAt))
      throw Error("Danish winter sauna programme ownership changed");
   for(const [page,digest] of v.pages){
     const h=await fetchNordicSource(page,{fetchImpl});
     if(reviewedArticleFingerprint(h,page).digest!==digest)throw Error("Danish winter sauna source changed");
   }
   return danishWinterSaunaProgramme(v.id,source);
 },applyDetails(_f,s){
   if(v.id==="dk-la-banchina"&&s.visit?.notes)s.visit.notes=[...new Set(s.visit.notes.map(n=>n===laBanchinaVisitOld?laBanchinaVisitNew:n))];
 }};
}
