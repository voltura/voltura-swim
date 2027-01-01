import {load} from "cheerio";
import {isDeepStrictEqual as same} from "node:util";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {finnishPreviousProgramme} from "./finnish-year-end-hours.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";

const id="fi-peurungan-kylpyla",name="Peurungan kylpylä",url="https://peurunka.fi/kylpyla/";
export const peurunkaHolidayUrl="https://peurunka.fi/kaikki-tapahtumat/kylpylassa-jouluinen-tunnelmavalaistus/";
const verifiedAt="2027-01-01T07:19:25.568Z",end="2027-01-06";
const mainProof="4e3377c89107c1d7f1a03158b60d59b18d178efb612de81131ee4aee043b6ae1",eventProof="fd94a0c27ebb0f3d432ead3f713723a9aa7488e8acb2a0de4c4c3a17857826ad";
const prior=new Set(["929fa02c02bd810bf474a76ed2177a55a18cb12adbc4bdc53a2c6b93a759fb21","9448c9eeb8c732e9d3bfc963cdcc1c98515ae814a6937b0c1172739627516c63"]);
const coords=[62.434130165485065,25.89730343557776];
const days=["2026-12-31","2027-01-01","2027-01-06"];
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(verifiedAt)&&dateIn({checkedAt:at})<=end;
const interval={start:480,end:1260};
function identity(f,s){return f?.id===id&&f.name===name&&f.operator===""&&f.municipalityCode==="410"&&f.sections.length===1&&f.sections[0]===s&&
  s.id===id&&s.name===name&&s.website===url&&s.environment==="indoor"&&s.address==="Peurungantie 85, 41350 Laukaa as"&&
  s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/609428"&&s.location?.length===2&&
  s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-coords[i])<0.000001)&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure;}
function project(source){
  const hours=[{...hoursEntry("Kylpylä","swim",Array.from({length:7},()=>[{...interval}]),"2026-12-30","2027-01-31",source),notes:["Uintiaika on kolme tuntia."]}];
  const hoursSupplement={url:peurunkaHolidayUrl,checkedAt:source.checkedAt};
  // The explicitly dated spa lighting event is tied to the spa's opening
  // hours; both dates and actual 8–21 daily range match the spa page.
  const exceptions=days.map(from=>({from,to:from,intervals:[{...interval}],source:{...hoursSupplement}}));
  return {hours,exceptions,hoursSupplement};
}
function owns(s,sourceAt){
  const old=s.sources?.hours,supp=s.sources?.hoursSupplement;
  if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(sourceAt)||
      s.closure||s.holidays?.length||s.sources?.specialHours)return false;
  const key=finnishPreviousProgramme(s);
  const exactSeed=key==="9448c9eeb8c732e9d3bfc963cdcc1c98515ae814a6937b0c1172739627516c63"&&old.checkedAt==="2026-12-11T23:36:00.000Z"&&
    s.hours.length===1&&s.hours[0].source?.url==="https://peurunka.fi/kampanja/joulu-kylpylassa/"&&s.hours[0].source.checkedAt==="2026-12-12T12:49:00.000Z";
  if(!exactSeed&&s.hours.some(h=>h.source?.url!==url||h.source?.checkedAt!==old.checkedAt))return false;
  if(!supp)return prior.has(key);
  const original=project(old);
  return supp.url===peurunkaHolidayUrl&&supp.checkedAt===old.checkedAt&&same(s.hours,original.hours)&&same(s.exceptions,original.exceptions);
}
export function peurunkaHolidayRoute(original,now,proofs={main:mainProof,event:eventProof}){
  if(original?.id!==id||Date.parse(now)<Date.parse(verifiedAt))return original;
  if(dateIn({checkedAt:now})>end)return {...original,
    applyDetails(f,s,result){original.applyDetails?.(f,s,result);
      // The dated event has ended; a successful ordinary source renewal
      // must not retain the old event as corroboration of current hours.
      if(s.sources.hoursSupplement?.url===peurunkaHolidayUrl&&dateIn(s.sources.hours)>end)delete s.sources.hoursSupplement;
    }};
  return {...original,extraUrl:peurunkaHolidayUrl,reviewedFrom:"2027-01-01",matches:identity,
    parse(html,source,key,eventHtml){
      if(key!==id||source.url!==url||!active(source.checkedAt))throw Error("Peurunka holiday spa schedule outside edition");
      const p=winterDocument(html),e=winterDocument(eventHtml),$=load(html);
      if(p.canonical!==url||p.title!=="Kylpylä - Peurunka"||p.digest!==proofs.main||
        e.canonical!==peurunkaHolidayUrl||e.title!=="Kylpylässä jouluinen tunnelmavalaistus - Peurunka"||e.digest!==proofs.event||
        $("a[href]").filter((_,node)=>$(node).attr("href")===peurunkaHolidayUrl&&$(node).text().trim()==="Lue lisää"&&
          !$(node).closest("[hidden],[inert],[aria-hidden=true i],template,script,style").length).length!==1||
        !e.text.includes("Teeman mukainen tunnelmavalaistus kylpylän aukioloaikojen mukaan päivittäin klo 8-21 (jouluaattona 24.12. klo 8-20).")||
        !e.text.includes("5.12.2026 – 6.1.2027"))throw Error("Peurunka holiday spa event changed");
      return project(source);
    },ownsPrevious(s,_result,now){return owns(s,new Date(now).toISOString());}};
}
// Apply current proof without changing the date of the actual completed
// source check. Do not repair a newer or independently edited calendar.
export function applyPeurunkaHolidayProgramme(candidate,checkedAt){
  if(candidate.market!=="fi"||!active(checkedAt)||Date.parse(checkedAt)-Date.parse(verifiedAt)>86_400_000)return false;
  const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
  if(!identity(f,s)||s.sources.hoursSupplement||!owns(s,verifiedAt))return false;
  const source={url,checkedAt:verifiedAt},next=project(source);
  Object.assign(s,{hours:next.hours,exceptions:next.exceptions,sources:{...s.sources,hours:source,hoursSupplement:next.hoursSupplement}});
  return true;
}
