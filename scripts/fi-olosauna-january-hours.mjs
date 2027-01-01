import {load} from "cheerio";
import {dateIn,hoursEntry} from "./finnish-pool-hours-shared.mjs";
import {winterDocument} from "./nordic-winter-document.mjs";
import {saunaTimetableKey} from "./fi-sauna-hours.mjs";

const id="fi-olosauna",name="Olosauna",website="https://www.olosauna.fi/";
const url=website+"uudet-aukioloajat-2/";
const supplement=website+"en/christmas-warmth-and-ending-the-year-in-the-steam/";
const oldHoliday=website+"joulun-aukioloajat/";
const reviewedAt="2027-01-01T07:50:00.000Z",from="2027-01-01",through="2027-02-28";
const proof={main:"4a481c540276887b6326f5f9b21872a39badf3b54d7a3f9d5eea183de8b68da4",extra:"6ac20e89c93df0d26918d7a295a62b711d60f60ca216e5f9a96f0a7ecb3b2cab"};
const prior="e34b93fcdf5f5c6a52f94cfa3ae1e419dccc5d7172ecc6bad42560e3966497f2";
const seed="bc874cd6ecf9e6770c9afc59742aad0f4982f0b0d6f824c95d22d4a54a2d64ae";
const coords=[65.02841,25.4443];
const active=at=>Number.isFinite(Date.parse(at))&&Date.parse(at)>=Date.parse(reviewedAt)&&dateIn({checkedAt:at})<=through;
const reserved=(start,end)=>[{start,end,restricted:true,note:"Varaus vaaditaan"}];
function programme(source){
  const extra={url:supplement,checkedAt:source.checkedAt};
  return {hours:[
    {...hoursEntry("Olosaunan yleisövuorot","swim",[[],reserved(900,1260),reserved(900,1260),reserved(900,1260),reserved(840,1320),reserved(720,1320),reserved(720,1080)],from,through,source),
     facilityOnly:true,notes:["Varaa saunavuoro etukäteen varauskalenterista. Uudet aukioloajat 1.1.2027 alkaen."]},
    hoursEntry("Viimeistä sisäänpääsyä ei ole vahvistettu","entry",Array(7).fill(null),from,through,source)],
    exceptions:[{from,to:from,intervals:[],source:extra},{from:"2027-01-06",to:"2027-01-06",unconfirmed:true}],hoursSupplement:extra};
}
function identity(f,s){
  return f?.id===id&&f.name===name&&["","Floating Harmony Oy"].includes(f.operator)&&f.municipalityCode==="564"&&f.sections.length===1&&f.sections[0]===s&&
    s.id===id&&s.name===name&&s.website===website&&s.address==="Vaakunakyläntie 9, 90510 Oulu"&&s.environment==="indoor"&&s.reservationOnly===true&&
    s.sources?.facts?.url==="https://visitoulu.fi/saunat-ja-saunalautat-oulussa/"&&s.location?.length===2&&s.location.every((n,i)=>Number.isFinite(n)&&Math.abs(n-coords[i])<0.000001)&&
    !f.upcoming&&!s.memberSwimming&&!s.nonPublicAccess&&!s.closure;
}
function owns(s,at){
  const old=s.sources?.hours,supp=s.sources?.hoursSupplement;
  if(!old||!Number.isFinite(Date.parse(old.checkedAt))||Date.parse(old.checkedAt)>Date.parse(at)||s.closure||s.holidays?.length||s.sources.specialHours||s.sources.hoursExceptions)return false;
  const key=saunaTimetableKey(s);
  if(!supp&&old.url===oldHoliday&&old.checkedAt==="2026-12-12T05:10:00.000Z")
    return key===seed&&s.hours.length===1&&s.hours[0].source?.url===website+"palvelut/sauna/"&&s.hours[0].source.checkedAt==="2026-12-12T04:44:33.000Z";
  if(s.hours.some(h=>h.source?.url!==old.url||h.source.checkedAt!==old.checkedAt))return false;
  if(old.url===website&&supp?.url===oldHoliday&&supp.checkedAt===old.checkedAt)return key===prior;
  return old.url===url&&supp?.url===supplement&&supp.checkedAt===old.checkedAt&&key===saunaTimetableKey(programme(old))&&
    s.exceptions.filter(e=>e.source).every(e=>e.source.checkedAt===old.checkedAt);
}
function publication(html,date){const $=load(html),p=$('head meta[property="article:published_time"]');return p.length===1&&p.attr("content")===date;}
export function olosaunaJanuaryHours(legacy,now,reviewed=proof){
  if(legacy?.id!==id||Date.parse(now)<Date.parse(reviewedAt))return legacy;
  return {id,url,extraUrl:supplement,through,reviewedFrom:from,matches:identity,
    parse(html,source,key,english){
      if(key!==id||source.url!==url||!active(source.checkedAt))throw Error("Olosauna January operating edition expired");
      const p=winterDocument(html),e=winterDocument(english);
      if(p.canonical!==url||p.title!=="Uudet aukioloajat - Olosauna"||p.digest!==reviewed.main||
        !publication(html,"2026-12-28T14:55:36+00:00")||
        !p.text.includes("Uudet aukioloajat astuvat voimaan vuoden alusta: Ma: Suljettu Ti–to: klo 15–21 Pe: klo 14–22 La: klo 12–22 Su: klo 12–18")||
        e.canonical!==supplement||e.title!=="Christmas warmth and ending the year in the steam - Olosauna"||e.digest!==reviewed.extra||
        !publication(english,"2026-12-23T12:29:48+00:00")||
        !e.text.includes("1 Jan: Olosauna is closed Our new opening hours take effect at the start of the year: Mon: Closed Tue–Thu: 3 pm–9 pm Fri: 2 pm–10 pm Sat: 12 noon–10 pm Sun: 12 noon–6 pm"))
        throw Error("Olosauna dated bilingual operating notice changed");
      return programme(source);
    },ownsPrevious(s,_result,now){return owns(s,new Date(now).toISOString());}};
}
export function applyOlosaunaJanuaryHours(candidate,at){
  if(candidate.market!=="fi"||!active(at)||Date.parse(at)-Date.parse(reviewedAt)>86_400_000)return false;
  const f=candidate.facilities.find(f=>f.id===id),s=f?.sections[0];
  if(!identity(f,s)||s.sources.hours.url===url||!owns(s,reviewedAt))return false;
  const source={url,checkedAt:reviewedAt},p=programme(source);
  Object.assign(s,{hours:p.hours,exceptions:p.exceptions,sources:{...s.sources,hours:source,hoursSupplement:p.hoursSupplement}});
  return true;
}
