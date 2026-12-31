import {load} from "cheerio";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {fetchSourceResponse,readSourceResponse} from "./source-response.mjs";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
const id="fi-aurlahden-sauna-lohja",url="https://aurlahdensauna.fi/",booking=url+"varaa",optionsUrl=url+"api/public/booking-options";
const from="2026-12-31",through="2027-01-31",dates=["2026-12-31","2027-01-01","2027-01-06"];
const baseKey="b752cd01c254200bd4c6135faf19791c411d93a50986ba8b0ed9604b43d1d059";
const priorKey="765c6d1c8cf2abaeaaa5db748efc9c05b0d9987508cd5627b1d41cd3d710989b";
const oldExceptions=()=>dates.map(from=>({from,to:from,unconfirmed:true}));
const dateAdd=(d,n)=>new Date(Date.parse(d)+n*86400000).toISOString().slice(0,10);
const expectedEnd=d=>d==="2026-12-31"?1230:1350;
const clockEnd=d=>d==="2026-12-31"?"20:30":"22:30";
const checked=(s,now)=>Number.isFinite(Date.parse(s?.checkedAt))&&Date.parse(s.checkedAt)<=+new Date(now);
const iso=d=>typeof d==="string"&&/^20\d\d-\d\d-\d\d$/u.test(d)&&Number.isFinite(Date.parse(d))&&dateAdd(d,0)===d;
const clock=v=>{if(typeof v!=="string"||!/^([01]\d|2[0-3]):[0-5]\d$/u.test(v))throw Error("Invalid Aurlahden clock");const [h,m]=v.split(":").map(Number);return h*60+m;};
export function aurlahdenCalendarUrl(source){const local=dateIn(source);if(local<from||local>through)throw Error("Wrong Aurlahden calendar date");return url+"api/public/availability?"+new URLSearchParams({from:local,days:"7"});}
export function verifyAurlahdenOptions(j,source){
  const today=dateIn(source),exceptions=j?.opening_exceptions;
  if(j?.timezone!=="Europe/Helsinki"||j.today!==today||!iso(j.last_bookable_date)||j.last_bookable_date<dateAdd(today,6)||
    j.opens_at!=="06:00"||j.closes_at!=="22:30"||j.closed_iso_weekday!==null||j.shift_duration_minutes!==90||j.shift_interval_minutes!==15||
    j.women_capacity!==7||j.men_capacity!==7||j.total_capacity!==14||j.weekday_price_cents!==880||j.weekend_price_cents!==980||
    !Array.isArray(exceptions)||exceptions.length>1||exceptions.some(e=>e.date!=="2026-12-31"||e.opens_at!=="06:00"||e.closes_at!=="20:30")||
    today==="2026-12-31"&&exceptions.length!==1)throw Error("Aurlahden public booking programme changed");
}
export function aurlahdenHolidayClocks(options,days,source){
  verifyAurlahdenOptions(options,source);
  const today=dateIn(source),out=[];
  if(!Array.isArray(days)||days.length!==7)throw Error("Incomplete Aurlahden public calendar");
  for(const [i,d] of days.entries()){
    if(d?.date!==dateAdd(today,i)||d.is_closed!==false||d.opens_at!=="06:00"||d.closes_at!==clockEnd(d.date)||
      d.is_opening_exception!==(d.date==="2026-12-31")||!Array.isArray(d.shifts)||d.shifts.length!==(expectedEnd(d.date)-360-90)/15+1)
      throw Error("Aurlahden calendar clock changed");
    const price=[0,6].includes(new Date(Date.parse(d.date)).getUTCDay())?980:880;
    // The full calendar independently corroborates the exact last end time.
    // These are general public opening windows, not a list of free seats.
    for(const [k,s] of d.shifts.entries()){
      if(clock(s.start_time)!==360+k*15||clock(s.end_time)!==450+k*15||s.total_capacity!==14||
        !Number.isInteger(s.free_women)||!Number.isInteger(s.free_men)||s.free_women<0||s.free_women>7||s.free_men<0||s.free_men>7||
        s.free_total!==s.free_women+s.free_men||s.unit_price_cents!==price||typeof s.is_bookable!=="boolean")
        throw Error("Aurlahden booking calendar row changed");
    }
    if(dates.includes(d.date))out.push({from:d.date,to:d.date,kind:"swim",intervals:[{start:360,end:expectedEnd(d.date),restricted:true,note:"Varaus vaaditaan",publicBookable:true}],
      source:{url:booking,checkedAt:source.checkedAt}});
  }
  return dates.flatMap(from=>{const row=out.find(r=>r.from===from);return row?[row,{from,to:from,kind:"entry",unconfirmed:true}]:[{from,to:from,unconfirmed:true}];});
}
async function readJson(target,fetchImpl){
  const r=await fetchSourceResponse(target,{signal:AbortSignal.timeout(8000),headers:{Accept:"application/json"}},fetchImpl);
  if(r.status!==200||r.url!==target||r.headers.has("refresh")||!/^application\/json\b/iu.test(r.headers.get("content-type")??"")||
    Number(r.headers.get("content-length"))>500000){await r.body?.cancel();throw Error("Unexpected Aurlahden calendar response (HTTP "+r.status+")");}
  return readSourceResponse(r,"json");
}
function exactOldExceptions(s,now){
  // Only the three already-reviewed dates and their exact confirmed intervals
  // can be retained. Preserve their original timestamp when no longer offered.
  const confirmed=new Map();
  for(const d of dates){
    const same=s.exceptions.filter(x=>x.from===d);
    if(same.length===1&&same[0].to===d&&same[0].unconfirmed===true&&Object.keys(same[0]).length===3)continue;
    const swim=same.find(x=>x.kind==="swim"),entry=same.find(x=>x.kind==="entry"),v=swim?.intervals?.[0];
    if(same.length!==2||entry?.to!==d||entry.unconfirmed!==true||Object.keys(entry).length!==4||swim?.to!==d||
      Object.keys(swim).length!==5||swim.intervals.length!==1||v.start!==360||v.end!==expectedEnd(d)||v.restricted!==true||v.note!=="Varaus vaaditaan"||
      v.publicBookable!==true||Object.keys(v).length!==5||swim.source?.url!==booking||!checked(swim.source,now))return;
    confirmed.set(d,swim);
  }
  if(s.exceptions.length!==dates.length+confirmed.size)return;
  return confirmed;
}
export function aurlahdenBookingClock(legacy){
  const bind=(html,source)=>{const base=legacy.parse(html,source,id),$=load(html);
    if(!$('a[href="/varaa"]').toArray().some(a=>$(a).text().trim()==="Varaa saunavuoro"&&!$(a).closest("[hidden],[inert],[aria-hidden=true i]").length))
      throw Error("Aurlahden booking link changed");
    return base;};
  return {...legacy,id,url,extraUrl:booking,
    matches(f,s){return f.id===id&&f.name==="Aurlahden sauna"&&f.operator==="Aurlahden Sauna"&&f.municipalityCode==="444"&&f.sections.length===1&&f.sections[0]===s&&
      s.id===id&&s.name===f.name&&s.website===url&&s.address==="Liessaarenkatu 1, 08100 Lohja"&&s.environment==="mixed"&&s.sources?.facts?.url===url&&
      s.reservationOnly===true&&!s.nonPublicAccess&&!s.memberSwimming&&!s.closure&&!f.upcoming;},
    async readPages({fetchImpl=globalThis.fetch,canStartSource,source,priorPage}){
      const html=await priorPage?.(url)??(canStartSource()?await fetchNordicSource(url,{fetchImpl}):undefined);
      if(!html)throw Error("Aurlahden main source deferred");bind(html,source);
      if(!canStartSource())throw Error("Aurlahden options deferred");
      const options=await readJson(optionsUrl,fetchImpl);verifyAurlahdenOptions(options,source);
      if(!canStartSource())throw Error("Aurlahden calendar deferred");
      return [html,{options,days:await readJson(aurlahdenCalendarUrl(source),fetchImpl)}];},
    parse(html,source,key,extra){if(key!==id||source.url!==url||!extra)throw Error("Wrong Aurlahden calendar source");
      const base=bind(html,source);
      return {...base,exceptions:aurlahdenHolidayClocks(extra.options,extra.days,source),hoursSupplement:{url:booking,checkedAt:source.checkedAt}};},
    ownsPrevious(s,result,now){
      const src=s.sources?.hours,supp=s.sources?.hoursSupplement;
      if(src?.url!==url||!checked(src,now)||s.closure||s.holidays?.length||s.sources?.specialHours||s.hours.some(h=>h.source?.url!==url||!checked(h.source,now)))return false;
      if(!supp)return [priorKey,baseKey].includes(saunaTimetableKey(s))||legacy.ownsPrevious(s,{hours:result.hours,exceptions:oldExceptions()},now);
      if(supp.url!==booking||!checked(supp,now)||saunaTimetableKey({hours:s.hours,exceptions:oldExceptions()})!==baseKey)return false;
      const old=exactOldExceptions(s,now);if(!old)return false;
      const today=dateIn({checkedAt:now});
      for(const [date,swim] of old)if(date<today&&!result.exceptions.some(x=>x.from===date&&x.kind==="swim")){
        const i=result.exceptions.findIndex(x=>x.from===date&&x.unconfirmed);
        if(i<0)return false;result.exceptions.splice(i,1,swim,{from:date,to:date,kind:"entry",unconfirmed:true});
      }
      return true;},
  };
}
