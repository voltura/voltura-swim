import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {weekday} from "../src/availability.ts";
import {vestbadEvents} from "./danish-vestbad-event-source.mjs";

const id="dk-vestbad-wellness",host="dk-vestbad";
const website="https://vestbad.halbooking.dk/newlook/proc_info.asp?side=25";
const address="Nykær 26, 2605 Brøndby",floor="2026-12-31T19:12:24.123Z",through="2027-01-07";
const events=[
  ["43737","Hverdags Wellness (kun online booking)","Man 4. jan 2027","18:00 - 20:00","DKK 175,00","2027-01-04",1080,1200],
  ["44848","Formiddags wellness (kun online booking)","Tir 5. jan 2027","10:00 - 12:00","DKK 149,00","2027-01-05",600,720],
  ["43738","Hverdags Wellness (kun online booking)","Ons 6. jan 2027","18:30 - 20:30","DKK 175,00","2027-01-06",1110,1230],
  ["44849","Formiddags wellness (kun online booking)","Tor 7. jan 2027","10:00 - 12:00","DKK 149,00","2027-01-07",600,720],
];
const note="Særskilt onlinebooking; kontrollér aktuelle pladser, alderskrav og vilkår.";
const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen",year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"});
const local=now=>{
  const parts=Object.fromEntries(clock.formatToParts(now).map(p=>[p.type,p.value]));
  return {date:[parts.year,parts.month,parts.day].join("-"),minute:Number(parts.hour)*60+Number(parts.minute)};
};
const plain=t=>t.replace(/\s+/gu," ").trim();
const hidden="[hidden],[inert],[aria-hidden=true i],template,s,del,strike";
const invisible=($,n)=>n.closest(hidden).length||n.find(hidden).length||
  [n,...n.parents().toArray().map(e=>$(e))].some(x=>/display\s*:\s*none|visibility\s*:\s*hidden/iu.test(x.attr("style")??""));
const error=()=>Error("Vestbad public wellness event identity or availability changed");
function eventGroup(event,source){
  const [,name,, , ,date,start,end]=event;
  const week=Array.from({length:7},()=>null);
  week[weekday(date)]=[{start,end,restricted:true,publicBookable:true,note}];
  return {kind:"swim",label:name,facilityOnly:true,bookingSlots:true,week,validFrom:date,validTo:date,source,notes:[note]};
}
function rowState($,copy){
  const matches=copy.contents().toArray().filter(node=>node.type==="text")
    .map(node=>plain(node.data)).filter(text=>/^(?:\d{1,3} ledige pladser|1 ledig plads|Optaget - \d{1,3} på venteliste|Aflyst)$/u.test(text));
  if(matches.length!==1||invisible($,copy))throw error();
  return matches[0];
}

// Only the named individual, paid wellness sessions with positive public
// evidence are emitted. Responsive copies must agree on eligibility and
// date/time/price. We never store seat counts, names or account data.
export function vestbadWellnessHours(html,source){
  const now=new Date(source.checkedAt);
  if(source.url!==vestbadEvents||!Number.isFinite(+now)||+now<Date.parse(floor)||local(now).date>through)throw error();
  const $=load(html);
  if($("title").length!==1||plain($("title").text())!=="Vestbad"||$("head meta[http-equiv=refresh i]").length)throw error();
  const {date:today,minute}=local(now),groups=[],place="Wellness: Wellnesslokale";
  for(const event of events){
    const [key,name,date,time,price,day,start]=event;
    // Once the session has started it is not a new public booking offer.
    if(day<today||day===today&&start<=minute)continue;
    const r=$("tr.infinite-item#item"+key),wide=r.children("td.liste_wide.min992"),info=wide.filter(".holdinfo");
    const title=wide.filter((_,n)=>$(n).children("span.strong").length===1&&!$(n).hasClass("holdinfo"));
    const copies=r.find("div.holdinfo"),medium=r.children("td.liste_medium.min640.holdinfo");
    if(r.length!==1||title.length!==1||info.length!==1||medium.length!==1||copies.length!==1||
      title.text().trim().length===0||plain(title.text())!==name+date+time||
      !plain(info.text()).startsWith(place+time)||!plain(medium.text()).startsWith(place+time)||
      !plain(copies.text()).startsWith(name+date+time+place)||
      [info,medium,copies].some(n=>plain(n.find("span.strong").last().text())!==price)||invisible($,title))throw error();
    const [status,...rest]=[info,medium,copies].map(n=>rowState($,n));
    if(rest.some(s=>s!==status)||/annulleret|flyttet/iu.test(plain(r.text()))||
      status!=="Aflyst"&&/aflyst/iu.test(plain(r.text())))throw error();
    if(status==="Aflyst"||status.startsWith("Optaget")||status==="0 ledige pladser")continue;
    if(/^([1-9]\d{0,2} ledige pladser|1 ledig plads)$/u.test(status))groups.push(eventGroup(event,source));
    else throw error();
  }
  return groups;
}
function exactSection(f){
  if(f?.id!==host||f.name!=="Vestbad"||f.operator!=="Vestbad"||f.municipalityCode!=="153"||f.municipality!=="Brøndby"||f.upcoming||f.sections?.length!==3)return;
  const [main,outdoor,s]=f.sections;
  if(main?.id!==host||main.name!=="Vestbad"||main.website!=="https://vestbad.dk/newlook/"||main.environment!=="indoor"||main.reservationOnly||main.address!==address||
    outdoor?.id!=="dk-vestbad-friluftsbad"||outdoor.name!=="Vestbad Friluftsbad"||outdoor.website!==website||outdoor.environment!=="outdoor"||outdoor.reservationOnly||outdoor.address!==address||
    s?.id!==id||s.name!=="Vestbad Wellness"||s.website!==website||s.address!==address||s.environment!=="indoor"||
    s.reservationOnly!==true||s.memberSwimming||s.nonPublicAccess||s.closure||s.holidays?.length||s.exceptions?.length||s.notices?.length||
    s.sources?.facts?.url!==website||s.sources?.hoursSupplement||s.sources?.specialHours)return;
  if(!same(s.pools.map(p=>[p.name,p.kind]),[["Varmtvandsbassin i wellness","leisure"]]))return;
  return s;
}
function owns(s,now){
  const old=s.sources?.hours;
  if(!old)return false;
  if(old.url===website&&old.checkedAt==="")return s.hours.length===0;
  if(old.url!==vestbadEvents||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>+now||Date.parse(old.checkedAt)<Date.parse(floor))return false;
  const keys=new Set();
  return s.hours.every(h=>{
    const event=events.find(e=>e[5]===h.validFrom);
    if(!event||keys.has(h.validFrom))return false;
    keys.add(h.validFrom);
    return same(h,eventGroup(event,old));
  });
}
export function vestbadWellnessRoute(f,now){
  const s=exactSection(f);
  if(!s||!Number.isFinite(+now)||+now<Date.parse(floor)||local(now).date>through||!owns(s,now))return;
  const checked=Date.parse(s.sources.hours.checkedAt);
  return {id,url:vestbadEvents,through,section:s,due:!Number.isFinite(checked)||+now-checked>=90*60_000};
}
export function applyVestbadWellnessHours(f,html,checkedAt){
  const route=vestbadWellnessRoute(f,new Date(checkedAt));
  if(!route)throw error();
  const source={url:vestbadEvents,checkedAt},hours=vestbadWellnessHours(html,source);
  // A verified, empty listing is not a closure or an advertised free slot.
  // Keep the unresolved result; do not broaden it to the public pools.
  route.section.hours=hours;
  route.section.sources.hours=source;
  return route.section;
}
