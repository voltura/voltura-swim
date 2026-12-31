import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";

const id="no-tromsobadet", website="https://www.tromsobadet.no/", primary=website+"apningstider";
const english=website+"en/opening-hours-and-calendar", holiday=website+"hva-skjer/hoytid", event=website+"velvaerekveld";
const calendar="https://tromsobadet-status.lars-298.workers.dev/api/public/apningstider";
const first="2026-12-31", through="2027-12-31", holidaysThrough="2027-01-03";
const oslo=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const days=["søndag","mandag","tirsdag","onsdag","torsdag","fredag","lørdag"];
const dayKeys=["son","man","tir","ons","tor","fre","lor"];
const weekdayOrder=["man","tir","ons","tor","fre","lor","son"];
const regularPool=Object.fromEntries(weekdayOrder.map((d,i)=>[d,{apner:i<5?"06:15":"09:00",stenger:i<5?"21:00":"18:00"}]));
const regularGym=Object.fromEntries(weekdayOrder.map((d,i)=>[d,{apner:i<5?"06:15":"09:00",stenger:["22:00","22:00","22:00","22:00","21:00","20:00","21:00"][i]}]));
const eventDays=[["2027-01-09",1320],["2027-01-23",1380],["2027-02-06",1440],["2027-02-21",1320],["2027-03-06",1380],["2027-03-20",1440]];
const eventLabel="Velværekveld (18+)", eventEntry="Siste innslipp – Velværekveld";
const holidayNote="50-metersbanene er ikke åpne for publikum 21. desember–3. januar. Siste innslipp i juleperioden er ikke bekreftet.";
const bookingNote="18 år eller eldre. Billetten må kjøpes på nett på forhånd.";
const baseNote="Tidsrommet gjelder badeanlegget; enkelte basseng, baner og attraksjoner kan ha egne tider.";
const entryNote="Ordinært siste innslipp er oppgitt på den engelske operatørsida; på dager med avvikende tider er siste innslipp ikke bekreftet.";
const calendarNote="Offisiell datokalender for Tromsøbadet; Puls treningssenter er ikke inkludert.";
const proofs = {
  [primary]:"0d687d86c7fcd5b3038488ed5578603dbe2f7dc59a43c54d0dbab1f98657520d",
  [english]:"1c461d2c0d09d327ae43ecba48172d083de6015f12d82749fda8c69e56eed589",
  [holiday]:"ead636862b60d08d869d2de526b37813592d07a4378b6696c201aa9ba8afcfba",
  [event]:"d745d771c070f6b6e0b935a94777831d814962539511aeffaa069bf30354c444"
};
function need(ok,reason) { if(!ok)throw Error("Tromsøbadet calendar needs review: "+reason); }
const keys=(value,expected)=>value&&typeof value==="object"&&!Array.isArray(value)&&
  same(Object.keys(value).sort(),[...expected].sort());
const dateValue=iso=>typeof iso==="string"&&/^\d{4}-\d{2}-\d{2}$/u.test(iso)&&
  Number.isFinite(Date.parse(iso+"T00:00:00Z"))&&new Date(iso+"T00:00:00Z").toISOString().slice(0,10)===iso;
