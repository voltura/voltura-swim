import { isDeepStrictEqual as same } from "node:util";
import { trampoolinLapLabel } from "./trampoolin-sessions.mjs";

const sessionLabel="Familjesim";
const providers = [
  {no:120,id:"trampoolin-kungsholmstorg",name:"Trampoolin Kungsholmstorg",municipality:"Stockholm",code:"0180",
    address:"Södra Agnegatan 20",point:[59.328857,18.041306],site:"https://trampoolin.com/kungsholmstorg-kungsholmen/"},
  {no:49,id:"trampoolin-parkmollan",name:"Trampoolin Parkmöllan",municipality:"Malmö",code:"1280",
    address:"Barkgatan 24",point:[55.59356,13.01015],site:"https://trampoolin.com/malmo-friskis-svettis/"},
].map(v=>({...v,url:`https://trampoolin.on-courze.app/sv/schedule?facilities=${v.no}`}));
const clock=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Stockholm"});
const isDate=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/u.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
const isStamp=x=>typeof x==="string"&&Number.isFinite(Date.parse(x));
const mondayIndex=d=>(new Date(d+"T00:00:00Z").getUTCDay()+6)%7;
function destination(f,v) {
  if(!f||f.id!==v.id||f.name!==v.name||f.operator!=="Trampoolin"||f.municipality!==v.municipality||
    f.municipalityCode!==v.code||f.upcoming||f.sections?.length!==1)return;
  const s=f.sections[0];
  if(s.id!==v.id||s.name!==v.name||s.website!==v.site||s.sources.facts?.url!==v.site||
    s.address!==v.address||s.environment!=="indoor"||s.reservationOnly!==true||s.memberSwimming||
    s.location?.length!==2||!v.point.every((coordinate,i)=>coordinate===s.location[i])||
    !s.booking.some(link=>link.url===v.url))return;
  return s;
}
const isWindow=i=>i?.restricted===true&&i.publicBookable===true&&Number.isInteger(i.start)&&Number.isInteger(i.end)&&
  i.start>=0&&i.end<=1440&&i.end-i.start===60;
function owned(s,v) {
  const src=s?.sources.hours;
  if(src?.url!==v.url||!isStamp(src.checkedAt)||!s.hours.every(h=>h.kind==="swim"&&(h.label===sessionLabel||v.no===49&&h.label===trampoolinLapLabel)&&
    h.facilityOnly===true&&h.bookingSlots===true&&!h.poolLength&&!h.poolName&&!h.poolKind&&
    h.source?.url===src.url&&isStamp(h.source.checkedAt)&&Date.parse(h.source.checkedAt)<=Date.parse(src.checkedAt)&&
    (h.label!==sessionLabel||same(h.source,src))&&h.notes.length===0&&
    isDate(h.validFrom)&&h.validFrom===h.validTo&&h.week.length===7&&
    h.week.every((slots,i)=>i===mondayIndex(h.validFrom)?Array.isArray(slots)&&slots.length>0&&slots.every(isWindow):slots===null)))return;
  return {hours:s.hours,source:src};
}
function fromProvider(value,v,stamp,today,kind="family") {
  const list=kind==="family"?value?.sessions:value?.lapSessions;
  const label=kind==="family"?sessionLabel:trampoolinLapLabel;
  if(value?.sourceUrl!==v.url||!Array.isArray(list))return;
  const ids=new Map(), dates=new Map();
  for(const item of list) {
    if(!Number.isSafeInteger(item?.id)||item.id<=0||item.kind!==kind||item.label!==label||
      !isDate(item.date)||(kind==="lap"?item.date<=today:item.date<today)||!isWindow(item))return;
    if(ids.has(item.id)&&!same(ids.get(item.id),item))return;
    ids.set(item.id,item);
    const windows=dates.get(item.date)??new Map();
    const interval={start:item.start,end:item.end,restricted:true,publicBookable:true};
    windows.set(item.start+":"+item.end,interval);
    dates.set(item.date,windows);
  }
  const source={url:v.url,checkedAt:stamp};
  const hours=[...dates].sort(([a],[b])=>a.localeCompare(b)).map(([date,windows])=>{
    // Exact day phases with the same label/source are grouped into a
    // single family-swim detail panel by sameHoursProgramme. A date
    // gap stays unknown and cannot collapse separate booking times.
    const week=Array(7).fill(null);
    week[mondayIndex(date)]=[...windows.values()].sort((a,b)=>a.start-b.start||a.end-b.end);
    return {kind:"swim",label,facilityOnly:true,bookingSlots:true,validFrom:date,validTo:date,week,notes:[],source};
  });
  return {hours,source};
}

/**
 * Apply only recognized public booking sessions. An explicit, complete empty
 * venue list withdraws sold-out/removed slots; missing or invalid data
 * retains our exact last-good dated windows and original verification stamp.
 */
export function applyTrampoolinSessions(facilities,previousFacilities,result,stamp) {
  if(!isStamp(stamp))return {updated:0,retained:0};
  const today=clock.format(new Date(stamp));
  const stats={updated:0,retained:0};
  for(const v of providers) {
    const current=destination(facilities.find(f=>f.id===v.id),v);
    if(!current)continue;
    const prior=destination(previousFacilities.find(f=>f.id===v.id),v);
    const currentProof=owned(current,v), priorProof=owned(prior,v);
    // A real independently sourced opening schedule, or an unowned group
    // even on the same origin, is not ours to overwrite or use as proof.
    if(!currentProof&&(current.hours.length||current.sources.hours.checkedAt)||
      prior&&!priorProof&&(prior.hours.length||prior.sources.hours.checkedAt))continue;
    const previous=[currentProof,priorProof].filter(Boolean).sort((a,b)=>Date.parse(b.source.checkedAt)-Date.parse(a.source.checkedAt))[0];
    const verified=result instanceof Map?fromProvider(result.get(v.no),v,stamp,today):undefined;
    const next=previous&&Date.parse(previous.source.checkedAt)>Date.parse(stamp)?undefined:verified;
    let publish=next??previous;
    if(v.no===49&&publish){
      // Laps are booked before the session date. A missing or malformed lap
      // lane retains its original source stamp, but never past that cutoff.
      const priorLap=previous?.hours.filter(h=>h.label===trampoolinLapLabel&&h.validTo>today)??[];
      const incoming=next?fromProvider(result.get(v.no),v,stamp,today,"lap"):undefined;
      const lap=incoming?.hours??priorLap;
      publish={...publish,hours:[...publish.hours.filter(h=>h.label!==trampoolinLapLabel),...lap]};
    }
    if(!publish)continue;
    if(!same(current.hours,publish.hours)||!same(current.sources.hours,publish.source)) {
      current.hours=structuredClone(publish.hours);
      current.sources={...current.sources,hours:structuredClone(publish.source)};
    }
    stats[next?"updated":"retained"]++;
  }
  return stats;
}

export function trampoolinSource(facility) {
  return providers.find(provider => destination(facility, provider))?.url;
}
