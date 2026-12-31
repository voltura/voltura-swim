import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id="no-lambertseter-bad",name="Lambertseter bad",url="https://www.lsvk.no/publikumsbading-2/";
const from="2026-12-31",through="2027-01-31";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const span=(start,end)=>[{start,end}];
const week=()=>[[],[],[],[],[],span(660,1020),span(600,930)];
const group=(source,validFrom=from,validTo=through,notes=["Alle tider er bassengtider. Garderobene er åpne 15 min før og etter bassengtidene."])=>
  ({kind:"swim",label:"Publikumsbading",facilityOnly:true,week:week(),validFrom,validTo,notes,source});
const exception=(from,to,intervals)=>({kind:"swim",from,to,intervals});
const january=()=>exception("2027-01-02","2027-01-03",span(660,900));
const old=source=>({hours:[group(source,"2026-12-11","2027-01-03",[])],exceptions:[
  exception("2026-12-19","2026-12-20",span(660,900)),exception("2026-12-26","2026-12-27",[]),january()]});
const programme=source=>({hours:[group(source)],exceptions:[january(),exception("2027-01-16","2027-01-17",[])]});
export function parseLambertseterCurrent(html,source,key){
  const local=day.format(new Date(source.checkedAt));
  if(key!==id||source.url!==url||local<from||local>through||
    reviewedArticleFingerprint(html,url).digest!=="7c20b3efc3ab58b32c9481fca62b9c33af32ea7efba759b06f64a015a853d9c1")
    throw Error("Lambertseter January holiday or ordinary programme changed; re-review");
  return programme(source);
}
export function lambertseterCurrentRoute(facility,now){
  if(facility.id!==id||day.format(now)<from||day.format(now)>through)return;
  return {id,url:key=>key===id?url:undefined,through,parse:parseLambertseterCurrent,
    matches(f,s){
      if(f.name!==name||f.operator!=="Lambertseter Svømmeklubb"||f.municipalityCode!=="0301"||f.sections.length!==1||
        s.name!==name||s.id!==id||s.website!==url||s.address!=="Langbølgen 24,\u00a01155 Oslo"||
        !same(s.location,[59.870956,10.8159546])||s.environment!=="indoor"||f.upcoming||s.memberSwimming||
        s.nonPublicAccess||s.reservationOnly||s.closure||s.statusRequired||s.outdoorStatusRequired||s.holidays.length||
        s.sources.hoursSupplement||s.sources.specialHours)return false;
      const p=s.sources.hours;
      if(p?.url!==url||!(Date.parse(p.checkedAt)<=+now))return false;
      return [old(p),programme(p)].some(candidate=>same(s.hours,candidate.hours)&&same(s.exceptions,candidate.exceptions));
    }};
}