const isoAt=(date,offset)=>new Date(Date.parse(date+"T00:00:00Z")+offset*86400000).toISOString().slice(0,10);
function clock(value,end=false) {
  need(typeof value==="string"&&/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(value)||end&&value==="24:00","clock format");
  const [h,m]=value.split(":").map(Number);return h*60+m;
}
const slot=(a,b)=>{const start=clock(a),end=clock(b,true);need(start<end,"opening range");return {start,end};};
const week=normal=>weekdayOrder.map(k=>[slot(normal[k].apner,normal[k].stenger)]);
const entryWeek=week(regularPool).map(xs=>xs.map(s=>({...s,end:s.end-60})));
const emptyWeek=()=>Array.from({length:7},()=>[]);
const displayed=d=>d.stengt?"stengt":d.apner+"–"+d.stenger;
function checkedPage(html,url) {
  const x=reviewedArticleFingerprint(html,url);
  need(x.canonical===url&&x.digest===proofs[url]&&!load(html)("[role=alert],meta[http-equiv=refresh i]").length,"changed operator article "+url);
}
function verifyWidget(html) {
  checkedPage(html,primary);
  const $=load(html);
  const scripts=$("script:not([src])").toArray().map(n=>$(n).text()).filter(s=>s.includes(calendar));
  need($("#tba").length===1&&scripts.length===1&&scripts[0].includes("fetch(URL, { credentials: 'omit' })")&&
    createHash("sha256").update(scripts[0]).digest("hex")==="b0297ec84cff8d293f765bddac31e0b62dbbfb3823513f21de48aef5f4037791","changed public calendar widget");
}
function readCalendar(json,today,checkedAt) {
  const data=typeof json==="string"?JSON.parse(json):json;
  need(keys(data,["oppdatert","tidssone","fra","til","anlegg","avvik"])&&data.tidssone==="Europe/Oslo"&&
    data.fra===today&&dateValue(data.til)&&data.til>=today&&data.til>=through&&
    Number.isFinite(Date.parse(data.oppdatert))&&Date.parse(data.oppdatert)<=Date.parse(checkedAt)&&
    Date.parse(checkedAt)-Date.parse(data.oppdatert)<=48*3600000&&Array.isArray(data.anlegg)&&data.anlegg.length===2&&Array.isArray(data.avvik),"calendar identity or freshness");
  const count=(Date.parse(data.til)-Date.parse(today))/86400000+1;
  need(Number.isInteger(count)&&count>0&&count<=732,"calendar horizon");
  const [pool,gym]=data.anlegg;
  for(const [a,aid,name,normal] of [[pool,"tromsobadet","Tromsøbadet",regularPool],[gym,"puls","Puls treningssenter",regularGym]]) {
    need(keys(a,["id","navn","publisertTil","vanlig","dager"])&&a.id===aid&&a.navn===name&&a.publisertTil===data.til&&
      same(a.vanlig,normal)&&Array.isArray(a.dager)&&a.dager.length===count,"venue identity or regular week "+aid);
    a.dager.forEach((d,i)=>{
      const date=isoAt(today,i),n=new Date(date+"T12:00:00Z").getUTCDay(),usual=normal[dayKeys[n]];
      need(keys(d,["dato","ukedag","stengt","apner","stenger","avvik","navn"])&&d.dato===date&&d.ukedag===days[n]&&
        typeof d.stengt==="boolean"&&typeof d.avvik==="boolean"&&(d.navn===null||typeof d.navn==="string"&&d.navn.length>0&&d.navn.length<120),"day record "+date);
      if(d.stengt)need(d.apner===null&&d.stenger===null&&d.avvik,"closed day "+date);
      else {
        slot(d.apner,d.stenger);
        need(d.avvik===(d.apner!==usual.apner||d.stenger!==usual.stenger),"calendar change marker "+date);
      }
    });
  }
  const combined=pool.dager.flatMap((p,i)=>{
    const g=gym.dager[i];
    need(p.navn===g.navn,"competing holiday titles "+p.dato);
    return p.avvik||g.avvik?[{dato:p.dato,ukedag:p.ukedag,navn:p.navn,tromsobadet:displayed(p),puls:displayed(g)}]:[];
  });
  need(same(combined,data.avvik),"competing exceptions list");
  return pool.dager.filter(d=>d.dato<=through);
}
const special=(kind,d,intervals,label)=>({kind,from:d,to:d,...(label&&{label}),...(intervals===undefined?{unconfirmed:true}:{intervals})});
function currentHours(source,from) {
  const hours=[
    {kind:"swim",label:"Publikumsbading",facilityOnly:true,week:week(regularPool),validFrom:from,validTo:through,notes:[baseNote,calendarNote],source},
    {kind:"entry",label:"Siste innslipp",week:entryWeek,validFrom:from,validTo:through,notes:[entryNote],source:{...source,url:english}}
  ];
  const relevant=eventDays.filter(([date])=>date>=from);
  if(relevant.length) {
    const eventSource={...source,url:event};
    hours.push({kind:"swim",label:eventLabel,facilityOnly:true,week:emptyWeek(),validFrom:from,validTo:through,notes:[bookingNote],source:eventSource},
      {kind:"entry",label:eventEntry,week:emptyWeek(),validFrom:from,validTo:through,notes:[bookingNote],source:eventSource});
  }
  return hours;
}
function calendarProgramme(source,calendarDays) {
  const from=calendarDays[0].dato;
  const exceptions=[];
  for(const d of calendarDays) {
    const isChristmas=d.dato<=holidaysThrough;
    if(isChristmas) {
      const expected=d.dato==="2026-12-31"?[540,900]:d.dato==="2027-01-01"?[540,1080]:[600,1200];
      need(!d.stengt&&same(slot(d.apner,d.stenger),{start:expected[0],end:expected[1]}),"Christmas calendar disagrees with official notice "+d.dato);
    }
    if(d.stengt)exceptions.push(special("swim",d.dato,[],"Publikumsbading"),special("entry",d.dato,[],"Siste innslipp"));
    else if(d.avvik||isChristmas||d.navn) {
      exceptions.push(special("swim",d.dato,[{...slot(d.apner,d.stenger),...(isChristmas?{note:holidayNote}:d.navn?{note:d.navn}:{})}],"Publikumsbading"),
        special("entry",d.dato,undefined,"Siste innslipp"));
    }
  }
  const hours=currentHours(source,from);
  const relevant=eventDays.filter(([date])=>date>=from);
  if(relevant.length) {
    for(const [date,end] of relevant) {
      const day=calendarDays.find(d=>d.dato===date);
      need(day&&!day.stengt&&clock(day.stenger,true)<=1140,"adult event conflicts with ordinary calendar "+date);
      exceptions.push(special("swim",date,[{start:1140,end,restricted:true,publicBookable:true,note:bookingNote}],eventLabel),
        special("entry",date,[{start:1140,end:end-60,restricted:true,note:bookingNote}],eventEntry));
    }
  }
  return {hours,exceptions,hoursSupplement:{...source,url:calendar},visitNoteReplacement:{
    before:"I ordinære åpningstider er siste innslipp én time før anlegget stenger. 21. desember 2026–3. januar 2027 er siste innslipp ikke bekreftet på dager badet er åpent, og 50-metersbanene er ikke åpne for publikum. Sjekk egne tider for basseng og badstuer.",
    after:"Ordinært siste innslipp er én time før anlegget stenger. Siste innslipp er ikke bekreftet på dager med avvikende tider. Sjekk kalenderen og egne tider for basseng og badstuer."
  }};
}
export function parseTromsoCalendar(pages,source) {
  need(source?.url===primary&&Number.isFinite(Date.parse(source.checkedAt)),"source identity");
  const today=oslo.format(new Date(source.checkedAt));need(today>=first&&today<=through,"edition");
  verifyWidget(pages.primary);
  checkedPage(pages.english,english);
  if(today<=holidaysThrough)checkedPage(pages.holiday,holiday);
  if(today<=eventDays.at(-1)[0])checkedPage(pages.event,event);
  return calendarProgramme(source,readCalendar(pages.calendar,today,source.checkedAt));
}

