import { isDeepStrictEqual as same } from "node:util";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { load } from "cheerio";
export const virumSubscriptionSource="https://virumsvoemmehal.ltk.dk/abonnement/abonnement";
const url=virumSubscriptionSource,site="https://www.virumsvoemmehal.ltk.dk/",id="dk-virum-svoemmehal",name="Virum Svømmehal";
const reviewed="2026-12-31",from="2027-01-04",through="2027-06-26",local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Copenhagen"});
const digest="99a5efaec69fea58c0ecc395c52ac588753c6d38658aafbde4c448d3ffee8acf";
const subscriber="Kun for abonnenter med aftalt ugentlig tid.";
const adultSubscriber="Kun for abonnenter over 16 år med aftalt ugentlig tid.";
const morning="Kun med abonnement til morgensvømning.";
const slot=(start,end,note)=>({start,end,restricted:true,note});
const at=(hours,note=subscriber)=>hours.map(h=>slot(h*60,h*60+50,note));
function programme(source) {
  const fixed=[at([15,17]),at([17,18,19],adultSubscriber),
    [slot(585,635,subscriber),...at([17,18])],[...at([14]),...at([17,18,19,20],adultSubscriber)],
    at([16,18]),at([8,9,10,11]),[]];
  const mornings=Array.from({length:7},(_,i)=>[0,2,4].includes(i)?[slot(390,480,morning)]:[]);
  const common={source,kind:"swim",validFrom:from,validTo:through,notes:[],facilityOnly:true};
  return {hours:[{...common,label:"Abonnement – fast ugentlig svømmetid (50 min.)",week:fixed},
      {...common,label:"Morgensvømning – abonnement",week:mornings},
      {source,kind:"entry",label:"Ingen offentlig drop-in",validFrom:from,validTo:through,week:Array(7).fill(null),notes:[
        "Alle viste tider er for abonnenter med en aftalt svømmetid. Der er ikke almindelig drop-in-adgang.",
        "Hold kan aflyses eller flyttes af svømmehallen. De særskilte familiehold og eventuelle ferieændringer skal bekræftes hos svømmehallen.",
        "Morgensvømning kræver særskilt morgensvømningsabonnement. Omklædning og sauna kan anvendes før og efter fast svømmetid."]}],
    exceptions:[]};
}
function need(ok,why){if(!ok)throw Error("Virum subscription programme needs review: "+why);}
export function parseVirumSubscription(html,source,key){
  const d=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(key===id&&source.url===url&&d>=reviewed&&d<=through,"identity or date");
  const p=reviewedArticleFingerprint(html,url),$=load(html);
  need(p.title==="Abonnement"&&p.canonical===url&&p.digest===digest&&!$("[role=alert],meta[http-equiv=refresh i]").length,"changed subscription article");
  return programme(source);
}
export function virumSubscriptionRoute(facility,now){
  if(facility.id!==id||local.format(now)<reviewed)return;
  return {id,url,through,shareEvidence:true,matches(f,s){
    const source=s.sources?.hours;
    if(f.id!==id||f.name!==name||(f.operator??"")!==""||f.municipalityCode!=="173"||f.sections?.length!==1||f.sections[0]!==s||
      s.id!==id||s.name!==name||s.website!==site||s.address!=="Askevænget 10, 2830 Virum"||s.environment!=="indoor"||
      f.hotel||f.upcoming||s.reservationOnly||s.nonPublicAccess||s.statusRequired||s.outdoorStatusRequired||
      s.closure||s.holidays?.length||s.notices?.length||s.sources?.specialHours||s.sources?.hoursSupplement)return false;
    if(!s.memberSwimming&&same(source,{url:site,checkedAt:""})&&same(s.hours,[])&&same(s.exceptions,[]))return true;
    if(source?.url!==url||!(Date.parse(source.checkedAt)<=+now))return false;
    const p=programme(source);
    return same(s.hours,p.hours)&&same(s.exceptions,p.exceptions);
  },parse:parseVirumSubscription,applyDetails(_f,s){s.memberSwimming=true;}};
}
