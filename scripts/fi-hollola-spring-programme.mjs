import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
const id="fi-hollolan-uimahalli",name="Hollolan uimahalli";
const url="https://hollola.fi/vapaa-aika/liikunta/uimahalli/";
const decision="https://hollola.cloudnc.fi/fi-FI/Viranhaltijat/Vapaaaikapaumlaumlllikkouml/Hollolan_uimahallin_poikkeusaukioloajat_(39914)";
const checkedAt="2027-01-01T07:46:00.000Z",through="2027-08-08";
const proof={main:"67c3f3499b673bdc676f093f53ac655425ff670789ca6a5b80a2ee3d20a72bc2",decision:"a3af927ca0d5a2d3cf94c9eaca966c75698102bc60d86518a8b1f3535c508363"};
const prior=new Set(["ca145937e7cab3fe78de25920633afb62c6f7b96b6513959ff65dcb9a511d03d","80b2227deec0eb3d9e8fd76221c17012fd620dcb3bd510381e3985dfed4346d8"]);
const coords=[60.9915006790497,25.5130530031594];
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(checkedAt)&&dateIn({checkedAt:at})<=through;
const interval=(start,end,offset)=>[{start,end:end-offset}];
const weekly=[[480,1260],[360,1260],[480,1260],[360,1260],[840,1260],[660,1020],[660,1020]];
const dates=[
 ["2026-12-23",[480,900]],["2026-12-24",null],["2026-12-25",null],["2026-12-26",[660,1020]],["2026-12-31",[360,900]],["2027-01-01",null],["2027-01-06",[660,1020]],
 ["2027-03-26",null],["2027-03-27",[660,1020]],["2027-03-28",[660,1020]],["2027-03-29",[660,1020]],["2027-04-30",null],["2027-05-01",null],["2027-05-06",[660,1020]],
];
function programme(source){
  const groups=[];
  for(const [kind,label,offset] of [["swim","Yleisöuinti",30],["entry","Kassa",60]]){
    const group=hoursEntry(label,kind,weekly.map(([a,b])=>interval(a,b,offset)),"2026-12-08","2027-06-13",source);
    if(kind==="swim")group.notes=["Pääsiäispäivänä 28.3. klo 10–11 on erityisryhmien uintivuoro ennen yleisöuintia."];
    groups.push(group);
    groups.push({...hoursEntry(label,kind,Array.from({length:7},()=>[]),"2027-06-14",through,source),notes:["Uimahallin kesätauko 14.6.–8.8.2027."]});
  }
  const exceptions=dates.flatMap(([from,times])=>[["swim",30],["entry",60]].map(([kind,offset])=>({from,to:from,kind,intervals:times?interval(...times,offset):[]})));
  // A normal date is not a promise of an unpublished holiday opening.
  for(const kind of ["swim","entry"])exceptions.push({from:"2027-05-16",to:"2027-05-16",kind,unconfirmed:true});
  return {hours:groups,exceptions,hoursSupplement:{url:decision,checkedAt:source.checkedAt}};
}
function identity(f,s){
  return f?.id===id&&f.name===name&&f.operator==="Hollola"&&f.municipalityCode==="098"&&f.sections.length===1&&f.sections[0]===s&&
    s.id===id&&s.name===name&&s.website===url&&s.address==="Terveystie 8, 15870 HOLLOLA"&&s.environment==="indoor"&&s.sources?.facts?.url==="https://api.lipas.fi/v1/sports-places/505806"&&
    s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-coords[i])<0.000001)&&!f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure;
}
function owns(s,at){
  const old=s.sources?.hours,supp=s.sources?.hoursSupplement;
  if(old?.url!==url||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(at)||
    s.closure||s.holidays?.length||s.sources.specialHours||s.sources.hoursExceptions||s.hours.some(h=>h.source?.url!==url||h.source.checkedAt!==old.checkedAt))return false;
  const key=saunaTimetableKey(s);
  return !supp&&prior.has(key)||supp?.url===decision&&supp.checkedAt===old.checkedAt&&key===saunaTimetableKey(programme(old));
}
export function hollolaSpringProgramme(legacy,now,reviewed=proof){
  if(legacy?.id!==id||Date.parse(now)<Date.parse(checkedAt))return legacy;
  return {id,url,extraUrl:decision,through,reviewedFrom:"2027-01-01",matches:identity,
    parse(html,source,key,decisionHtml){
      if(key!==id||source.url!==url||!active(source.checkedAt))throw Error("Hollola adopted seasonal edition expired");
      const p=winterDocument(html),d=winterDocument(decisionHtml);
      if(p.canonical!==url||p.title!=="Hollolan uimahalli - Hollola"||p.digest!==reviewed.main||
        d.canonical!==undefined||d.title!=="Hollolan uimahallin poikkeusaukioloajat 3.12.2026 - 14.6.2027 | Hollola"||d.digest!==reviewed.decision||
        !d.text.includes("HOLDno-2026-516")||!d.text.includes("Päätän vahvistaa Hollolan uimahallin poikkeusaukioloajat liitteen mukaisesti.")||
        !p.text.includes("kesätauko, uimahalli suljettu ma 14.6.- su 8.8.")||
        !p.text.includes("pitkäperjantai 26.3. suljettu lankalauantai 27.3. klo 11-17 pääsiäispäivä su 28.3. klo 11-17 (klo 10-11 erityisryhmien uintivuoro)")||
        !p.text.includes("Uintiaika päättyy 30 minuuttia ennen sulkeutumista.")||!p.text.includes("Lipunmyynti suljetaan 1 tunti ennen sulkeutumista."))
        throw Error("Hollola signed seasonal notice or swimming timetable changed");
      return programme(source);
    },ownsPrevious(s,_result,now){return owns(s,new Date(now).toISOString());}};
}
export function applyHollolaSpringProgramme(candidate,at){
  if(candidate.market!=="fi"||!active(at)||Date.parse(at)-Date.parse(checkedAt)>86_400_000)return false;
  const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
  if(!identity(f,s)||s.sources.hoursSupplement||!owns(s,checkedAt))return false;
  const source={url,checkedAt},p=programme(source);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  return true;
}
