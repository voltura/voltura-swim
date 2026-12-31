import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { matchesNordicReviewPin } from "./nordic-review-destination.mjs";
import { previousOdsherredHours } from "./odsherred-pool-hours.mjs";

const oldBase="https://www.odsherred.dk/da/kultur-og-fritid/fritid/svoemmehaller/";
const base="https://www.odsherred.dk/da/kultur-fritid-og-foreninger/fritid/svoemmehaller/";
const from="2026-12-21",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const plain=value=>value.replace(/\s+/gu," ").trim();
const days=["Mandag","Tirsdag","Onsdag","Torsdag","Fredag","Lørdag","Søndag"];
const dates=Array.from({length:14},(_,i)=>new Date(Date.UTC(2026,11,21+i)).toISOString().slice(0,10));
const closed="Lukket";
const standard=["06:00 - 08:00","06:00 - 08:00","06:00 - 08:00","06:00 - 08:00","06:00 - 08:00","08:00 - 10:00","08:00 - 10:00"];
const asnaes={
  id:"dk-asnaes-svoemmehal",path:"asnaes/",title:"Asnæs Svømmehal - Odsherred Kommune",heading:"Asnæs Svømmehal",
  pin:["Asnæs Svømmehal","Odsherred Kommune","306","Asnæs Svømmehal","Teglværkskrogen 4, 4550 Asnæs","indoor",false],
  digest:"a5a0ce5b44c8c2bac523942492c1a0e2f90a615bf627137ef63379a571157e17",
  morning:standard,public:[closed,"15:00 - 19:00",closed,"15:00 - 20:00",closed,"10:00 - 16:00","10:00 - 16:00"],
  dateHeader:"Ugedag",dayLabels:["21-12-2026","22-12-2026","23-12-2026","Juleaften","1 juledag","2 juledag","27-12-2026","28-12-2026","29-12-2026","30-12-2026","Nytårsaftens dag","1-1-2027","2-1-2027","3-1-2027"],
  holiday:[["LUKKET","LUKKET"],["6.00-10.00","15.00-19.00"],["LUKKET","LUKKET"],[closed,closed],["LUKKET","LUKKET"],[closed,closed],[closed,closed],[closed,closed],["06.00-10.00","15.00-19.00"],[closed,closed],[closed,closed],[closed,closed],["08.00-10.00","10.00-16.00"],["08.00-10.00","10.00-16.00"]],
};
const nykoebing={
  id:"dk-nykoebing-sjaelland-svoemmehal",path:"nykoebing-sj/",title:"Nykøbing Sjælland svømmehal - Odsherred Kommune",heading:"Nykøbing Sj Svømmehal",
  pin:["Nykøbing Sjælland Svømmehal","Odsherred Kommune","306","Nykøbing Sjælland Svømmehal","A Ladingsvej 1B, 4500 Nykøbing Sj","indoor",false],
  digest:"d84e1df5183c1ba280c727c37a54031289079f3af89637780f76a894bee79ff2",
  morning:["06:30 - 10:00","06:30 - 09:30","06:30 - 07:45","06:30 - 07:45","06:30 - 09:00","08:00 - 10:00",closed],
  public:["15:00 - 20:00","15:00 - 20:00","15:00 - 20:00","15:00 - 20:00","15:00 - 20:00","10:00 - 16:00","10:00 - 16:00"],
  dateHeader:"Ugedage",dayLabels:["21-12","22-12","23-12","Juleaften","1 juledag","2 juledag","27-12","28-12","29-12","30-12","Nytårsaftens dag","1-1-2027","2-1","3-1"],
  holiday:[["8.00-10.00","10.00-16.00"],["8.00-10.00","10.00-16.00"],["8.00-10.00","10.00-16.00"],[closed,closed],[closed,closed],["8.00-10.00","10.00-16.00"],[closed,"10.00-16.00"],["08.00-10.00","10.00-16.00"],["08.00-10.00","10.00-16.00"],["08.00-10.00","10.00-16.00"],[closed,closed],[closed,closed],["08.00-10.00","10.00-16.00"],[closed,"10.00-16.00"]],
};
const vig={
  id:"dk-vig-svoemmehal",path:"vig/",title:"Vig Svømmehal - Odsherred Kommune",heading:"Vig Svømmehal",
  pin:["Vig Svømmehal","Odsherred Kommune","306","Vig Svømmehal","Ravnsbjergvej 25, 4560 Vig","indoor",false],
  digest:"19e3e1ad186149e956707798d2a030d8fb04c6d0005394cd8f7decf4fe2848d5",
  morning:["06:00 - 10:00","06:00 - 08:00","06:00 - 10:00","06:00 - 08:00","06:00 - 10:00",closed,closed],
  dateHeader:"Uge 52 + 53",dayLabels:["Mandag","Onsdag","Fredag"],holiday:[["6.00-10.00","-"],["6.00-10.00","-"],[closed,"-"]],
};
const venues=[asnaes,nykoebing,vig];
const morningLabel="Morgensvømning",publicLabel="Offentlig svømning",entryLabel="Sidste indgang – offentlig badning";
const morningEntry="Sidste indgang – morgensvømning ikke oplyst",seniorLabel="Senior-/pensionistsvømning";
const morningNote="For selvstændigt svømmende – ingen leg eller legetøj.";
const minutes=clock=>{const [h,m]=clock.split(/[.:]/u).map(Number);return h*60+m;};
function parseSlot(value) {
  if(value===undefined||value===null)return null;
  if(/^lukket$/iu.test(value)||value==="-")return [];
  const match=/^(\d{1,2}[.:]\d{2})\s*[-–]\s*(\d{1,2}[.:]\d{2})$/u.exec(value);
  if(!match)throw Error("Invalid Odsherred opening interval");
  const start=minutes(match[1]),end=minutes(match[2]);
  if(start>=end||end>1440)throw Error("Invalid Odsherred opening interval");
  return [{start,end}];
}
const offset=(slots,amount)=>slots===null?null:slots.map(({start,end})=>{
  if(end-amount<=start)throw Error("Odsherred cutoff precedes opening");
  return {start,end:end-amount};
});
const withNote=(slots,note)=>slots?.map(s=>({...s,note}))??null;
function programmes(v,source) {
  const ordinaryMorning=v.morning.map(parseSlot), ordinaryPublic=v.public?.map(parseSlot)??Array(7).fill(null);
  const approx=v===asnaes;
  // Asnæs gives only an approximate water-out rule; keep swimming's exact
  // end unknown while showing the advertised hall hours and definite entry.
  const swimPublic=slots=>approx&&slots?.length?null:offset(slots,30);
  const group=(kind,label,week,notes=[])=>({kind,label,week,notes,source,validFrom:from,validTo:through,
    ...(kind==="swim"&&{facilityOnly:true})});
  const hours=[
    group("swim",morningLabel,ordinaryMorning.map(slots=>withNote(slots,morningNote))),
    group("swim",publicLabel,ordinaryPublic.map(swimPublic),approx?[
      "Offentlig badning: tirsdag 15–19, torsdag 15–20, lørdag og søndag 10–16. Gæster kaldes op af vandet ca. 30 min før lukketid; præcist tidspunkt ikke oplyst.",
    ]:v===vig?["Særskilt ordinær offentlig badetid er ikke oplyst."]:[]),
    group("entry",morningEntry,ordinaryMorning.map(slots=>slots?.length?null:slots)),
  ];
  if(v!==vig)hours.push(group("entry",entryLabel,ordinaryPublic.map(slots=>offset(slots,60))));
  if(v===nykoebing)hours.push(group("swim",seniorLabel,[[],[],[],[],[{start:540,end:705,restricted:true,note:"Senior-/pensionistsvømning"}],[],[]]));
  const exceptions=[];
  const add=(date,kind,label,slots)=>exceptions.push({from:date,to:date,kind,label,
    ...(slots===null?{unconfirmed:true}:{intervals:slots})});
  dates.forEach((date,i)=>{
    const hi=v===vig?[0,2,4].indexOf(i%7):i;
    const row=hi===-1?undefined:v.holiday[hi];
    const m=parseSlot(row?.[0]), p=parseSlot(row?.[1]);
    add(date,"swim",morningLabel,withNote(m,morningNote));
    add(date,"swim",publicLabel,swimPublic(p));
    add(date,"entry",morningEntry,m?.length?null:m);
    if(v!==vig)add(date,"entry",entryLabel,withNote(offset(p,60),approx&&p?.length?
      "Annonceret offentlig badetid "+row[1]+"; op af vandet ca. 30 min før lukketid.":"Sidste indgang én time før lukketid."));
    // Senior swim is not separately advertised in the holiday programme.
    if(v===nykoebing)add(date,"swim",seniorLabel,m?.length===0&&p?.length===0?[]:null);
  });
  return {hours,exceptions};
}
const hidden='[hidden],[inert],[aria-hidden=true i],s,del,strike,template';
function rows($,table) {
  return $(table).find("tr").toArray().map(row=>{
    if($(row).closest(hidden).length||$(row).find(hidden).length)throw Error("Hidden Odsherred schedule row");
    return $(row).children("th,td").toArray().map(cell=>plain($(cell).text()));
  });
}
export function parseOdsherredYearEnd(html,source,id) {
  const v=venues.find(x=>x.id===id);
  if(!v||source.url!==base+v.path||local.format(new Date(source.checkedAt))<from||local.format(new Date(source.checkedAt))>through)
    throw Error("Wrong Odsherred venue or edition");
  const x=reviewedArticleFingerprint(html,source.url);
  const $=load(html);
  if(x.title!==v.title||x.canonical!==source.url||x.digest!==v.digest||
      plain($("main h1").text())!==v.heading||$("main h1").length!==1||
      $('meta[property="og:url"]').attr("content")!==source.url||
      $("main h2").filter((_,e)=>plain($(e).text())==="Åbningstider - Jul-Nytår 2026").length!==1)
    throw Error("Odsherred public edition changed");
  const holiday=$("main table.c-structured-data").filter((_,e)=>rows($,e)[0]?.[0]===v.dateHeader);
  const expected=[[v.dateHeader,"Morgensvømning","Offentlig badning"],...v.dayLabels.map((d,i)=>[d,...v.holiday[i]])];
  if(holiday.length!==1||!same(rows($,holiday[0]),expected))throw Error("Odsherred holiday table changed");
  const regular=$("main table.c-contact-group-time-table").toArray().map(t=>rows($,t));
  const compare=values=>days.map((d,i)=>[d,values[i]]);
  const normal=[compare(v.morning),compare(v.morning),...(v.public?[compare(v.public),compare(v.public)]:[])];
  if(!same(regular,normal))throw Error("Odsherred ordinary schedule or responsive version changed");
  return programmes(v,source);
}
export const odsherredYearEndPools=venues.map(v=>({
  id:v.id,url:base+v.path,parse:parseOdsherredYearEnd,through,
  matches(f,s) {
    if(f.id!==v.id||s.id!==v.id||f.sections.length!==1||s.website!==oldBase+v.path||
      !matchesNordicReviewPin(f,s,v.pin)||s.closure||s.reservationOnly||s.memberSwimming||s.nonPublicAccess) return false;
    const source=s.sources.hours;
    if(v===vig&&!s.hours.length&&!s.exceptions.length)return source.url===s.website&&!source.checkedAt;
    if(previousOdsherredHours(s))return true;
    if(source.url!==base+v.path||!source.checkedAt)return false;
    const prior=programmes(v,source);
    return same(s.hours,prior.hours)&&same(s.exceptions,prior.exceptions);
  }
}));

export function odsherredYearEndRoute(facility,now) {
  const date=local.format(now);
  if(date<from||date>through)return;
  return odsherredYearEndPools.find(p=>p.id===facility.id);
}
