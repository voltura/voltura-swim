import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {weekday} from "../src/availability.ts";
import {sandvikenVenue,sandvikenSources,skuretId} from "./norwegian-sandviken-sjobad124.mjs";
const url=sandvikenSources.shared.url,through="2027-01-31",from="2027-01-02";
const checkedAt="2027-01-02T13:09:01.466Z";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const days=["mandag","tirsdag","onsdag","torsdag","fredag","lørdag","søndag"];
const label="Skuret – bestilt fellesbadstue";
const commonNote="Separat fellesbadstue i Skuret. Oppført med ledig plass ved siste kontroll, ikkje garanti for at ledige billettar framleis finst. Bestill på førehand; gjeld ikkje sjøbadets opningstid eller privat badstue.";
const notes={shared:"Felles sauna – individuell plass, bestill på førehand.",aufguss:"Felles sauna med Aufguss, pust og myk bevegelse – individuell plass, bestill på førehand."};
const normal=v=>v.replace(/\s+/gu," ").trim();
const clock=v=>Number(v.slice(0,2))*60+Number(v.slice(3));
const dateValid=s=>/^2027-01-\d\d$/u.test(s)&&s>=from&&s<=through&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
const eventId=/^\d{1,8}$/u;
export function parseSkuretCards158(html,at){
 const $=load(html);const now=new Date(at),today=local.format(now);
 if(today<from||today>through||$("title").length!==1||normal($("title").text())!=="Skuret Sauna - felles booking | AdO arena"||
 $("h1").length!==1||normal($("h1").text())!=="Skuret Sauna - Felles booking")throw Error("Skuret public page identity changed");
 const text=normal($("body").text());
 if(!text.includes("Skuret Sauna på Sandviken Sjøbad, Elsesro")||!text.includes("Antall personer i badstuen er maks 8")||!text.includes("Oversikt over dag og tid finner du nedenfor"))throw Error("Skuret shared sauna scope changed");
 const cardRows=$(".bg-white.flex-row.txt-medium.radius-3").filter((_,e)=>$(e).find("h3").length);
 if(!cardRows.length||cardRows.length>24)throw Error("Skuret advertised course cards missing or excessive");
 const entries=[],seen=new Set();
 for(const node of cardRows.toArray()){
  const c=$(node),h=c.find("h3"),p=c.children("div").first().children("p"),a=c.find("a[href]");
  const m=/^(MANDAG|TIRSDAG|ONSDAG|TORSDAG|FREDAG|LØRDAG|SØNDAG) ((?:[01]\d|2[0-3])\.[0-5]\d)-((?:[01]\d|2[0-3])\.[0-5]\d)$/u.exec(normal(h.text()));
  const d=/^(\d{2})\. jan\.$/u.exec(normal(p.first().text()));
  const descr=p.length===2?normal(p.last().text()):"";
  if(h.length!==1||!m||p.length<1||p.length>2||!d||a.length!==1||c.closest("[hidden],[inert],[aria-hidden=true i],template").length||
   descr&&descr!=="Felles sauna m/Aufguss, pust & myk bevegelse")throw Error("Skuret date card changed");
  const date="2027-01-"+d[1],start=clock(m[2]),end=clock(m[3]),kind=descr?"aufguss":"shared";
  if(!dateValid(date)||days[weekday(date)]!==m[1].toLowerCase()||end-start!==(kind==="shared"?60:90))throw Error("Skuret date or duration changed");
  const state=normal(a.text()),link=new URL(a.attr("href"),url);
  const event=link.href.startsWith(url)&&eventId.test(link.pathname.slice(new URL(url).pathname.length,-1))&&link.pathname.endsWith("/")&&!link.search&&!link.hash?link.pathname.slice(new URL(url).pathname.length,-1):null;
  if(state!=="Velg"||!event||seen.has(event))throw Error("Skuret event link changed");
  seen.add(event);
  if(date<today)continue;
  const time=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(now);
  if(date===today&&start<clock(time))continue;
  entries.push({date,start,end,kind,event,link:link.href});
 }
 return entries;
}
export function parseSkuretCapacity158(text,kind){
 const body=normal(text),m=/\bKun (\d{1,2}) plass(?:er)? igjen\./u.exec(body);
 if(!body.startsWith("Bestill billetter ")||!m||+m[1]>8)throw Error("Skuret public capacity response changed");
 const product=kind==="aufguss"?/Felles sauna m\/Aufguss 249,-/u:/Felles sauna 149,-/u;
 if(!product.test(body))throw Error("Skuret public ticket product changed");
 return +m[1]>0;
}
function eventProof(e,text){
 const fmt=n=>String(Math.floor(n/60)).padStart(2,"0")+"."+String(n%60).padStart(2,"0");
 const day=days[weekday(e.date)];
 return normal(text).includes(day[0].toUpperCase()+day.slice(1)+" kl. "+fmt(e.start)+" - "+fmt(e.end))&&normal(text).includes(e.date.slice(8)+". jan.")&&normal(text).includes("Sandviken Sjøbad");
}
export async function readSkuret158(entries,{canStartSource=()=>true,sourceDeadline=Infinity}={}){
 if(!Array.isArray(entries)||!entries.length||entries.length>24||entries.some(e=>!eventId.test(e.event)||e.link!==url+e.event+"/"||!dateValid(e.date)||!notes[e.kind]))throw Error("Unexpected Skuret public event edition");
 const budget=()=>{const left=sourceDeadline-performance.now();if(!canStartSource()||left<1000)throw Error("Skuret source budget exhausted");return Math.min(12000,left);};
 const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:budget()});
 try{
  const page=await browser.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"}),rows=[];
  await page.route("**/*",route=>{
   const req=route.request(),u=new URL(req.url()),method=req.method();
   if(u.origin==="https://adoarena.no"&&method==="POST")return u.pathname==="/booking/order-form/"?route.continue():route.abort();
   // Only the normal public form is opened. No input, quantity, registration
   // or payment control is clicked and no raw response is persisted.
   return route.continue();
  });
  for(const entry of entries){
   const doc=await page.goto(entry.link,{waitUntil:"domcontentloaded",timeout:budget()});
   if(!doc?.ok()||doc.url()!==entry.link||await page.title()!=="Skuret Sauna - felles booking | AdO arena")throw Error("Skuret direct event identity changed");
   if(await page.locator("h1").count()!==1||normal(await page.locator("h1").innerText())!=="Meld deg på Skuret Sauna - Felles booking"||!eventProof(entry,await page.locator("body").innerText()))throw Error("Skuret direct event details changed");
   let frame=page.frames().find(f=>f.url()==="https://adoarena.no/booking/order-form/");
   const stop=performance.now()+budget();
   while(!frame&&performance.now()<stop){await page.waitForTimeout(100);frame=page.frames().find(f=>f.url()==="https://adoarena.no/booking/order-form/");}
   if(!frame)throw Error("Skuret public booking form unavailable");
   await frame.getByText("Bestill billetter",{exact:true}).waitFor({state:"visible",timeout:budget()});
   await frame.getByText(/^Kun \d{1,2} plass(?:er)? igjen\.$/u).waitFor({state:"visible",timeout:budget()});
   const available=parseSkuretCapacity158(await frame.locator("body").innerText(),entry.kind);
   rows.push({...entry,available});
  }
  return rows;
 }finally{await browser.close();}
}
function groups(rows,source){
 const by=new Map();
 for(const r of rows){if(!r.available)continue;if(!dateValid(r.date)||!notes[r.kind])throw Error("Invalid Skuret date evidence");
  const slots=by.get(r.date)??[];slots.push({start:r.start,end:r.end,restricted:true,publicBookable:true,note:notes[r.kind]});by.set(r.date,slots);}
 return [...by].sort(([a],[b])=>a.localeCompare(b)).map(([date,slots])=>{
  slots.sort((a,b)=>a.start-b.start);
  if(slots.some((s,i)=>i&&slots[i-1].end>s.start))throw Error("Skuret overlapping public sauna events");
  const week=Array.from({length:7},()=>null);week[weekday(date)]=slots;
  return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,source,notes:[commonNote],week};
 });
}
// Native shared list SHA 531d86866f678642e86f333bca58fea6b5094966b97bb82185011cb36f847e5e;
// all six exact direct event pages rendered public same-origin order form:
// 8 places each at 13:08:54–13:09:01 UTC, product price 149/249 NOK.
// Normalized visible shared form SHA d69d2ccdf51e36f9619a741774b64552ce9b8e5f421a1b42bcadd5e8c6860ad4;
// Aufguss form SHA 88c40a698a95f20c1b67bdc8de19fdb3de1c06acdd18e94cf4af0125698590ce.
const receipt=[["2027-01-05",990,1050,"shared","2906"],["2027-01-05",1065,1155,"aufguss","2908"],["2027-01-08",1050,1110,"shared","2798"],["2027-01-12",990,1050,"shared","2907"],["2027-01-12",1065,1155,"aufguss","2909"],["2027-01-23",720,780,"shared","2800"]];
export function reviewedSkuretSlots158(){return groups(receipt.map(([date,start,end,kind,event])=>({date,start,end,kind,event,available:true})),{url,checkedAt});}
function own(s,now){
 if(s.id!==skuretId||s.website!==url||s.reservationOnly!==true||s.closure||s.nonPublicAccess&&s.nonPublicAccess!=="bookingRequired"||s.holidays.length||s.exceptions.length||s.notices.length||s.statusRequired||s.outdoorStatusRequired||s.sources.hoursSupplement||s.sources.specialHours)return false;
 const source=s.sources.hours;
 if(source?.url!==url)return false;
 if(!s.hours.length&&!source.checkedAt&&!s.sources.booking)return true;
 return s.nonPublicAccess==="bookingRequired"&&same(s.sources.booking,source)&&Number.isFinite(Date.parse(source.checkedAt))&&Date.parse(source.checkedAt)<=+now&&
 s.hours.every(g=>g.kind==="swim"&&g.label===label&&g.facilityOnly===true&&g.bookingSlots===true&&dateValid(g.validFrom)&&g.validFrom===g.validTo&&same(g.source,source)&&same(g.notes,[commonNote])&&
 g.week.length===7&&g.week.every((d,i)=>i===weekday(g.validFrom)?Array.isArray(d)&&d.length&&d.every((slot,j)=>slot.restricted===true&&slot.publicBookable===true&&Object.values(notes).includes(slot.note)&&(!j||d[j-1].end<=slot.start)):d===null));
}
export function skuretHoursDue158(f,at){
 const now=new Date(at);
 return sandvikenVenue("no",f)&&+now>=Date.parse(checkedAt)&&local.format(now)<=through&&own(f.sections[1],now);
}
export function planSkuretHours158(f,at,plan){if(skuretHoursDue158(f,at))plan(skuretId,"hours","skuret-shared",url,undefined,through);}
export async function refreshSkuretHours158(f,html,at,ctx){
 if(!skuretHoursDue158(f,at))return false;
 const s=f.sections[1],age=Date.parse(at)-Date.parse(s.sources.hours.checkedAt);
 if(Number.isFinite(age)&&age<2.5*3600000)return false;
 const entries=parseSkuretCards158(html,at);
 if(!entries.length||!ctx.canStartSource())return false;
 const rows=await ctx.norwegianBrowser(url,"skuret","GET",{entries,canStartSource:ctx.canStartSource,sourceDeadline:ctx.sourceDeadline});
 if(!Array.isArray(rows)||rows.length!==entries.length||rows.some((r,i)=>typeof r.available!=="boolean"||!same(Object.fromEntries(Object.entries(r).filter(([k])=>k!=="available")),entries[i])))throw Error("Skuret public form edition incomplete");
 const source={url,checkedAt:at},hours=groups(rows,source);
 if(!hours.length)return false;
 s.hours=hours;s.nonPublicAccess="bookingRequired";s.sources.hours=source;s.sources.booking=source;
 return true;
}
export function applySkuretHours158Receipt(candidate,reviewedSeed,at){
 const age=Date.parse(at)-Date.parse(checkedAt);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000)return false;
 const f=candidate.facilities.find(f=>f.id==="no-sandviken-sjobad"),seed=reviewedSeed.facilities.find(f=>f.id==="no-sandviken-sjobad");
 if(!skuretHoursDue158(f,at)||!skuretHoursDue158(seed,at))return false;
 const s=f.sections[1];if(s.hours.length||s.sources.hours.checkedAt)return false;
 const source={url,checkedAt};
 s.hours=reviewedSkuretSlots158();s.nonPublicAccess="bookingRequired";s.sources.hours=source;s.sources.booking=source;
 return true;
}
