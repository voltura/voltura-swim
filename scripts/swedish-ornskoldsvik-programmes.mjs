import { load } from "cheerio";
import { addDays } from "../src/availability.ts";
import { fetchSourceResponse, readSourceResponse } from "./source-response.mjs";

const origin = "https://ornskoldsvik.ibgo.se";
const homepage = origin + "/";
const roster = origin + "/APIBooking/SearchBookableFacilityObjects";
const calendar = origin + "/BookingAPI/GetBookingsForSchedule";
export const ornskoldsvikProgrammeSource = origin + "/#/Booking/Search";
const municipalPage = "https://www.ornskoldsvik.se/fritid-och-kultur/idrott-och-motion/bada-och-simma";

const entries = [
  ["bredbyns-simhall", { venue: "Bredbyns simhall", address: "Köpmangatan 68", object: "Bredbyn Simhall", organiser: "Bredbyns Gymnastikklubb" }],
  ["kopmanholmens-simhall", { venue: "Köpmanholmens simhall", address: "Hummelviksvägen 8C", object: "Köpmanholmen Simhall", organiser: "PRO Köpmanholmen" }],
];
const rules = new Map(entries);
if (rules.size !== entries.length) throw new Error("Duplicate Örnsköldsvik programme target");

const normal = value => value.normalize("NFC").replace(/\s+/gu," ").trim();
const date = /^\d{4}-\d{2}-\d{2}$/u;
const datetime = /^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/u;

function destination(f,s) {
  const r=rules.get(s.id);
  return r && f.id===s.id && f.name===r.venue && f.operator==="Örnsköldsviks kommun" &&
    f.municipalityCode==="2284" && s.name===r.venue && s.address===r.address &&
    s.website===municipalPage && s.environment==="indoor" && !s.reservationOnly ? r : undefined;
}
export function ornskoldsvikProgrammeRoute(f,s) {
  return destination(f,s) ? {url:ornskoldsvikProgrammeSource,keys:["classes"]} : undefined;
}

// Only the explicitly public facility roster and calendar lookup are made.
// POST is the site's read-only search operation; no sign-in, booking, cart,
// user or payment endpoints are called. A fresh anonymous session cookie
// is used in memory for the same official origin and immediately discarded.
export async function readOrnskoldsvikProgrammes(today,stamp,request=fetch) {
  if(!date.test(today)||!Number.isFinite(Date.parse(stamp)))throw new Error("Invalid programme review date");
  const through=addDays(today,42);
  const headers={"User-Agent":"VolturaSwim/1.0 (+https://swim.voltura.se)"};
  const get=await fetchSourceResponse(homepage,{headers,signal:AbortSignal.timeout(10_000)},request);
  const cookies=get.headers.getSetCookie().filter(v=>v.startsWith("IBGO_Release="));
  const cookie=cookies.length===1?cookies[0].split(";",1)[0]:undefined;
  const valid=get.ok&&get.url===homepage&&/^text\/html\b/i.test(get.headers.get("content-type")??"")&&
    cookie&&cookie.length<2100&&/^IBGO_Release=[A-Za-z0-9._~+/=%-]+$/u.test(cookie);
  await get.body?.cancel();
  if(!valid)throw new Error("Unable to open the anonymous municipal booking calendar");
  const post=async(url,payload)=>{
    const response=await fetchSourceResponse(url,{method:"POST",headers:{...headers,
      "Content-Type":"application/json","X-Requested-With":"XMLHttpRequest",Origin:origin,Referer:homepage,Cookie:cookie},
      body:JSON.stringify(payload),signal:AbortSignal.timeout(10_000)},request);
    if(!response.ok||response.url!==url||!/^application\/json\b/i.test(response.headers.get("content-type")??"")){
      await response.body?.cancel();
      throw new Error("Municipal calendar lookup is unavailable");
    }
    // JSON responses are bounded by the same source response limit; the
    // source diagnostics do not persist POST bodies or private fields.
    return readSourceResponse(response,"json");
  };
  const inventory=await post(roster,{facilityObjectSearchType:0,searchText:"simhall",activityTypes:[],facilityObjectTypes:[],
    districts:[],facilityObjects:[],propertyFilters:[],filterAvailableTimes:false,isOvernight:false,
    filterSubscriptions:false,dateFrom:null,dateTo:null,timeFrom:null,timeTo:null,lengthOfBookingValue:0,weekdays:Array(7).fill(false)});
  const resources=reviewedPoolObjects(inventory);
  const data=await post(calendar,{resources:[...resources.values()],start:today+"T00:00:00.000Z",
    end:through+"T23:59:59.999Z",timestamp:stamp,isPublic:true});
  return reviewedProgrammeEvents(data,resources,today,through);
}

export function reviewedPoolObjects(inventory) {
  if(!Array.isArray(inventory)||!inventory.length||inventory.length>200)throw new Error("Unknown municipal pool inventory");
  const out=new Map();
  for(const [id,r] of rules){
    const matches=inventory.filter(v=>v?.FacilityObjectName===r.object);
    const v=matches[0];
    if(matches.length!==1||v.FacilityName!=="Simhallar"||v.FacilityObjectTypeName!=="Bassäng"||
       !Number.isSafeInteger(v.FacilityObjectId)||v.FacilityObjectId<=0)throw new Error("Unknown municipal pool identity");
    out.set(id,v.FacilityObjectId);
  }
  if(new Set(out.values()).size!==out.size)throw new Error("Duplicate municipal pool identity");
  return out;
}

