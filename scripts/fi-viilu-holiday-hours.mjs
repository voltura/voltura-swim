import {load} from "cheerio";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";

const id="fi-sataman-viilu-sauna-jyvaskyla",name="Sataman Viilu - Sauna";
const url="https://satamanviilu.fi/saunaan/",info="https://satamanviilu.fi/saunainfo/";
export const viiluHolidayUrl="https://www.hallinnoija.fi/satamanviilu/ajanvaraus&iframe=1";
const verifiedAt="2027-01-01T07:23:19.036Z",last="2027-01-06";
const proof="491078788c3655bf976d3b1f3c7340898c5f153c0cbd1485597241bb33043ef2";
const prior="f3911b9136551a8b47119194c75e62085ea335500d8947bf4b833e443a4c3c50";
const main="Viilun yleinen saunamaailma",morning="Aamusauna Sisu ja Valo sekä järvivesiallas";
const days=["2027-01-01","2027-01-06"],coords=[62.23507,25.76001];
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(verifiedAt)&&dateIn({checkedAt:at})<=last;
const stamp=source=>({url:viiluHolidayUrl,checkedAt:source.checkedAt});
function identity(f,s){return f?.id===id&&f.name===name&&f.operator===""&&f.municipalityCode==="179"&&f.sections.length===1&&f.sections[0]===s&&
 s.id===id&&s.name===name&&s.website===url&&s.environment==="indoor"&&s.address==="Satamakatu 10, 40100 Jyväskylä"&&s.sources?.facts?.url===url&&s.location?.length===2&&
 s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-coords[i])<0.000001)&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure;}
function exceptions(source,existing){
 // The linked public booking notice confirms shortened opening on both
 // days, not last admission. The ordinary Wed–Sat K18 rule is retained;
 // no holiday exception to the age rule is published.
 return [...existing.filter(e=>!days.includes(e.from)||e.to!==e.from),...days.flatMap(from=>[
  {from,to:from,kind:"swim",label:main,intervals:[{start:600,end:1050,restricted:true,note:"Vain aikuisille"}],source:stamp(source)},
  {from,to:from,kind:"swim",label:morning,intervals:[],source:stamp(source)},
  {from,to:from,kind:"entry",unconfirmed:true}])];
}
function owns(s,at,expected){
 const h=s.sources?.hours,extra=s.sources?.hoursSupplement,event=s.sources?.hoursExceptions;
 if(h?.url!==url||extra?.url!==info||s.closure||s.holidays?.length||s.sources?.specialHours||
    [h,extra,...s.hours.map(row=>row.source)].some(v=>!Number.isFinite(Date.parse(v?.checkedAt))||Date.parse(v.checkedAt)>Date.parse(at)||v.checkedAt!==h.checkedAt))return false;
 const key=saunaTimetableKey(s);
 if(!event)return key===prior;
 if(event.url!==viiluHolidayUrl||Date.parse(event.checkedAt)>Date.parse(at)||Date.parse(event.checkedAt)<Date.parse(verifiedAt))return false;
 const old={...s,exceptions:s.exceptions.filter(e=>!days.includes(e.from)||e.to!==e.from)};
 old.exceptions.push(...days.map(from=>({from,to:from,unconfirmed:true})));
 if(saunaTimetableKey(old)!==prior)return false;
 const derived=exceptions(event,old.exceptions);
 return saunaTimetableKey({...s,exceptions:derived})===key&&s.exceptions.filter(e=>e.source?.url===viiluHolidayUrl).every(e=>e.source.checkedAt===event.checkedAt)&&
  (!expected||saunaTimetableKey(expected)===prior);
}
export function viiluHolidayRoute(original,now,reviewed=proof){
 if(original?.id!==id||Date.parse(now)<Date.parse(verifiedAt))return original;
 const useEvent=active(new Date(now).toISOString());
 return {...original,reviewedFrom:"2027-01-01",matches(f,s){return original.matches(f,s)&&identity(f,s);},
   async readPages({fetchImpl,canStartSource,priorPage,source}){
     const read=async address=>{const cached=await priorPage?.(address);if(typeof cached==="string")return cached;
       if(!canStartSource())throw Error("Viilu published holiday hours deferred");return fetchNordicSource(address,{fetchImpl,retries:0});};
     return [await read(url),{info:await read(info),...(active(source.checkedAt)&&{event:await read(viiluHolidayUrl)})}];
   },
   parse(html,source,key,other){
     const base=original.parse(html,source,key,other?.info);
     if(!active(source.checkedAt))return base;
     const p=winterDocument(other.event),$=load(html);
     if(p.title!=="Sataman Viilu"||p.canonical!==undefined||p.digest!==reviewed||
       $("iframe[src]").filter((_,node)=>$(node).attr("src")===viiluHolidayUrl).length!==1||
       !p.text.includes("Uuden vuoden päivänä 1.1. saunat ovat avoinna klo 10–17.30 Loppiaisena 6.1. saunat auki klo 10–17.30")||
       !p.text.includes("KE–LA K18 koko päivän, anniskelu saunoilla"))throw Error("Viilu linked holiday timetable changed");
     return {...base,exceptions:exceptions(source,base.exceptions),eventSource:stamp(source),originalProgramme:base};
   },
   ownsPrevious(s,parsed,now){
     if(s.sources?.hoursExceptions){
       if(s.sources.hoursExceptions.url!==viiluHolidayUrl)return false;
       return owns(s,new Date(now).toISOString(),parsed.originalProgramme??parsed);
     }
     if(useEvent)return owns(s,new Date(now).toISOString())||original.ownsPrevious(s,parsed.originalProgramme??parsed,now);
     return original.ownsPrevious(s,parsed,now);
   },
   applyDetails(f,s,parsed){
     original.applyDetails?.(f,s,parsed);
     if(parsed.eventSource)s.sources.hoursExceptions=parsed.eventSource;
     else if(s.sources.hoursExceptions?.url===viiluHolidayUrl&&dateIn(s.sources.hours)>last)delete s.sources.hoursExceptions;
   }
 };
}
export function applyViiluHolidayProgramme(candidate,checkedAt){
 if(candidate.market!=="fi"||!active(checkedAt)||Date.parse(checkedAt)-Date.parse(verifiedAt)>86_400_000)return false;
 const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
 if(!identity(f,s)||s.sources.hoursExceptions||!owns(s,verifiedAt))return false;
 const source={url:viiluHolidayUrl,checkedAt:verifiedAt};
 // Only the holiday rows are new; the existing main and supplementary
 // timetable stamps, ordinary hours and admission remain unchanged.
 s.exceptions=exceptions(source,s.exceptions);s.sources.hoursExceptions=source;return true;
}
