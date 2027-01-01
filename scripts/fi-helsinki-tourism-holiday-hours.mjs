import {createHash} from "node:crypto";
import {dateIn} from "./finnish-pool-hours-shared.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";
import {fetchNordicSource} from "./nordic-source-resilience.mjs";
import {readNordicVisitorDocument} from "./nordic-visitor-document.mjs";

const url="https://www.myhelsinki.fi/wp-content/uploads/2026/12/Joulun_aukioloajat_2026-2027-2.pdf";
const sourceUrl=url+"#page=2";
const proof="4c1aa2eadfd64e7d249b1e0eefcdc2cccdbfeb6076eaf0047dbc7416e12b85ed";
const verifiedAt="2027-01-01T07:32:00.000Z",last="2027-01-06";
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(verifiedAt)&&dateIn({checkedAt:at})<=last;
const specs=[
  {id:"fi-uusi-sauna-helsinki",name:"Uusi Sauna",operator:"",website:"https://uusisauna.fi/",url:"https://uusisauna.fi/",address:"Välimerenkatu 10, Helsinki",
    coords:[60.15936,24.91812],label:"Uuden Saunan aukiolo",prior:"7ece5222f3cf70685b37d38f37d1ff344ad7875b2566780c2313d2dd412cc9ac",
    days:{"2027-01-01":[960,1320],"2027-01-06":[1020,1440]}},
  {id:"fi-sauna-hermanni-helsinki",name:"Sauna Hermanni",operator:"",website:"https://www.saunahermanni.fi/",url:"https://www.saunahermanni.fi/",address:"Hämeentie 63, 00550 Helsinki",
    label:"Yleisen saunan aukioloajat",prior:"5995b56cbdbc7fb4f0fac6628e5dfe2829659c3486c0c823fdee1abcd8be7a5c",
    days:{"2027-01-06":[900,1200]}},
  {id:"fi-usva-spa-helsinki",name:"USVA Spa by Terhen",operator:"Terhen",website:"https://usvaspa.fi/",url:"https://usvaspa.fi/info/",address:"Mannerheimintie 5, 00100 Helsinki",
    label:"Day Spa",prior:"bc36aed348389e4652dbfa67e60981783f52c2da4ec511346d239303109a1fc8",parsedPrior:"c3700531181f8c26f8dd5043764a26bb3442bf0043dfd6708ff313f755e363cc",
    days:{"2027-01-01":[720,1080],"2027-01-06":[720,1080]}},
];
const byId=new Map(specs.map(s=>[s.id,s]));
function matches(spec,f,s){
  return f?.id===spec.id&&f.name===spec.name&&f.operator===spec.operator&&f.municipalityCode==="091"&&f.sections.length===1&&f.sections[0]===s&&
    s.id===spec.id&&s.name===spec.name&&s.website===spec.website&&s.address===spec.address&&s.environment==="indoor"&&s.sources?.facts?.url===spec.website&&
    (!spec.coords||s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-spec.coords[i])<0.000001))&&
    !f.upcoming&&!s.memberSwimming&&!s.reservationOnly&&!s.nonPublicAccess&&!s.closure&&s.hours?.some(row=>row.kind==="swim"&&row.facilityOnly&&row.label===spec.label);
}
const stamp=at=>({url:sourceUrl,checkedAt:at});
function project(spec,base,source){
  const rows=structuredClone(base);
  for(const [from,[start,end]] of Object.entries(spec.days)){
    const index=rows.findIndex(row=>row.from===from&&row.to===from&&!row.kind&&row.unconfirmed===true);
    if(index<0)throw Error("Helsinki tourism source cannot replace an independent holiday decision");
    rows[index]={from,to:from,kind:"swim",label:spec.label,intervals:[{start,end}],source:{...source}};
    if(!rows.some(row=>row.from===from&&row.to===from&&row.kind==="entry"))rows.push({from,to:from,kind:"entry",unconfirmed:true});
  }
  return rows;
}
function owns(spec,s,at,replacement){
  const hours=s.sources?.hours,event=s.sources?.hoursExceptions;
  if(hours?.url!==spec.url||s.closure||s.holidays?.length||s.sources.hoursSupplement||s.sources.specialHours||
    [hours,...s.hours.map(row=>row.source)].some(v=>v?.url!==spec.url||v.checkedAt!==hours.checkedAt||!Number.isFinite(Date.parse(v.checkedAt))||Date.parse(v.checkedAt)>Date.parse(at)))return false;
  if(!event)return saunaTimetableKey(s)===spec.prior;
  if(event.url!==sourceUrl||!active(event.checkedAt)||Date.parse(event.checkedAt)>Date.parse(at)||!replacement||saunaTimetableKey(replacement)!==(spec.parsedPrior??spec.prior))return false;
  const expected=project(spec,replacement.exceptions,event);
  return saunaTimetableKey({...s,exceptions:expected})===saunaTimetableKey(s)&&
    s.exceptions.filter(e=>e.source?.url===sourceUrl).every(e=>e.source.checkedAt===event.checkedAt);
}
export function helsinkiTourismHolidayRoute(route,now,digest=proof){
  const spec=byId.get(route?.id);
  if(!spec||Date.parse(now)<Date.parse(verifiedAt))return route;
  return {...route,reviewedFrom:"2027-01-01",matches(f,s){return route.matches(f,s)&&matches(spec,f,s);},
    async readPages({fetchImpl,canStartSource,priorPage,source}){
      let primary=await priorPage?.(spec.url);
      if(typeof primary!=="string"){if(!canStartSource())throw Error("Helsinki sauna schedule deferred");primary=await fetchNordicSource(spec.url,{fetchImpl,retries:0});}
      let extra;
      if(active(source.checkedAt)){
        if(!canStartSource())throw Error("Helsinki tourism holiday schedule deferred");
        extra=await readNordicVisitorDocument(url,fetchImpl,{label:"Helsinki tourism holiday schedule"});
      }
      return [primary,extra];
    },
    parse(html,source,key,document){
      const base=route.parse(html,source,key);
      if(!active(source.checkedAt))return base;
      if(!(document instanceof Uint8Array)||createHash("sha256").update(document).digest("hex")!==digest||
        saunaTimetableKey(base)!==(spec.parsedPrior??spec.prior))throw Error("Helsinki tourism holiday edition or operator schedule changed");
      const event=stamp(source.checkedAt);
      return {...base,exceptions:project(spec,base.exceptions,event),event,originalProgramme:base};
    },
    ownsPrevious(s,result,now){
      const at=new Date(now).toISOString(),base=result.originalProgramme??result;
      if(s.sources.hoursExceptions)return owns(spec,s,at,base);
      return owns(spec,s,at)||route.ownsPrevious(s,base,now);
    },
    applyDetails(f,s,result){
      route.applyDetails?.(f,s,result);
      if(result.event)s.sources.hoursExceptions=result.event;
      else if(s.sources.hoursExceptions?.url===sourceUrl&&dateIn(s.sources.hours)>last)delete s.sources.hoursExceptions;
    }
  };
}
export function applyHelsinkiTourismHolidayHours(catalogue,checkedAt){
  if(catalogue.market!=="fi"||!active(checkedAt)||Date.parse(checkedAt)-Date.parse(verifiedAt)>86_400_000)return false;
  let changed=false;
  for(const spec of specs){
    const f=catalogue.facilities.find(f=>f.id===spec.id),s=f?.sections[0];
    if(!matches(spec,f,s)||s.sources.hoursExceptions||!owns(spec,s,verifiedAt))continue;
    const event=stamp(verifiedAt);
    s.exceptions=project(spec,s.exceptions,event);s.sources.hoursExceptions=event;
    changed=true;
  }
  return changed;
}
