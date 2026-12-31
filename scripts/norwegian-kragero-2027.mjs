import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { norwayAuditPools,norwayAuditProgramme } from "./norway-audit-winter-hours.mjs";

const id="no-kragero-resort-spa",name="Kragerø Resort Spa",url="https://www.krageroresort.no/spa",website="https://www.krageroresort.no/en/spa-2/";
const from="2026-12-31",through="2027-01-31",change="2027-01-01";
const day=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const previous=norwayAuditPools.find(x=>x.id===id);
const span=(start,end,note)=>({start,end,...(note&&{restricted:true,note})});
const daily=end=>[span(420,900),span(900,end,"Barn har tilgang til kl. 15.")];
const saturday=()=>[span(420,900),span(900,1320,"18-årsgrense.")];
const prior=source=>norwayAuditProgramme(previous.schedule(),source,name,previous.from,previous.through);
function programme(source){
  const old=prior(source);
  const oldGroup={...old.hours[0],validTo:"2026-12-31"};
  const next={...oldGroup,validFrom:change,validTo:through,
    week:[daily(1140),daily(1140),daily(1140),daily(1140),daily(1260),saturday(),daily(1140)],
    notes:["Dagspa må forhåndsbookes. Drop-in kun ved ledig kapasitet og med tillegg på 100 kr."]};
  // The operator does not separately confirm Christmas/new-year holiday
  // dates or individual booking inventory. Retain the prior unknown dates.
  return {hours:[oldGroup,next],exceptions:old.exceptions};
}
export function parseKragero2027(html,source,key){
  const local=day.format(new Date(source.checkedAt));
  if(key!==id||source.url!==url||local<from||local>through||
    reviewedArticleFingerprint(html,url).digest!=="a8f71b56083c0e72a4b5520cc36f810d7c38cc27a555eba4e7e00e6e6900a155")
    throw Error("Kragerø Resort Spa current and January editions changed; re-review");
  return programme(source);
}
export function kragero2027Route(facility,now){
  if(facility.id!==id||day.format(now)<from||day.format(now)>through)return;
  return {id,url:key=>key===id?url:undefined,through,parse:parseKragero2027,
    matches(f,s){
      if(f.name!==name||f.operator!=="Kragerø Resort"||f.municipalityCode!=="4014"||f.sections.length!==1||
        s.name!==name||s.id!==id||s.website!==website||s.address!=="Stabbestadveien 1, 3788 Stabbestad"||
        !same(s.location,[58.84812075821773,9.39962814317771])||s.environment!=="indoor"||f.upcoming||s.memberSwimming||
        s.nonPublicAccess||s.reservationOnly||s.closure||s.statusRequired||s.outdoorStatusRequired||s.holidays.length||
        s.sources.hoursSupplement||s.sources.specialHours)return false;
      const p=s.sources.hours;
      if(p?.url!==url||!(Date.parse(p.checkedAt)<=+now))return false;
      return [prior(p),programme(p)].some(candidate=>same(s.hours,candidate.hours)&&same(s.exceptions,candidate.exceptions));
    }};
}
