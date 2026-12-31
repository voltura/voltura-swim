import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
export const adlonId="ax-hotell-adlon";
export const adlonUrl="https://www.alandhotels.fi/sv/hotell-adlon/bastu-pool";
const hotelUrl="https://www.alandhotels.fi/sv/hotell-adlon";
const pin=["Hotell Adlon – bastu och pool","Ålandhotels","478","Hotell Adlon – bastu och pool","Hamngatan 11, 22100 Mariehamn","indoor",true];
const local=value=>new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Mariehamn"}).format(new Date(value));
function programme(source){
  const validFrom=local(source.checkedAt),validTo=local(Date.parse(source.checkedAt)+31*86400000);
  const scope={validFrom,validTo,source};
  const guest=()=>[
    {start:510,end:630,restricted:true,note:"Boendegäster · bastu och pool"},
    {start:840,end:960,restricted:true,note:"Boendegäster · endast pool"},
    {start:960,end:1080,restricted:true,note:"Boendegäster · bastu och pool"},
  ];
  return {hours:[
    {label:"Inomhuspool · boendegäster",kind:"swim",poolName:"Inomhuspool",week:Array.from({length:7},guest),...scope,
      notes:["Gästtider när hotellet är öppet och inte abonnerat. När hotellet är stängt eller abonnerat gäller förbokad tid i stället."]},
    {label:"Dagsgäster · förbokning",kind:"swim",facilityOnly:true,week:Array(7).fill(null),...scope,
      notes:["Dagsgäster får sin tid vid bokningen; hotellets gästtider gäller inte drop-in."]},
    {label:"Entré enligt bokning",kind:"entry",week:Array(7).fill(null),...scope,notes:[]},
  ],exceptions:["2026-12-31","2027-01-01"].flatMap(date=>["swim","entry"].map(kind=>({from:date,to:date,kind,unconfirmed:true})))};
}
export function adlonGuestRoute(f,now){
  const s=f.sections[0];
  if(f.id!==adlonId||s.id!==f.id||f.sections.length!==1||s.website!==adlonUrl||!matchesNordicReviewPin(f,s,pin)||
    !same(s.location,[60.094952,19.928206])||s.nonPublicAccess||!s.reservationOnly||f.upcoming||
    s.booking?.length!==1||s.booking[0].url!==adlonUrl||!same(s.pools.map(p=>[p.name,p.kind]),[["Inomhuspool","leisure"]])||
    now<new Date("2026-12-31T16:25:00Z"))return {filtersOnly:true};
  return {adlon:true,url:adlonUrl,supplementaryUrl:hotelUrl};
}
export function parseAdlonGuestHours(pool,hotel,source){
  if(source.url!==adlonUrl||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)<Date.parse("2026-12-31T16:25:00Z"))throw Error("Wrong Adlon source");
  const a=reviewedArticleFingerprint(pool,adlonUrl),b=reviewedArticleFingerprint(hotel,hotelUrl);
  if(a.digest!=="20335e9985a33e3eec8f59ecaee2e52f8405a9f1794cfc78fa691ddb998fc0c3"||
    !a.text.includes("Bastu och pool för hotellgäster: Dagligen kl 8:30-10:30 och kl 16:00-18:00 Endast pool kl 14:00-16:00 När hotellet är stängt eller abonnerat är bastu och pool öppet enligt bokning.")||
    b.digest!=="881e919df274b9ad5f0f69f4dc7688d9b21a7b54b7c3e5bc08455934bfc363e7"||
    !b.text.includes("Receptionen är bemannad dygnet runt, med reservation för eventuellt begränsad bemanning nattetid under vår och höst."))throw Error("Changed Adlon guest schedule or hotel conditions");
  return programme(source);
}
export function ownsAdlonGuestHours(s,source){
  const old=s.sources?.hours;
  if(s.closure||s.memberSwimming||!s.reservationOnly||s.nonPublicAccess||s.holidays?.length||s.notices?.length||s.sources?.hoursSupplement||s.sources?.specialHours||old?.url!==adlonUrl)return false;
  if(old.checkedAt==="")return !s.hours.length&&!s.exceptions.length;
  if(!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(source.checkedAt))return false;
  const p=programme(old);return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
}
export const adlonTicket={
  sectionId:adlonId,destination:pin,url:adlonUrl,checkedAt:"2026-12-31T16:25:00.000Z",
  digest:"20335e9985a33e3eec8f59ecaee2e52f8405a9f1794cfc78fa691ddb998fc0c3",
  proofs:["Pris: 10 €/person/timme. Öppningsavgift 20 €, i avgiften ingår en timmes bastutid för 1-2 personer.","Pris för grupper med 10 personer eller fler: 100 € / grupp och i avgiften ingår 1,5 timmes bastutid."],
  previous:{url:adlonUrl,checkedAt:"2026-12-07T14:42:13.411Z",title:"Bokad bastu och pool",scope:"Förbokning",prices:["10 € per person och timme","Öppningsavgift 20 € för en timme för 1–2 personer"],terms:["Kontakta hotellet för aktuell tillgänglighet."]},
  offer:{title:"Bokad bastu och pool",scope:"Förbokning",prices:["10 € per person och timme","Öppningsavgift 20 € för en timme för 1–2 personer","Grupper från 10 personer: 100 € per grupp, 1,5 timmes bastutid"],terms:["Kontakta hotellet för aktuell tillgänglighet. Bekräfta poolens tillgång för gruppbokning."]},
};
