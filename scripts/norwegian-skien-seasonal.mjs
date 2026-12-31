import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { winterDocument } from "./nordic-winter-document.mjs";
import { norwegianScheduleDocument } from "./norwegian-winter-hours.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";

const id="no-skien-fritidspark",site="https://skienfritidspark.no/";
const bad=site+"aktiviteter/bad",url=site+"om-oss/apningstider-ferie",faq=site+"faq";
const pin=["Skien fritidspark","Skien fritidspark","4003","Skien fritidspark","Moflatvegen 38, 3733 Skien","indoor",false];
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const from="2026-12-30",reviewedFrom="2026-12-31",weekEnd="2027-01-03",through="2027-03-29";
const label="Badeland",entryLabel="Siste innslipp ikke opplyst";
const winter="Badeland – vinterferien 2027",easter="Badeland – påskeferien 2027";
const winterGate="Siste innslipp – vinterferien",easterGate="Siste innslipp – påskeferien";
const regularStart="2027-01-04",regularEnd="2027-01-31",regularReviewed=Date.parse("2026-12-31T14:31:17.080Z");
const regularLabel="Badeland – ordinære tider januar",morningLabel="Morgensvømming – januar",regularGate="Siste innslipp – januar";
const unknown=()=>Array(7).fill(null),win=(start,end)=>({start,end});
const weekNotes=["Uke 53. Alle må opp av vannet 30 minutter før stengetid. Ingen morgensvømming i skoleferien."];
const dates=[
  [from,from,[win(600,1230)]],["2026-12-31","2026-12-31",[]],
  ["2027-01-01","2027-01-01",[win(720,1050)]],["2027-01-02",weekEnd,[win(600,1110)]],
];
function legacy(source){
  return {hours:[{source,validFrom:from,validTo:weekEnd,kind:"swim",label,week:unknown(),facilityOnly:true,notes:weekNotes}],
    exceptions:dates.map(([from,to,intervals])=>({from,to,intervals,kind:"swim"}))};
}
function current(source){
  const legacyEdition=legacy(source);
  const hours=[...legacyEdition.hours,{source,validFrom:from,validTo:weekEnd,kind:"entry",label:entryLabel,week:unknown(),notes:[]}];
  const exceptions=dates.flatMap(([from,to,intervals])=>[
    {from,to,intervals,kind:"swim",label,source},
    {from,to,kind:"entry",label:entryLabel,source,...(intervals.length?{unconfirmed:true}:{intervals:[]})},
  ]);
  return {hours,exceptions};
}
function future(source){
  const winterRange={validFrom:"2027-02-22",validTo:"2027-02-28"};
  const easterRange={validFrom:"2027-03-22",validTo:"2027-03-29"};
  const notes=["Alle må opp av vannet 30 minutter før stengetid. Ingen morgensvømming i skoleferien."];
  const hours=[
    {...winterRange,label:winter,kind:"swim",facilityOnly:true,week:[...Array.from({length:5},()=>[win(600,1230)]),[win(600,1110)],[win(600,1110)]],source,notes},
    {...winterRange,label:winterGate,kind:"entry",week:unknown(),source,notes:[]},
    {...easterRange,label:easter,kind:"swim",facilityOnly:true,week:unknown(),source,notes},
    {...easterRange,label:easterGate,kind:"entry",week:unknown(),source,notes:[]},
  ];
  const exceptions=[
    {from:"2027-03-22",to:"2027-03-24",label:easter,kind:"swim",source,intervals:[win(600,1230)]},
    {from:"2027-03-25",to:"2027-03-29",label:easter,kind:"swim",source,intervals:[win(660,1050)]},
  ];
  return {hours,exceptions};
}
function regular(source){
  const range={validFrom:regularStart,validTo:regularEnd,source};
  // Thursday's normal daytime line is missing from this edition. The four
  // separately stated morning sessions do not settle Thursday afternoon.
  return [
    {...range,kind:"swim",label:regularLabel,facilityOnly:true,
      week:[[win(780,1230)],[win(600,1230)],[win(600,1230)],null,[win(720,1050)],[win(600,1110)],[win(600,1110)]],
      notes:["Ordinære publikumstider. Alle må opp av vannet 30 minutter før publisert stengetid. Torsdagens ordinære dagtid er ikke oppgitt. Siste innslipp er ikke opplyst."]},
    {...range,kind:"swim",label:morningLabel,facilityOnly:true,
      week:[[],...Array.from({length:4},()=>[win(405,540)]),[],[]],
      notes:["Morgensvømming tirsdag–fredag kl. 06.45–09.00, unntatt røde dager og skoleferier. Separat opp-av-vatnet-tid og siste innslipp er ikke oppgitt."]},
    {...range,kind:"entry",label:regularGate,week:unknown(),notes:[]},
  ];
}
function programme(source,weekSource,regularSource){
  const history=weekSource?current(weekSource):{hours:[],exceptions:[]};
  const seasonal=future(source);
  return {hours:[...history.hours,...(regularSource?regular(regularSource):[]),...seasonal.hours],exceptions:[...history.exceptions,...seasonal.exceptions],
    hoursSupplement:{url:faq,checkedAt:source.checkedAt}};
}
const stampOK=(proof,address,now)=>proof?.url===address&&Number.isFinite(Date.parse(proof.checkedAt))&&Date.parse(proof.checkedAt)<=+now;
function owned(section,now){
  const source=section.sources.hours;
  if(section.closure||section.nonPublicAccess||section.memberSwimming||section.reservationOnly||section.holidays?.length||section.notices?.length||section.sources.specialHours)return false;
  if(source.url===site&&source.checkedAt===""&&!section.sources.hoursSupplement)
    return !section.hours.length&&!section.exceptions.length;
  if(stampOK(source,bad,now)){
    const old=legacy(source);
    return same(section.hours,old.hours)&&same(section.exceptions,old.exceptions)&&
      same(section.sources.hoursSupplement,{url,checkedAt:source.checkedAt});
  }
  if(!stampOK(source,url,now)||!same(section.sources.hoursSupplement,{url:faq,checkedAt:source.checkedAt}))return false;
  const old=section.hours.find(h=>h.label===label&&h.kind==="swim")?.source;
  if(old&&!stampOK(old,bad,now))return false;
  const regularSource=section.hours.find(h=>h.label===regularLabel&&h.kind==="swim")?.source;
  if(regularSource&&!stampOK(regularSource,bad,now))return false;
  const p=programme(source,old,regularSource);
  return same(section.hours,p.hours)&&same(section.exceptions,p.exceptions);
}
function historicSource(section,now){
  const source=section.sources.hours;
  if(stampOK(source,bad,now))return source;
  const group=section.hours.find(h=>h.label===label&&h.kind==="swim");
  return stampOK(group?.source,bad,now)?group.source:undefined;
}
// A rolling header is today's status, not proof for a future season.
// Only strip its three consistent public 'Bad' date indicators, never
// arbitrary content, and keep the full reviewed holiday/FAQ article.
function seasonalDocument(html,title,digest,ordinaryDay){
  const $=load(html??"");
  const widgets=$(".openingHoursWidget"),dates=new Set(),times=new Set();
  for(const node of widgets){
    const w=$(node),date=w.find(".openingHoursWidget__day"),activity=w.find(".openingHoursWidget__activity"),time=w.find(".openingHoursWidget__activityTime");
    const day=date.attr("data-date"),value=time.text().trim();
    if(date.length!==1||activity.length!==1||time.length!==1||!/^\d{4}-\d{2}-\d{2}$/u.test(day??"")||
      activity.text().trim()!=="Bad"||! /^(?:Stengt|(?:[01]\d|2[0-3]):[0-5]\d-(?:[01]\d|2[0-4]):[0-5]\d)$/u.test(value)||w.find("[role=alert]").length)
      throw Error("Skien rolling status changed");
    dates.add(day);times.add(value);
  }
  if(widgets.length!==3||dates.size!==1||times.size!==1)throw Error("Skien rolling widgets disagree");
  if(ordinaryDay){
    const reported=[...dates][0],value=[...times][0];
    const expected=["10:00-19:00","13:00-21:00","10:00-21:00","10:00-21:00",null,"12:00-18:00","10:00-19:00"][new Date(ordinaryDay+"T12:00:00Z").getUTCDay()];
    if(reported!==ordinaryDay||(expected!==null&&value!==expected)||value==="Stengt")throw Error("Skien ordinary daily status changed");
  }
  widgets.remove();
  const proof=winterDocument($.html());
  if(proof.title!==title||proof.canonical!==undefined||proof.digest!==digest)throw Error("Skien future holiday or cutoff edition changed");
}
export function parseSkienSeasonal(holidayHtml,faqHtml,ordinaryHtml,source,priorWeek,priorRegular){
  const day=local.format(new Date(source.checkedAt));
  if(source.url!==url||day<reviewedFrom||day>through)throw Error("Skien outside seasonal edition");
  seasonalDocument(holidayHtml,"Åpningstider i ferier | Skien Fritidspark","af983af34e97067716a3997dc628d1361744c541deb43b2fc5ed98878489bab6");
  seasonalDocument(faqHtml,"FAQ | Skien Fritidspark","b6ae6e184186ea8b0f55df5f24c07fbac6a69c0d8556ba88bb49dee5a14328b9");
  let weekSource=priorWeek;
  if(day<=weekEnd){
    const proof=norwegianScheduleDocument(ordinaryHtml,{skien:true});
    if(proof.title!=="Bad | Skien Fritidspark"||proof.digest!=="9c56b821c7c84818804df354e7e8c103281ec11ea7b82b95ab7c7c634aa2c30c")
      throw Error("Skien week 53 changed");
    weekSource={url:bad,checkedAt:source.checkedAt};
  }
  let regularSource=priorRegular;
  if(Date.parse(source.checkedAt)>=regularReviewed&&day<=regularEnd){
    seasonalDocument(ordinaryHtml,"Bad | Skien Fritidspark","9c56b821c7c84818804df354e7e8c103281ec11ea7b82b95ab7c7c634aa2c30c",day>=regularStart?day:undefined);
    regularSource={url:bad,checkedAt:source.checkedAt};
  }
  return programme(source,weekSource,regularSource);
}
export function skienSeasonalRoute(facility,section,now){
  if(facility.id!==id||local.format(now)<reviewedFrom)return;
  return {id,through,url:key=>key===id?url:undefined,extraUrl:faq,
    matches(f,s){return f.sections.length===1&&s.id===id&&s.website===site&&matchesNordicReviewPin(f,s,pin)&&owned(s,now);},
    async collectTimetable(source,fetchImpl){
      const inWeek=local.format(now)<=weekEnd;
      const checkRegular=+now>=regularReviewed&&local.format(now)<=regularEnd;
      const [h,cutoff,ordinary]=await Promise.all([
        fetchNordicSource(url,{fetchImpl}),fetchNordicSource(faq,{fetchImpl}),
        inWeek||checkRegular?fetchNordicSource(bad,{fetchImpl}):undefined,
      ]);
      return parseSkienSeasonal(h,cutoff,ordinary,source,historicSource(section,now),section.hours.find(h=>h.label===regularLabel&&h.kind==="swim")?.source);
    },
  };
}
