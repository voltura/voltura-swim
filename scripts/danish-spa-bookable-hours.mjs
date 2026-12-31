import {comwellSpaPackagesRoute} from "./danish-comwell-day-packages.mjs";
import {isDeepStrictEqual as same} from "node:util";
import {reviewedArticleFingerprint} from "./nordic-review-article-source.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const through="2027-01-31";
const venues=[
  {
    id:"dk-sofiebadet",name:"Sofiebadet",operator:"Sofiebadet",code:"101",
    website:"https://www.sofiebadet.dk/spaoplevelser/kurbad",
    address:"Sofiegade 15B, 1418 København K",environment:"indoor",
    url:"https://www.sofiebadet.dk/praktisk",
    digest:"eaad69dbaddadd3b2b1b1de0fb1568e45940df4c11fdebece9fb19766f3b105b",
    reviewedAt:"2026-12-31T10:54:54.275Z",
    proof:[
      "Mandag kl 16:00 - 20:00 Tirsdag kl 11:00 - 21:00 Onsdag kl 11:00 - 20:00 Torsdag kl 11:00 - 20:00 (16:00 - 20:00 kun kvinder) Fredag kl 11:00 - 20:00 Lørdag kl 10:00 - 17:30 Søndag kl 10:00 - 16:30",
      "Badetøj er obligatorisk i Sofiebadet.",
      "Børn fra 12 år er velkomne sammen med forældre",
      "Bookinger forudbetales og det indbetalte beløb refunderes ikke.",
    ]
  },
  {
    id:"dk-vejlefjord",name:"Hotel Vejlefjord Spa",operator:"Hotel Vejlefjord",code:"766",
    website:"https://www.hotelvejlefjord.dk/en/spa-and-treatments/spa-entrance",
    address:"Sanatorievej 26, 7140 Stouby",url:"https://www.hotelvejlefjord.dk/info/aabningstider",
    digest:"a803bb1a1f9b509e85782366be1b4585ddcb0c065a56d4c1bbb65b7f7b8c9324",
    reviewedAt:"2026-12-31T10:30:58.999Z",
    proof:[
      "13. december 2026: Hotellet holder lukket frem til den 2. januar 2027.",
      "30. december - 1. januar: Vi holder helt lukket. 2. januar 2027: Hotellet åbner igen for gæster.",
      "I receptionens åbningstid er du velkommen til at ringe, skrive eller kigge forbi, hvis du ønsker at købe gavekort, booke ophold eller har øvrige spørgsmål.",
      "Ved booking af en almindelig Spaentré vælger man imellem 3 forskellige tidsintervaller: 09.00 - 13.00 13.00 - 17.00 17.00 - 21.00",
    ],
  },
  {
    id:"dk-himmerland",name:"HimmerLand Spa & Wellness",operator:"HimmerLand",code:"820",
    website:"https://himmerlandresort.dk/aktiviteter/spa/",
    address:"Lars Larsens Vej 1, 9640 Farsø",url:"https://himmerlandresort.dk/kontaktinfo/",
    digest:"0a1250d26dc36da51d7a3f9a148f4938f30a403968597bfcaca978057aa04b1f",
    reviewedAt:"2026-12-31T10:30:58.937Z",
    proof:[
      "Spaentré: Søndag-torsdag: kl. 09.00 – 19.00 Fredag-lørdag: kl. 09.00 – 21.00 Entré til Spa & wellness er gældende i 3 timer.",
      "Café: Søndag-torsdag: kl. 09.00-19.00 Fredag-lørdag: kl. 09.00 – 21.00 Jul og nytår: 24. december: kl. 09.00 -16.00 31. december: kl. 09.00 – 16.00",
    ],
  },
];
const limit=(start,end,note)=>({start,end,restricted:true,note});
export function spaBookableProgramme(id,source){
  if(id==="dk-sofiebadet"){
    const note="Forudbetalt booking; se ledige tider. Badetøj obligatorisk; børn fra 12 år med forældre.";
    const slot=(start,end)=>limit(start,end,note);
    return {hours:[{kind:"swim",label:"Kurbadets åbningstid (booking)",facilityOnly:true,
      week:[[slot(960,1200)],[slot(660,1260)],[slot(660,1200)],[slot(660,960),limit(960,1200,"Kun kvinder; "+note)],
        [slot(660,1200)],[slot(600,1050)],[slot(600,990)]],
      validFrom:"2026-12-31",validTo:through,source,notes:[note,"Afbud senest 48 timer før ankomst kan flyttes."]}],
      // No date-specific year-end booking calendar is published here.
      exceptions:[{kind:"swim",from:"2026-12-31",to:"2027-01-01",unconfirmed:true}]};
  }
  if(id==="dk-vejlefjord"){
    const note="Book et ledigt 4-timers tidsrum; spaens åbningstid er ikke en bekræftelse af ledige billetter.";
    const slots=[limit(540,780,note),limit(780,1020,note),limit(1020,1260,note)];
    return {hours:[{kind:"swim",label:"Almindelig spaentré (booking)",facilityOnly:true,week:Array.from({length:7},()=>structuredClone(slots)),
      validFrom:"2026-12-13",validTo:through,source,notes:[note]}],
      // Hotel closed for guests, with spa reception open solely for
      // inquiries, gift cards and bookings. Reopens January 2.
      exceptions:[{from:"2026-12-13",to:"2027-01-01",kind:"swim",intervals:[]}]};
  }
  if(id!=="dk-himmerland")throw Error("Unknown spa programme");
  const note="Spaentré gælder i 3 timer. Tjek ledige tider; operatøren anbefaler forudbestilling.";
  return {hours:[{kind:"swim",label:"Spa og wellness (booking)",facilityOnly:true,
    week:[...Array.from({length:4},()=>[limit(540,1140,note)]),[limit(540,1260,note)],[limit(540,1260,note)],[limit(540,1140,note)]],
    validFrom:"2026-12-31",validTo:through,source,notes:[note]}],
    // Holiday times appear after café hours in the shared spa block.
    // Don't imply the announced café closing time applies to spa tickets.
    exceptions:[{from:"2026-12-31",to:"2026-12-31",kind:"swim",unconfirmed:true}]};
}
function matches(venue,f,s,now){
  if(f.id!==venue.id||f.name!==venue.name||f.operator!==venue.operator||f.municipalityCode!==venue.code||
      f.sections.length!==1||f.sections[0]!==s||s.id!==venue.id||s.name!==venue.name||
      s.website!==venue.website||s.address!==venue.address||s.environment!==(venue.environment??"mixed")||
      s.reservationOnly||s.memberSwimming||s.closure)return false;
  if(venue.id==="dk-sofiebadet"&&(s.nonPublicAccess||s.holidays?.length||s.notices?.length||
      s.sources?.hoursSupplement||s.sources?.specialHours))return false;
  const source=s.sources?.hours;
  if(!source)return false;
  if(source.url===venue.website&&source.checkedAt===""&&!s.hours.length&&!s.exceptions.length)return true;
  if(source.url!==venue.url||!Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>now.getTime())return false;
  const previous=spaBookableProgramme(venue.id,source);
  return same(s.hours,previous.hours)&&same(s.exceptions,previous.exceptions);
}
export function danishSpaBookableHoursRoute(facility,now){
  const comwell=comwellSpaPackagesRoute(facility,now);
  if(comwell)return comwell;
  const venue=venues.find(v=>v.id===facility.id);
  if(!venue||now<new Date(venue.reviewedAt))return;
  const {id,url,digest,proof}=venue;
  return {id,url,through,matches:(f,s)=>local.format(now)<=through&&matches(venue,f,s,now),
    async collect({fetchImpl,source,facility:f,section:s}){
      if(!matches(venue,f,s,now)||source.url!==url||Date.parse(source.checkedAt)<Date.parse(venue.reviewedAt)||local.format(now)>through)
        throw Error("Spa programme identity, date or previous proof changed");
      const article=reviewedArticleFingerprint(await fetchNordicSource(url,{fetchImpl}),url);
      if(article.digest!==digest||proof.some(text=>!article.text.includes(text)))throw Error("Spa operator's timetable or entry wording changed");
      return spaBookableProgramme(venue.id,source);
    }};
}