export function reviewedProgrammeEvents(data,resources,today,through) {
  if(!data||!Array.isArray(data.events)||data.events.length>2000||
    !Number.isInteger(data.workDayStartHour)||!Number.isInteger(data.workDayEndHour)||
    !date.test(today)||!date.test(through)||today>through)throw new Error("Unknown municipal booking calendar");
  const pool=new Map([...resources].map(([id,value])=>[String(value),id]));
  if(pool.size!==rules.size||[...rules.keys()].some(id=>!resources.has(id)))throw new Error("Incomplete municipal programme scope");
  const dates=new Map([...rules.keys()].map(id=>[id,new Set()]));
  for(const event of data.events){
    const id=pool.get(String(event?.facilityObjectId));
    if(!id||!datetime.test(event.start??"")||!datetime.test(event.end??"")||event.start>=event.end||
       typeof event.status!=="string"||typeof event.type!=="string")throw new Error("Unknown municipal schedule row");
    if(event.status!=="booked"||event.type!=="normal"||event.recurring!=="recurring"||
       typeof event.description!=="string"||event.description.length>5000)continue;
    const day=event.start.slice(0,10);
    if(day<today||day>through)continue;
    // The exact named club AND booked activity must both occur in the same
    // public appointment. Strip markup; do not retain unrelated identities.
    const $=load(event.description);
    $("script,style,template,[hidden],[inert],[aria-hidden=true i],s,del,strike").remove();
    $("[style]").filter((_,e)=>/(?:^|;)\s*(?:display\s*:\s*none|visibility\s*:\s*hidden|text-decoration(?:-line)?\s*:[^;]*\bline-through)\b/iu.test($(e).attr("style"))).remove();
    $("p,div,br,span,li,h1,h2,h3,b,strong,dt,dd").each((_,node)=>$(node).before("\n").after("\n"));
    const lines=$("body").text().split("\n").map(normal).filter(Boolean);
    const r=rules.get(id);
    if(lines.filter(x=>x===r.organiser).length===1&&lines.filter(x=>x==="Vattengymnastik").length===1)dates.get(id).add(day);
  }
  return new Map([...dates].flatMap(([id,days])=>{
    const list=[...days].sort();
    return list.length>=2?[[id,list.at(-1)]]:[];
  }));
}

const owned = value => value?.source?.url===ornskoldsvikProgrammeSource;
const valid=(value,today,stamp)=>owned(value)&&
  (value.available===null&&!value.validTo || value.available===true&&date.test(value.validTo??"")&&today<=value.validTo)&&
  Number.isFinite(Date.parse(value.source.checkedAt))&&Date.parse(value.source.checkedAt)<=Date.parse(stamp);

export async function refreshOrnskoldsvikProgrammes(facilities,previous,stamp,today,trySource,reader=readOrnskoldsvikProgrammes) {
  const targets=[];
  for(const f of facilities)for(const s of f.sections){
    const r=destination(f,s);
    if(!r)continue;
    const old=s.amenities?.classes;
    if(old?.available!==null&&old?.available!==undefined&&!owned(old))continue;
    const prior=previous.get(s.id);
    const oldPrior=prior&&destination(f,prior)?prior.amenities?.classes:undefined;
    const retained=[old,oldPrior].filter(v=>valid(v,today,stamp))
      .sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
    targets.push({s,r,retained});
  }
  if(!targets.length)return;
  const cached=targets.every(({retained})=>retained&&Date.parse(stamp)-Date.parse(retained.source.checkedAt)<23*3600000);
  const result=cached?undefined:await trySource(ornskoldsvikProgrammeSource,()=>reader(today,stamp));
  for(const {s,r,retained} of targets){
    const end=result?.get(s.id);
    s.amenities??={};
    if(end){
      s.amenities.classes={available:true,source:{url:ornskoldsvikProgrammeSource,checkedAt:stamp},validTo:end,
        guidance:r.organiser+" har återkommande bokade vattengymnastikpass i kommunens bokningsschema. Kontakta föreningen om deltagande, medlemskap och avgift; passen är inte allmänbad."};
    }else if(result!==undefined) {
      // A successful search without qualifying current programme evidence
      // remains unknown, not false. Remember the actual review timestamp
      // so seasonal absences need only one public read per day.
      s.amenities.classes={available:null,source:{url:ornskoldsvikProgrammeSource,checkedAt:stamp}};
    }else if(retained) {
      s.amenities.classes=retained;
    }else if(owned(s.amenities.classes)){
      // A failed search cannot renew an expired programme.
      s.amenities.classes={available:null};
    }
    if(owned(s.amenities.classes)&&s.amenities.classes.available===true){
      s.visit??={notes:[],links:[]};
      const link={title:"Kommunens bokningsschema – välj simhallen",url:ornskoldsvikProgrammeSource};
      if(!s.visit.links.some(item=>item.url===link.url))s.visit.links.push(link);
    }
  }
}
