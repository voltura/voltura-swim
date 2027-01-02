import {load} from "cheerio";
import {addDays,weekday} from "../src/availability.ts";
export const norefjellBookingItem="https://norefjellskiogspa.try.be/items/662266ace6ea4649b9047545/spainngang";
const root=new URL(norefjellBookingItem).origin;
const site="9bb625ea-deb5-4b69-b68f-19e5bb1fc1bd",product="662266ace6ea4649b9047545",room="662268be94a9bf7d870c0ec7";
const label="Forhåndsbestilt Spainngang (18+)";
const note="To timers voksenbillett til Velvære Spa, 18-årsgrense. Ledig ved siste kildekontroll; bestill og bekreft direkte. Ikke familiebadet Bøseter.";
export const booking157At="2027-01-02T12:43:13.251Z";
export const booking157Through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const dateRx=/^2027-01-\d\d$/u;
export function norefjellBookingUrl(first,last){
 if(!dateRx.test(first)||!dateRx.test(last)||first<"2027-01-02"||last>booking157Through||first>last||last>addDays(first,6))throw Error("Invalid Norefjell booking period");
 return root+"/shop/item-availability/sessions/"+site+"/"+product+"?"+new URLSearchParams({date_from:first,date_to:last,quantity:"1"});
}
export function verifyNorefjellBookingProduct(official,html){
 const o=load(official),$=load(html),normal=v=>v.replace(/\s+/gu," ").trim();
 const hidden="[hidden],[inert],[disabled],[aria-hidden=true i],[aria-disabled=true i],template";
 const links=o("a[href]").toArray().filter(a=>!o(a).closest(hidden).length&&o(a).attr("href")===norefjellBookingItem&&/book (spa)?inngang/iu.test(normal(o(a).text())));
 const productSite=$("[data-site-id]").toArray().filter(e=>$(e).attr("data-site-id")===site);
 $("script,style,noscript,svg,template,[hidden]").remove();
 const t=normal($("body").text());
 if(!links.length||$("title").text().trim()!=="Spainngang · Norefjell Ski & Spa"||$("h1").length!==1||normal($("h1").text())!=="Spainngang"||
 !productSite.length||!t.includes("Lasts 2 hours")||!t.includes("18 års aldersgrense i Velvære spa")||!t.includes("Access to Velvære Spa is restricted to guests aged 18 and over"))
  throw Error("Norefjell adult Spainngang product changed");
}
export function parseNorefjellSessions(result,first,last,checkedAt){
 norefjellBookingUrl(first,last);
 if(!Array.isArray(result?.data)||!result.data.length||result.data.length>70||local.format(new Date(checkedAt))!==first)throw Error("Norefjell inventory edition changed");
 const ids=new Set(),times=new Set(),dates=new Set(),accepted=[];
 for(const x of result.data){
  const m=/^(2027-01-\d\d)T(\d\d):(\d\d):00\+01:00$/u.exec(x?.start_time??""),e=/^(2027-01-\d\d)T(\d\d):(\d\d):00\+01:00$/u.exec(x?.end_time??"");
  if(!m||!e||m[1]!==e[1]||m[1]<first||m[1]>last||+m[2]>23||+e[2]>23||+m[3]>59||+e[3]>59||
   !/^[a-f0-9]{24}$/u.test(x.id??"")||ids.has(x.id)||times.has(x.start_time)||x.room_id!==room||x.room?.id!==room||x.room?.name!=="Wellness Spa"||
   x.duration!==120||Date.parse(x.end_time)-Date.parse(x.start_time)!==7200000||
   typeof x.is_valid!=="boolean"||typeof x.is_bookable!=="boolean"||!Number.isSafeInteger(x.quantity_available)||x.quantity_available<0||
   !Number.isSafeInteger(x.remaining_capacity)||x.remaining_capacity<0||x.quantity_available>x.remaining_capacity||x.currency!=="NOK"||!Number.isSafeInteger(x.price)||x.price<1)throw Error("Norefjell inventory contains unexpected occurrence");
  ids.add(x.id);times.add(x.start_time);dates.add(m[1]);
  // Only still-future positive bookable slots; never publish sold-out rows.
  if(x.is_valid&&x.is_bookable&&x.quantity_available>0&&Date.parse(x.start_time)>=Date.parse(checkedAt))accepted.push([m[1],+m[2]*60+ +m[3]]);
 }
 for(let date=first;date<=last;date=addDays(date,1))if(!dates.has(date))throw Error("Norefjell booking response has an omitted dated inventory");
 return groups(accepted,checkedAt);
}
function groups(starts,checkedAt){
 const by=new Map();for(const [date,start] of starts){const rows=by.get(date)??[];rows.push({start,end:start+120,restricted:true,publicBookable:true,note});by.set(date,rows);}
 return [...by].sort(([a],[b])=>a.localeCompare(b)).map(([date,rows])=>{rows.sort((a,b)=>a.start-b.start);
  if(rows.some((x,i)=>i&&rows[i-1].end>x.start))throw Error("Norefjell overlapping adult slots");const week=Array.from({length:7},()=>null);week[weekday(date)]=rows;
  return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,week,notes:[note],source:{url:norefjellBookingItem,checkedAt}};
 });
}
export function isNorefjellSlot157(g){
 return g.kind==="swim"&&g.label===label&&g.facilityOnly===true&&g.bookingSlots===true&&g.validFrom===g.validTo&&dateRx.test(g.validFrom)&&g.validFrom>= "2027-01-02"&&g.validFrom<=booking157Through&&
 g.source?.url===norefjellBookingItem&&Number.isFinite(Date.parse(g.source.checkedAt))&&Array.isArray(g.week)&&g.week.length===7&&g.week.every((d,i)=>i===weekday(g.validFrom)?Array.isArray(d)&&d.length&&d.every((s,j)=>s.restricted===true&&s.publicBookable===true&&s.end-s.start===120&&s.note===note&&(!j||d[j-1].end<=s.start)):d===null);
}
// Native receipt: product HTML sha256 1431042b...; exact 31-occurrence
// Jan2–8 JSON sha256 acf8ef1641a7702c46763faedcf69f774523274a60bf6d4502154fe2cb0da33d.
// Jan2 12–14 had already started; 16–18 and Jan8 14–16 were sold out.
export function reviewedNorefjellSlots157(){
 const starts=[["2027-01-02",[840,1080,1200]],["2027-01-03",[600,720,840,960,1080]],["2027-01-04",[720,840,960,1080]],["2027-01-05",[720,840,960,1080]],["2027-01-06",[720,840,960,1080]],["2027-01-07",[720,840,960,1080]],["2027-01-08",[720,960,1080,1200]]];
 return groups(starts.flatMap(([d,s])=>s.map(x=>[d,x])),booking157At);
}
export async function collectNorefjellSlots157(official,checkedAt,fetchImpl,canStartSource){
 const first=local.format(new Date(checkedAt)),last=addDays(first,6)>booking157Through?booking157Through:addDays(first,6);
 const url=norefjellBookingUrl(first,last);
 const get=async(u,type,max)=>{
  if(!canStartSource())throw Error("Norefjell booking budget exhausted");
  const r=await fetchImpl(u,{method:"GET",headers:{Accept:type},redirect:"error",credentials:"omit",signal:AbortSignal.timeout(8000)});
  if(r.status!==200||r.redirected||r.url!==u||!(r.headers.get("content-type")??"").toLowerCase().startsWith(type))throw Error("Norefjell booking source response changed");
  const reader=r.body?.getReader();if(!reader)throw Error("Missing Norefjell booking response");const chunks=[];let total=0;
  try{for(let next;!(next=await reader.read()).done;){total+=next.value.byteLength;if(total>max){await reader.cancel();throw Error("Norefjell booking response exceeds limit");}chunks.push(next.value);}}finally{reader.releaseLock();}
  return Buffer.concat(chunks,total).toString("utf8");
 };
 verifyNorefjellBookingProduct(official,await get(norefjellBookingItem,"text/html",512000));
 return parseNorefjellSessions(JSON.parse(await get(url,"application/json",100000)),first,last,checkedAt);
}
