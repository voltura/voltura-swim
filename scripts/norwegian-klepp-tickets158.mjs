import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {addDays,weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {norwegianWinterRoute} from "./norwegian-winter-hours.mjs";
const id="no-klepphallen-symjehall",website="https://klepp.kommune.no/artikkel/klepphallen";
export const kleppTicketUrl158="https://ebillett.no/events?search=klepphallen";
const promoter="https://ebillett.no/90052600000003";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const through="2027-01-31",from="2027-01-02",checkedAt="2027-01-02T13:04:18.394Z";
const label="Førehandstinga billett – oppført for sal";
const commonNote="Billetten må kjøpast før bading. Oppført for sal ved siste kontroll, ikkje garanti for at ledige billettar framleis finst.";
const normal=x=>x.replace(/\s+/gu," ").trim();
const daynames=["mandag","tirsdag","onsdag","torsdag","fredag","lørdag","søndag"],months=["januar","februar","mars","april","mai","juni","juli","august","september","oktober","november","desember"];
const minutes=x=>Number(x.slice(0,2))*60+Number(x.slice(3));
const clockRx=/^(?:[01]\d|2[0-3]):[0-5]\d$/u;
const details={
 large:"Familiebading – stort basseng. Vel billett til rett basseng; barnebasseng er ikkje stadfesta i denne økta.",
 both:"Familiebading – stort basseng og barnebasseng er begge oppførte for sal. Vel billett til rett basseng.",
 small:"Familiebading – barnebasseng for barn som ikkje kan symja med badande vaksen; vel billett til rett basseng.",
 adult:"Vaksenbading – bestill vaksenbillett.",
 women:"Damebading – bestill billett til dette publikumsprogrammet.",
 senior:"Oss over 60 – bestill billett til dette publikumsprogrammet."
};
const types={"Familiebading - Stort basseng":"large","Familiebading - Barnebasseng":"small","Voksenbading":"adult","Damebading":"women","Oss over 60":"senior"};
const datestr=(n)=>String(n).padStart(2,"0");
export function kleppTicketPageUrl158(page){
 if(!Number.isInteger(page)||page<1||page>8)throw Error("Klepp ticket page outside review");
 return kleppTicketUrl158+"&page="+page+"&per_page=15&_pjax=%23pjax-event-list-result-container";
}
function eventDate(text){
 const m=/^(mandag|tirsdag|onsdag|torsdag|fredag|lørdag|søndag) (\d{1,2})\. ([a-z]+) (2027) • kl\. ((?:[01]\d|2[0-3]):[0-5]\d)$/u.exec(text);
 if(!m||!months.includes(m[3]))throw Error("Klepp date heading changed");
 const date=m[4]+"-"+datestr(months.indexOf(m[3])+1)+"-"+datestr(+m[2]);
 if(!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date||daynames[weekday(date)]!==m[1])throw Error("Klepp date heading inconsistent");
 return {date,start:minutes(m[5]),day:+m[2]};
}
function genericMatch(programme,date,start,end,type){
 const note=type==="large"||type==="small"?"Familiebading":type==="adult"?"Vaksenbading":type==="women"?"Damebading":"Oss over 60";
 return programme.week[weekday(date)]?.find(x=>x.start===start&&x.note===note&&(end===undefined||x.end===end));
}
export function parseKleppTicketPage158(html,programme){
 const $=load(html);
 if($("title").length!==1||normal($("title").text())!=="eBillett")throw Error("Klepp ticket page identity changed");
 const lists=$("ul.event-box-wide").filter((_,e)=>$(e).children("li.event-row:not(.promoterSearch)").length>0);
 if(lists.length!==1)throw Error("Klepp dated event list missing or ambiguous");
 const rows=[],ids=new Set();let heading;
 for(const x of lists.children().toArray()){
  const row=$(x);
  if(row.is("div.event-list-time")){heading=eventDate(normal(row.text()));continue;}
  if(!row.is("li.event-row:not(.promoterSearch)")||!heading)throw Error("Klepp event row changed");
  const title=row.find(".event-title h4"),eventLink=row.find(".event-title a[href]"),venue=row.find(".location a[href]"),buy=row.find(".buy_button a[href]");
  const dateNum=row.find(".event-month h2");
  const eventPath=new URL(eventLink.attr("href")??"",kleppTicketUrl158),buyUrl=new URL(buy.attr("href")??"",kleppTicketUrl158);
  const eventId=/^\/90052600000003\/(\d{1,10})$/u.exec(eventPath.pathname)?.[1];
  if(title.length!==1||eventLink.length!==1||venue.length!==1||buy.length!==1||dateNum.length!==1||+normal(dateNum.text())!==heading.day||
   normal(venue.text())!=="Klepphallen"||venue.attr("href")!==promoter||eventPath.origin!=="https://ebillett.no"||!eventId||ids.has(eventId)||
   row.closest("[hidden],[inert],[aria-hidden=true i],template").length)throw Error("Klepp event identity changed");
  ids.add(eventId);
  const t=normal(title.text()),timed=/^(.*?) ((?:[01]\d|2[0-3]):[0-5]\d) - ((?:[01]\d|2[0-3]):[0-5]\d)$/u.exec(t);
  const type=types[timed?.[1]??t];
  const start=heading.start,end=timed?minutes(timed[3]):undefined;
  if(!type||timed&&(!clockRx.test(timed[2])||minutes(timed[2])!==start))throw Error("Klepp event programme changed");
  // Every event title/time must agree with the exact current municipal
  // programme, including the separately named audience restrictions.
  const slot=genericMatch(programme,heading.date,start,end,type);
  if(!slot)throw Error("Klepp ticket and municipal programme disagree");
  const state=normal(buy.text()),available=state==="Kjøp billett";
  if(available?(buyUrl.origin!=="https://checkout.ebillett.no"||buyUrl.pathname!=="/526/events/"+eventId+"/purchase"):state!=="Utsolgt"||buy.attr("href")!=="#")throw Error("Klepp ticket availability changed");
  rows.push({date:heading.date,start,end:slot.end,type,available,eventId});
 }
 if(!rows.length||rows.length>15||rows.some((r,i)=>i&&(r.date<rows[i-1].date||r.date===rows[i-1].date&&r.start<rows[i-1].start)))throw Error("Klepp page ordering changed");
 return rows;
}
function makeGroups(rows,source){
 const slots=new Map();
 for(const r of rows){
  if(!r.available)continue;
  const key=r.date+" "+r.start+" "+r.end,entry=slots.get(key)??{date:r.date,start:r.start,end:r.end,types:[]};
  if(entry.types.includes(r.type))throw Error("Klepp duplicated same dated ticket type");
  entry.types.push(r.type);slots.set(key,entry);
 }
 const by=new Map();
 for(const entry of slots.values()){
  const t=entry.types;
  const kind=t.includes("large")&&t.includes("small")?"both":t.length===1?t[0]:undefined;
  if(!kind||!details[kind])throw Error("Klepp ambiguous audience or pool");
  const day=by.get(entry.date)??[];
  day.push({start:entry.start,end:entry.end,restricted:true,publicBookable:true,note:details[kind]});by.set(entry.date,day);
 }
 return [...by].sort(([a],[b])=>a.localeCompare(b)).map(([date,slots])=>{
  slots.sort((a,b)=>a.start-b.start);
  if(slots.some((s,i)=>i&&slots[i-1].end>s.start))throw Error("Klepp overlapping dated public ticket programmes");
  const week=Array.from({length:7},()=>null);week[weekday(date)]=slots;
  return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,source,notes:[commonNote],week};
 });
}
const receipt=[
 ["2027-01-02",900,1020,"large","2928"],
 ["2027-01-03",720,810,"large","2980"],["2027-01-03",810,900,"large","3032"],["2027-01-03",900,1020,"large","3084"],
 ["2027-01-05",960,1050,"large","2461"],["2027-01-05",960,1050,"small","2487"],["2027-01-05",1050,1140,"large","2513"],["2027-01-05",1050,1140,"small","2539"],["2027-01-05",1140,1260,"adult","2565"],
 ["2027-01-06",1140,1200,"women","2591"],["2027-01-06",1200,1290,"adult","2617"],
 ["2027-01-07",960,1050,"large","2643"],["2027-01-07",960,1050,"small","2669"],["2027-01-07",1050,1140,"large","2695"],["2027-01-07",1050,1140,"small","2721"],["2027-01-07",1140,1260,"adult","2747"],
 ["2027-01-08",1080,1200,"large","2773"],["2027-01-08",1080,1200,"small","2799"]
];
// Native reviewed operator bytes a057e5c2d82700316aac71827dff506ceb615d907180a642e01227cbb0b184cc;
// eBillett normal public PJAX pages 1/2 bytes fcf00fd7902090ba3b1843b2913add75837d2d08a40534cb87b8eecbe106db92 /
// 569531b0428bc71188b8ca398285cfed87d09ed9c6316eb1e533ffb7e42d73ce.
// Only the exact positively listed, still-future rows are retained.
export function reviewedKleppSlots158(){return makeGroups(receipt.map(([date,start,end,type,eventId])=>({date,start,end,type,eventId,available:true})),{url:kleppTicketUrl158,checkedAt});}
function slotOwned(g){
 const d=g.validFrom;
 return g.kind==="swim"&&g.label===label&&g.facilityOnly===true&&g.bookingSlots===true&&g.validTo===d&&/^2027-01-\d\d$/u.test(d)&&d>=from&&d<=through&&
 g.source?.url===kleppTicketUrl158&&Number.isFinite(Date.parse(g.source.checkedAt))&&same(g.notes,[commonNote])&&Array.isArray(g.week)&&g.week.length===7&&g.week.every((slots,i)=>i===weekday(d)?Array.isArray(slots)&&slots.length&&slots.every((s,j)=>s.restricted===true&&s.publicBookable===true&&Object.values(details).includes(s.note)&&(!j||slots[j-1].end<=s.start)):slots===null);
}
function stripOwned(f){
 const copy=structuredClone(f),s=copy.sections[0];
 s.hours=s.hours.filter(g=>!slotOwned(g));
 if(s.sources.hoursSupplement?.url===kleppTicketUrl158)delete s.sources.hoursSupplement;
 if(s.sources.booking?.url===kleppTicketUrl158)delete s.sources.booking;
 return copy;
}
function matchKlepp(f,now){
 if(f?.id!==id||f.sections.length!==1)return false;
 const s=f.sections[0],route=norwegianWinterRoute(id,now);
 if(!route||s.sources.hoursSupplement&&s.sources.hoursSupplement.url!==kleppTicketUrl158||s.sources.booking&&s.sources.booking.url!==kleppTicketUrl158||
 s.hours.filter(slotOwned).some(g=>Date.parse(g.source.checkedAt)>+now))return false;
 const copy=stripOwned(f);
 return route.matches(copy,copy.sections[0]);
}
async function readTicketPage(page,fetchImpl,canStartSource){
 if(!canStartSource())throw Error("Klepp ticket source budget exhausted");
 const url=kleppTicketPageUrl158(page),r=await fetchImpl(url,{headers:{Accept:"text/html","X-PJAX":"true","X-PJAX-Container":"#pjax-event-list-result-container","Accept-Language":"nb-NO,nb;q=0.9",Referer:kleppTicketUrl158},redirect:"error",credentials:"omit",signal:AbortSignal.timeout(8000)});
 if(r.status!==200||r.url!==url||r.redirected||!/^text\/html\b/iu.test(r.headers.get("content-type")??""))throw Error("Klepp public ticket response changed");
 const reader=r.body?.getReader();if(!reader)throw Error("Klepp ticket response missing");const chunks=[];let total=0;
 try{for(let next;!(next=await reader.read()).done;){total+=next.value.byteLength;if(total>512000){await reader.cancel();throw Error("Klepp ticket response too large");}chunks.push(next.value);}}finally{reader.releaseLock();}
 return Buffer.concat(chunks,total).toString("utf8");
}
export async function collectKleppTickets158(source,fetchImpl,canStartSource){
 const now=new Date(source.checkedAt),first=local.format(now),last=addDays(first,6)>through?through:addDays(first,6);
 const route=norwegianWinterRoute(id,now);
 if(!route||source.url!==website||first<from||first>through||!canStartSource())throw Error("Klepp programme edition changed");
 const parsed=route.parse(await fetchNordicSource(website,{fetchImpl}),source,id),generic=parsed.hours[0];
 const all=[],seen=new Set();let complete=false;
 for(let page=1;page<=8;page++){
  const rows=parseKleppTicketPage158(await readTicketPage(page,fetchImpl,canStartSource),generic);
  for(const row of rows){if(seen.has(row.eventId))throw Error("Klepp pagination duplicated event");seen.add(row.eventId);if(row.date>=first&&row.date<=last)all.push(row);}
  if(rows.at(-1).date>last){complete=true;break;}
 }
 if(!complete)throw Error("Klepp ticket calendar incomplete");
 const hour=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now),minute=minutes(hour);
 const ticketSource={url:kleppTicketUrl158,checkedAt:source.checkedAt};
 return {hours:[...parsed.hours,...makeGroups(all.filter(r=>r.date!==first||r.start>=minute),ticketSource)],exceptions:parsed.exceptions,hoursSupplement:ticketSource};
}
export function norwegianKleppTicket158Route(f,now){
 if(f.id!==id||+now<Date.parse(checkedAt)||local.format(now)>through)return;
 return {id,url:key=>key===id?website:undefined,extraUrl:kleppTicketUrl158,through,matches:(f)=>matchKlepp(f,now),
  collectTimetable:(s,fetchImpl,ctx)=>collectKleppTickets158(s,fetchImpl,ctx.canStartSource),
  applyAccess(s,parsed){s.sources.booking=parsed.hoursSupplement;}};
}
export function applyKleppTickets158Receipt(candidate,reviewedSeed,time){
 const now=new Date(time),age=+now-Date.parse(checkedAt);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000)return false;
 const f=candidate.facilities.find(f=>f.id===id),seed=reviewedSeed.facilities.find(f=>f.id===id);
 if(!matchKlepp(f,now)||!matchKlepp(seed,now))return false;
 const s=f.sections[0];
 if(!s.hours.length||s.hours.some(slotOwned)||Date.parse(s.sources.hours.checkedAt)>Date.parse(checkedAt))return false;
 const main={url:website,checkedAt},book={url:kleppTicketUrl158,checkedAt};
 s.hours=[...s.hours.map(g=>({...g,source:main})),...reviewedKleppSlots158()];
 s.sources={...s.sources,hours:main,hoursSupplement:book,booking:book};
 return true;
}