function oldProgramme(source) {
  const hours=[{kind:"swim",label:"Publikumsbading",week:week(regularPool),validFrom:"2026-12-08",validTo:"2027-01-31",source,notes:[]},
    {kind:"entry",label:"Siste innslipp",week:entryWeek,validFrom:"2026-12-08",validTo:"2027-01-31",source,notes:[]}];
  const exceptions=[
    ["2026-12-21","2026-12-21",600,1200],["2026-12-22","2026-12-22",600,1200],["2026-12-23","2026-12-23",600,1200],
    ["2026-12-24","2026-12-24"],["2026-12-25","2026-12-25"],["2026-12-26","2026-12-30",600,1200],
    ["2026-12-31","2026-12-31",540,900],["2027-01-01","2027-01-01",540,1080],["2027-01-02","2027-01-03",600,1200]
  ].flatMap(([from,to,start,end])=>[
    {kind:"swim",from,to,intervals:start===undefined?[]:[{start,end,note:holidayNote}]},
    {kind:"entry",from,to,...(start===undefined?{intervals:[]}:{unconfirmed:true})}
  ]);
  return {hours,exceptions,hoursSupplement:{...source,url:holiday}};
}
function ownsCurrentExceptions(exceptions,from) {
  if(!Array.isArray(exceptions)||exceptions.length%2!==0)return false;
  const eventExpected=eventDays.filter(([d])=>d>=from).flatMap(([date,end])=>[
    special("swim",date,[{start:1140,end,restricted:true,publicBookable:true,note:bookingNote}],eventLabel),
    special("entry",date,[{start:1140,end:end-60,restricted:true,note:bookingNote}],eventEntry)]);
  if(eventExpected.length&&!same(exceptions.slice(-eventExpected.length),eventExpected))return false;
  const base=exceptions.slice(0,exceptions.length-eventExpected.length);
  let previous="";
  for(let i=0;i<base.length;i+=2) {
    const [swim,entry]=base.slice(i,i+2),date=swim?.from;
    if(!dateValue(date)||date<from||date>through||date<=previous||swim.to!==date||entry?.from!==date||entry.to!==date||
      !keys(swim,["kind","from","to","intervals","label"])||swim.kind!=="swim"||swim.label!=="Publikumsbading"||!Array.isArray(swim.intervals)||swim.intervals.length>1)return false;
    previous=date;
    if(!swim.intervals.length) {if(!same(entry,special("entry",date,[],"Siste innslipp")))return false;continue;}
    const v=swim.intervals[0],valid=keys(v,["start","end"])||keys(v,["start","end","note"])&&typeof v.note==="string";
    if(!valid||!Number.isInteger(v.start)||!Number.isInteger(v.end)||v.start<0||v.end>1440||v.start>=v.end||
      !same(entry,special("entry",date,undefined,"Siste innslipp")))return false;
  }
  return true;
}
export function tromsoCalendarRoute(facility,now) {
  if(facility.id!==id||oslo.format(now)<first)return;
  return {id,url:key=>key===id?primary:undefined,extraUrl:calendar,through,filtersWhenUnmatched:true,
    matches(f,s) {
      const source=s.sources?.hours;
      if(f.id!==id||f.name!=="Tromsøbadet"||f.operator!=="Tromsøbadet"||f.municipalityCode!=="5501"||
        f.sections.length!==1||s.id!==id||s.name!==f.name||s.website!==website||s.environment!=="indoor"||
        s.address!=="Templarheimvegen 35, 9010 Tromsø"||f.upcoming||s.reservationOnly||s.memberSwimming||
        s.nonPublicAccess||s.closure||s.holidays?.length||s.sources?.specialHours||source?.url!==primary||
        !Number.isFinite(Date.parse(source.checkedAt))||Date.parse(source.checkedAt)>+now)return false;
      const pilot=[{label:"Siste innslipp",kind:"entry",week:entryWeek,validFrom:"2026-12-07",validTo:"2026-12-20",notes:[],source}];
      if(same(s.hours,pilot)&&!s.exceptions.length&&!s.sources.hoursSupplement)return true;
      const old=oldProgramme(source);
      if(same(s.hours,old.hours)&&same(s.exceptions,old.exceptions)&&same(s.sources.hoursSupplement,old.hoursSupplement))return true;
      const from=oslo.format(new Date(source.checkedAt));
      return from>=first&&from<=through&&same(s.sources.hoursSupplement,{...source,url:calendar})&&
        same(s.hours,currentHours(source,from))&&ownsCurrentExceptions(s.exceptions,from);
    },
    async collectTimetable(source,fetchImpl) {
      const today=oslo.format(new Date(source.checkedAt));
      const reads=[["primary",primary],["english",english],["calendar",calendar],
        ...(today<=holidaysThrough?[["holiday",holiday]]:[]),...(today<=eventDays.at(-1)[0]?[["event",event]]:[])];
      const pages=Object.fromEntries(await Promise.all(reads.map(async ([key,url])=>[key,await fetchNordicSource(url,{fetchImpl})])));
      return parseTromsoCalendar(pages,source);
    }
  };
}
