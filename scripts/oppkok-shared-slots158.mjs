import {createHash} from "node:crypto";
import {isDeepStrictEqual as same} from "node:util";
import {addDays,weekday} from "../src/availability.ts";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {oppkokRoute,oppkokDirectory,oppkokSharedProgramme158} from "./oppkok-sauna-hours.mjs";
const from="2027-01-02",through="2027-01-31",checkedAt="2027-01-02T13:15:34.851Z";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dateValid=d=>/^2027-01-\d\d$/u.test(d)&&d>=from&&d<=through&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const opts=[
 {id:"no-oppkok-drammen",slug:"drammen",name:"Drammen",location:[59.7305044,10.2347305],max:6,linkHash:"9634e075f46af51982c474300b97d7772985f6a795b6a917910dc5c1758188cc"},
 {id:"no-oppkok-padelsenteret",slug:"padelsenteret",name:"Padelsenteret",location:[62.760115,7.268043],max:4,linkHash:"8f7cd0bac5ea816dd9f505448878670674fbe75f7bc0543773cb9d6c6d5826e0"}
];
for(const r of opts)r.url=oppkokDirectory+"badstuer/"+r.slug;
export const oppkokShared158Urls=opts.map(x=>x.url);
const label="Fellesbadstue – individuell bestilling";
const note="Individuell plass i 90 minutters fellesbadstue. Ledig ved siste kildekontroll; bestill og bekreft direkte. Gjeld ikkje privat leie av heile badstua.";
const minutes=s=>Number(s.slice(0,2))*60+Number(s.slice(3));
const normal=s=>s.replace(/\s+/gu," ").trim();
const linkHash=s=>createHash("sha256").update(s).digest("hex");
export function parseOppkokSharedRows158(r,date,rows,base){
 if(!r||!dateValid(date)||!Array.isArray(rows)||rows.length>15||linkHash(base)!==r.linkHash)throw Error("OPPKOK shared product or date changed");
 const starts=[];
 for(const a of rows){
  const m=/^Book kl\. ((?:[01]\d|2[0-3]):[0-5]\d) — (\d{1,2}) plass(?:er)? ledig$/u.exec(a.label??"");
  const t=/^((?:[01]\d|2[0-3]):[0-5]\d)–((?:[01]\d|2[0-3]):[0-5]\d) (\d{1,2}) plass(?:er)? ledig$/u.exec(normal(a.text??""));
  if(!m||!t||m[1]!==t[1]||m[2]!==t[3]||+m[2]<1||+m[2]>r.max||a.href!==base+"/"+date+"/"+m[1]||
   minutes(t[2])-minutes(t[1])!==90||minutes(t[1])<360||minutes(t[2])>1380)throw Error("OPPKOK shared capacity or time changed");
  starts.push(minutes(t[1]));
 }
 if(starts.some((x,i)=>i&&starts[i-1]+90>x))throw Error("OPPKOK shared dates overlap");
 return starts;
}
function groups(rows,source){
 return rows.filter(x=>x.starts.length).map(({date,starts})=>{
  const week=Array.from({length:7},()=>null);
  week[weekday(date)]=starts.map(start=>({start,end:start+90,restricted:true,publicBookable:true,note}));
  return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,source,notes:[note],week};
 });
}
const all=Array.from({length:11},(_,i)=>360+90*i);
// Native visible positive shared link/time receipts, Jan2–8, checked 13:13:29–34 UTC.
// Drammen hashes (date order): ad4c36e..., fb9ba5e..., 52f423b...,
// c6cfbf2..., 4335ee7..., d791fce..., 912249d...; Padelsenteret:
// 32031d5..., d7c8bfa..., 142916e..., 7477f2e..., 2def9cf..., 6de8221..., 679f380...
export function reviewedOppkokShared158(r){
 const a=r.slug==="drammen"?[[900,1080,1170,1260],all.filter(x=>x!==630),all,all.filter(x=>x!==900),all,all.filter(x=>x!==900),all.filter(x=>x!==900)]:[[900,990,1080,1260],all,all,all,all,all,all];
 return groups(a.map((starts,i)=>({date:addDays(from,i),starts})),{url:r.url,checkedAt});
}
function isOwn(g){
 return g.kind==="swim"&&g.label===label&&g.facilityOnly===true&&g.bookingSlots===true&&g.validFrom===g.validTo&&dateValid(g.validFrom)&&same(g.notes,[note])&&
 g.week.length===7&&g.week.every((d,i)=>i===weekday(g.validFrom)?Array.isArray(d)&&d.length&&d.every((s,j)=>s.publicBookable===true&&s.restricted===true&&s.note===note&&s.start>=360&&s.end<=1380&&s.end-s.start===90&&(!j||d[j-1].end<=s.start)):d===null);
}
function strip(f){
 const copy=structuredClone(f),s=copy.sections[0];s.hours=s.hours.filter(g=>!isOwn(g));
 if(s.sources.booking?.url===s.website)delete s.sources.booking;
 return copy;
}
function matches(r,f,now){
 const s=f?.sections?.[0];
 return f?.id===r.id&&f.operator==="OPPKOK"&&f.directory===r.url&&f.sections.length===1&&s.address==null&&same(s.location,r.location)&&
 (!s.sources.booking||s.sources.booking.url===r.url)&&!s.hours.filter(isOwn).some(g=>g.source?.url!==r.url||!Number.isFinite(Date.parse(g.source.checkedAt))||Date.parse(g.source.checkedAt)>+now)&&!!oppkokRoute(strip(f),strip(f).sections[0],now);
}
export async function readOppkokShared158(url,{first,last,canStartSource=()=>true,sourceDeadline=Infinity}={}){
 const r=opts.find(x=>x.url===url);if(!r||!dateValid(first)||!dateValid(last)||first>last||last>addDays(first,6))throw Error("Unexpected OPPKOK date edition");
 const budget=()=>{const left=sourceDeadline-performance.now();if(!canStartSource()||left<1000)throw Error("OPPKOK budget exhausted");return Math.min(12000,left);};
 const {chromium}=await import("playwright"),browser=await chromium.launch({headless:true,timeout:budget()});
 try{
  const p=await browser.newPage({locale:"nb-NO",timezoneId:"Europe/Oslo",serviceWorkers:"block"}),canonical=url.replace("www.","");
  await p.route("**/*",route=>{
   const q=route.request(),u=new URL(q.url()),method=q.method();
   if(q.resourceType()==="document"&&q.frame()===p.mainFrame())return [url,canonical].includes(q.url())&&method==="GET"?route.continue():route.abort();
   // Normal calendar date selection only. No ticket links are visited and
   // no booking, payment or registration control is clicked.
   if(["https://oppkokbadstue.no","https://www.oppkokbadstue.no"].includes(u.origin)&&method==="POST")return u.pathname.startsWith("/_serverFn/")?route.continue():route.abort();
   return route.continue();
  });
  const doc=await p.goto(url,{waitUntil:"domcontentloaded",timeout:budget()});
  if(!doc?.ok()||![url,canonical].includes(p.url())||await p.title()!==r.name+" — OPPKOK Badstue")throw Error("OPPKOK shared page identity changed");
  const links=await p.locator("main a[href]").evaluateAll(as=>as.filter(a=>a.innerText.trim()==="Fellesbadstue").map(a=>a.href));
  if(links.length!==2||new Set(links).size!==1||linkHash(links[0])!==r.linkHash)throw Error("OPPKOK public shared link changed");
  const panel=p.locator("main section").filter({hasText:"Sanntid fra Periode"});
  if(await panel.count()!==1||await panel.getByRole("button",{name:"Fellesbadstue",exact:true}).getAttribute("aria-pressed")!=="true")throw Error("OPPKOK shared mode not active");
  const rows=[];
  for(let date=first;date<=last;date=addDays(date,1)){
   const d=new Intl.DateTimeFormat("nb-NO",{timeZone:"Europe/Oslo",weekday:"long",day:"numeric",month:"long"}).format(new Date(date+"T12:00:00Z"));
   const button=panel.getByRole("button",{name:d,exact:true});
   if(await button.count()!==1)throw Error("OPPKOK date selector changed");
   if(await button.getAttribute("aria-pressed")!=="true")await button.click({timeout:budget()});
   await p.waitForFunction(({date})=>{const s=[...document.querySelectorAll("main section")].find(x=>x.innerText.toLowerCase().includes("sanntid fra periode")&&x.innerText.toLowerCase().includes("ledige tider"));if(!s)return false;const a=[...s.querySelectorAll("a[href]")].filter(x=>/Book kl\./.test(x.getAttribute("aria-label")||""));return a.length&&a.every(x=>x.href.includes("/"+date+"/"))||!a.length&&/Ingen ledige tider|Ingen ledige økter/i.test(s.innerText);},{date},{timeout:budget()});
   if(await button.getAttribute("aria-pressed")!=="true")throw Error("OPPKOK active date changed");
   const items=await panel.locator("a[href]").evaluateAll(as=>as.filter(a=>/Book kl\./.test(a.getAttribute("aria-label")||"")).map(a=>({label:a.getAttribute("aria-label"),text:a.innerText,href:a.href})));
   rows.push({date,starts:parseOppkokSharedRows158(r,date,items,links[0])});
  }
  return rows;
 }finally{await browser.close();}
}
export function oppkokShared158Route(f,now){
 const r=opts.find(x=>x.id===f.id);
 if(!r||+now<Date.parse(checkedAt)||local.format(now)>through||!matches(r,f,now))return;
 return {id:r.id,url:id=>id===r.id?r.url:undefined,extraUrl:oppkokDirectory,through,matches:f=>matches(r,f,now),
  async collectTimetable(source,fetchImpl,ctx){
   const f0=strip(f),rt=oppkokRoute(f0,f0.sections[0],now);
   if(!ctx.canStartSource())throw Error("OPPKOK budget exhausted");
   const [html,extra]=await Promise.all([fetchNordicSource(r.url,{fetchImpl}),fetchNordicSource(oppkokDirectory,{fetchImpl})]);
   const generic=rt.parse(html,source,r.id,extra),first=local.format(new Date(source.checkedAt)),last=addDays(first,6)>through?through:addDays(first,6);
   const rows=await ctx.norwegianBrowser(r.url,"oppkok-shared","GET",{first,last,canStartSource:ctx.canStartSource,sourceDeadline:ctx.sourceDeadline});
   const expected=Math.round((Date.parse(last)-Date.parse(first))/86400000)+1;
   if(!Array.isArray(rows)||rows.length!==expected||rows.some((x,i)=>x.date!==addDays(first,i)||!Array.isArray(x.starts)||x.starts.some((s,j)=>!Number.isInteger(s)||s<360||s+90>1380||j&&x.starts[j-1]+90>s)))throw Error("OPPKOK incomplete public shared calendar");
   const minute=minutes(new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Oslo",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(source.checkedAt)));
   return {...generic,hours:[...generic.hours,...groups(rows.map(x=>x.date===first?{...x,starts:x.starts.filter(s=>s>=minute)}:x),source)]};
  },applyAccess(s,parsed){s.nonPublicAccess="bookingRequired";s.sources.booking=parsed.hours[0].source;}};
}
export function applyOppkokShared158Receipt(candidate,reviewedSeed,at){
 const now=new Date(at),age=+now-Date.parse(checkedAt);
 if(candidate.market!=="no"||reviewedSeed?.market!=="no"||!Number.isFinite(age)||age<0||age>3*3600000)return false;
 let changed=false;
 for(const r of opts){const f=candidate.facilities.find(x=>x.id===r.id),seed=reviewedSeed.facilities.find(x=>x.id===r.id);
  if(!matches(r,f,now)||!matches(r,seed,now))continue;
  const s=f.sections[0];if(s.hours.some(isOwn)||Date.parse(s.sources.hours.checkedAt)>Date.parse(checkedAt))continue;
  const source={url:r.url,checkedAt},p=oppkokSharedProgramme158(source);
  s.hours=[...p.hours,...reviewedOppkokShared158(r)];s.exceptions=p.exceptions;s.nonPublicAccess="bookingRequired";
  s.sources={...s.sources,hours:source,hoursSupplement:p.hoursSupplement,booking:source};changed=true;
 }
 return changed;
}
export {opts as oppkokShared158Specs};
