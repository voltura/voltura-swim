import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";

const id="no-austratt-svommehall",name="Austrått svømmehall",url="https://www.sandnes.kommune.no/artikkel/austraatt-svoemmehall";
const website="https://austratt.actorsmartbook.no/",from="2026-12-31",through="2027-01-31";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const week=[[{start:360,end:840},{start:960,end:1260}],...Array.from({length:4},()=>[{start:360,end:1260}]),null,null];
const notes=["På hverdager skal alle ut av bassengene kl. 21:00; mandag stengt kl. 14:00–16:00.",
  "I helgene er det kapasitetsstyrte puljer 10:00–11:30, 12:00–13:30, 14:00–15:30 og 16:00–18:30. Puljeslutt er fristen for å forlate garderoben, ikke en bekreftet tid i vannet."];
const label="Publikumsbading";
const dates=Array.from({length:11},(_,i)=>new Date(Date.UTC(2026,11,24+i)).toISOString().slice(0,10));
const rule=day=>({kind:"swim",label,from:day,to:day});
function programme(source,current) {
  const unknown=day=>({...rule(day),unconfirmed:true});
  const closed=day=>({...rule(day),intervals:[]});
  // 26 December also uses the Sunday changing-room exit/pulje system.
  // Don't convert that to a confirmed water-out time.
  const exceptions=current?dates.flatMap(day=>{
    if(["2026-12-24","2026-12-25","2026-12-31","2027-01-01"].includes(day))return [closed(day)];
    if(["2026-12-26","2026-12-27","2027-01-02","2027-01-03"].includes(day))return [unknown(day)];
    return []; // The operator explicitly says ordinary opening for other dates.
  }):dates.map(unknown);
  return {hours:[{label,kind:"swim",week:structuredClone(week),validFrom:"2026-12-10",validTo:current?through:"2027-01-17",
    notes:[...notes,...(current?["26. desember er anlegget åpent 10.00–18.30 med søndagspuljer; sluttid i vannet er ikke oppgitt.",
      "På hverdager i juleferien er banene som ellers brukes til skoleundervisning kl. 08.00–16.00 tilgjengelige for publikum."]:[])],source}],exceptions};
}
function need(ok,why) {if(!ok)throw Error("Austrått current Christmas programme needs review: "+why);}
export function parseAustrattCurrent(html,source,key) {
  const day=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(key===id&&source.url===url&&day>=from&&day<=through,"edition");
  const x=reviewedArticleFingerprint(html,url);
  need(x.title==="Austrått svømmehall - Sandnes kommune"&&x.canonical===""&&x.digest==="a2937e0407412eb51078ff1434cc97ee726768a99180f5706a607c24f5bad836"&&
    !load(html)("[role=alert],meta[http-equiv=refresh i]").length,"changed operator article");
  return programme(source,true);
}
export function austrattCurrentRoute(facility,now) {
  if(facility.id!==id||local.format(now)<from)return;
  return {id,url:key=>key===id?url:undefined,through,filtersWhenUnmatched:true,
    matches(f,s) {
      const prior=s.sources?.hours;
      if(f.id!==id||f.name!==name||f.operator!=="Sandnes kommune"||f.municipalityCode!=="1108"||
        f.sections.length!==1||s.id!==id||s.name!==name||s.website!==website||s.address!=="Kjervastadveien 2, 4325 Sandnes, Norge"||
        s.environment!=="indoor"||f.upcoming||s.closure||s.reservationOnly||s.memberSwimming||s.nonPublicAccess||
        s.holidays?.length||s.notices?.length||s.sources?.specialHours||s.sources?.hoursSupplement||
        prior?.url!==url||!(Date.parse(prior.checkedAt)<=+now))return false;
      return [false,true].some(current=>{
        const expected=programme(prior,current);
        return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions);
      });
    },parse:parseAustrattCurrent
  };
}
