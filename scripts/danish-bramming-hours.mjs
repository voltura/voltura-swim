import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const id="dk-bramming-svoemmehal",url="https://svdk.dk/aabningstider-bramming/",tickets="https://svdk.dk/priser-bramming/";
const pin=["Bramming Svømmehal","Svømmestadion Danmark","561","Bramming Svømmehal","Idræts Allé 10, 6740 Bramming","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const reviewedFrom="2026-12-31",through="2027-01-31";
const swimLabel="Offentlig svømning",entryLabel="Billetsalg";
const win=(start,end)=>({start,end});
const morning=win(360,480);
const weekly=[...Array.from({length:5},(_,i)=>[morning,win(900,i%2?1260:1080)]),[win(600,900)],[win(600,900)]];
const holiday=[
  ["2026-12-24","2026-12-26",[]],
  ["2026-12-27","2026-12-27",[win(600,900)]],
  ["2026-12-28","2026-12-28",[morning,win(600,960)]],
  ["2026-12-29","2026-12-29",[morning,win(720,1140)]],
  ["2026-12-30","2026-12-30",[morning,win(600,960)]],
  ["2026-12-31","2027-01-01",[]],
];
function windows(slots,kind){
  return slots.map(({start,end})=>win(start,kind==="swim"?end-20:
    start===360&&end===480?450:end-40));
}
function programme(source) {
  const supplement={url:tickets,checkedAt:source.checkedAt};
  const notes=["Du skal op af vandet 20 minutter før hallens lukketid."];
  const hours=[
    {label:swimLabel,kind:"swim",week:weekly.map(slots=>windows(slots,"swim")),source,notes,facilityOnly:true,validFrom:"2026-12-24",validTo:through},
    {label:entryLabel,kind:"entry",week:weekly.map(slots=>windows(slots,"entry")),source:supplement,notes:["Billetsalget slutter 40 minutter før lukketid; morgensvømning kl. 07.30."],validFrom:"2026-12-24",validTo:through},
  ];
  const exceptions=holiday.flatMap(([from,to,slots])=>["swim","entry"].map(kind=>({
    from,to,kind,...(slots.length&&{label:kind==="swim"?swimLabel:entryLabel}),
    intervals:windows(slots,kind),
  })));
  return {hours,exceptions,hoursSupplement:supplement};
}
function previous(source){
  const common={validFrom:"2026-12-11",validTo:"2027-02-28",notes:[],source};
  const hours=[
    {label:swimLabel,kind:"swim",week:[...weekly.slice(0,5),null,null],...common},
    {label:"Sidste indgang ikke bekræftet",kind:"entry",week:Array(7).fill(null),...common},
  ];
  const exceptions=holiday.map(([from,to,slots])=>({from,to,kind:"swim",...(slots.length&&{label:swimLabel}),intervals:slots}));
  return {hours,exceptions};
}
const sameExceptions=(a,b)=>a.length===b.length&&a.every(x=>b.some(y=>same(x,y)))&&b.every(x=>a.some(y=>same(x,y)));

function prove(html,address,title,digest){
  const p=reviewedArticleFingerprint(html,address);
  if(p.title!==title||p.canonical!==address||p.digest!==digest)throw Error("Bramming opening hours or ticket conditions changed");
}
export function parseBrammingHours(html,source,venue,ticketHtml){
  const day=local.format(new Date(source.checkedAt));
  if(venue!==id||source.url!==url||day<reviewedFrom||day>through)throw Error("Wrong Bramming timetable edition");
  prove(html,url,"Åbningstider » Svømmestadion Danmark","1f2b34bd49bdcfcce7908b668cede49f9321c169a88119a237ef08eb83abc508");
  prove(ticketHtml,tickets,"Priser » Svømmestadion Danmark","8080633f39281a54271ffd193a902d2d6553971fae6b4c57071ab938539c1a7b");
  return programme(source);
}
export function brammingRoute(facility,now){
  if(facility.id!==id||local.format(now)<reviewedFrom||local.format(now)>through)return;
  return {id,url,extraUrl:tickets,through,parse:parseBrammingHours,
    extra:({fetchImpl})=>fetchNordicSource(tickets,{fetchImpl}),
    matches(f,s){
      if(f.sections.length!==1||s.id!==id||s.website!==tickets||!matchesNordicReviewPin(f,s,pin)||
        s.closure||s.nonPublicAccess||s.memberSwimming||s.reservationOnly||s.holidays?.length||s.notices?.length)return false;
      const source=s.sources.hours;
      if(source.url!==url||!source.checkedAt||Date.parse(source.checkedAt)>+now)return false;
      if(source.checkedAt==="2026-12-11T12:45:00.000Z"&&!s.sources.hoursSupplement){
        const p=previous(source);return same(s.hours,p.hours)&&sameExceptions(s.exceptions,p.exceptions);
      }
      const p=programme(source);
      return same(s.hours,p.hours)&&sameExceptions(s.exceptions,p.exceptions)&&same(s.sources.hoursSupplement,p.hoursSupplement);
    },
  };
}
