import { createHash } from "node:crypto";
import { isDeepStrictEqual as same } from "node:util";
import { load } from "cheerio";
import { reviewedArticleFingerprint } from "./nordic-review-article-source.mjs";
import { fetchNordicSource } from "./nordic-source-resilience.mjs";
import { fetchSourceResponse,readSourceResponse } from "./source-response.mjs";

const id="no-meloy-fritidsbad",name="Meløy fritidsbad",url="https://www.meloy.kommune.no/fritidsbad";
const school="https://www.meloy.kommune.no/globalassets/dokumentarkiv/barnehage-og-skole/skole-og-barnehagerute/lokal-forskrift-om-skolerute-for-skolearet-2025-2027-for-grunnskolene-i-meloy-kommune.pdf";
const schoolHash="638f42a0bb4ff70554a7a29bdba78ce9c128a1aed145afc2e4d67331bfd609ff";
const from="2026-12-31",through="2027-01-31",restart="2027-01-06";
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const week=[
  [],[{start:960,end:1230}],[{start:720,end:780,restricted:true,note:"Babybading 0-1 år"}],
  [{start:960,end:1110},{start:1110,end:1230,restricted:true,note:"Voksenbad"}],[{start:900,end:1170}],[],[]
];
function oldProgramme(source) {
  return {hours:[{kind:"swim",label:"Publikumsbading",facilityOnly:true,week:structuredClone(week),validFrom:"2026-12-11",
    validTo:"2026-12-18",notes:[],source}],exceptions:[]};
}
function programme(source) {
  const ordinary=structuredClone(week);
  ordinary[3][1].note="Voksenbad; revmatikere kl. 19.00–20.30.";
  const base={source,validFrom:restart,validTo:through};
  const notes=["Babybading (0–1 år) og seniorsvømming starter igjen onsdag 6. januar; seniortid er ikke oppgitt.",
    "Babybading følger skoleruta. Kommunens skolerute bekrefter første skoledag 4. januar og ingen januarferie etter oppstart.",
    "Publiserte juløkter er særskilt angitt. Øvrige tider fram til 6. januar er ikke bekreftet. Siste innslipp er ikke oppgitt."];
  const exceptions=[["2026-12-18",900,1170],["2026-12-22",960,1230],["2026-12-29",960,1230]].map(([day,start,end])=>({kind:"swim",from:day,to:day,intervals:[{start,end}]}));
  return {hours:[{kind:"swim",label:"Publikumsbading",facilityOnly:true,week:ordinary,notes,...base},
    {kind:"entry",label:"Siste innslipp ikke oppgitt",week:Array(7).fill(null),notes:[],...base}],exceptions,
    hoursSupplement:{...source,url:school}};
}
function need(ok,reason) {if(!ok)throw Error("Meløy current programme needs review: "+reason);}
export function parseMeloyCurrent(html,source,key,pdfDigest) {
  const day=Number.isFinite(Date.parse(source?.checkedAt))?local.format(new Date(source.checkedAt)):"";
  need(key===id&&source.url===url&&day>=from&&day<=through,"edition");
  const x=reviewedArticleFingerprint(html,url);
  need(x.title===name&&x.canonical===""&&x.digest==="e7b2d16a10c228e6adac62a982f7fdba343b6386d94062be3580601ceeb0ace1"&&
    !load(html)("[role=alert],meta[http-equiv=refresh i]").length,"changed operator article");
  need(pdfDigest===schoolHash,"school-calendar document changed");
  return programme(source);
}
export function meloyCurrentRoute(facility,now) {
  if(facility.id!==id||local.format(now)<from)return;
  return {id,url:key=>key===id?url:undefined,extraUrl:school,through,filtersWhenUnmatched:true,
    matches(f,s) {
      const prior=s.sources?.hours;
      if(f.id!==id||f.name!==name||f.operator!=="Meløy kommune"||f.municipalityCode!=="1837"||
        f.sections.length!==1||s.id!==id||s.name!==name||s.website!==url||s.address!=="Ørnesveien 9, 8160 Glomfjord"||
        s.environment!=="indoor"||f.upcoming||s.closure||s.reservationOnly||s.memberSwimming||s.nonPublicAccess||
        s.holidays?.length||s.notices?.length||s.sources?.specialHours||prior?.url!==url||!(Date.parse(prior.checkedAt)<=+now))return false;
      const expected=s.sources.hoursSupplement?programme(prior):oldProgramme(prior);
      return same(s.hours,expected.hours)&&same(s.exceptions,expected.exceptions)&&same(s.sources.hoursSupplement,expected.hoursSupplement);
    },
    async collectTimetable(source,fetchImpl) {
      const response=await fetchSourceResponse(school,{signal:AbortSignal.timeout(12000)},
        (destination,options)=>fetchImpl(destination.href,options));
      if(!response.ok||!/^application\/pdf(?:$|;)/iu.test(response.headers.get("content-type")??"")) {
        await response.body?.cancel();throw Error("Reviewed Meløy school calendar unavailable");
      }
      const digest=createHash("sha256").update(await readSourceResponse(response,"bytes")).digest("hex");
      return parseMeloyCurrent(await fetchNordicSource(url,{fetchImpl}),source,id,digest);
    }
  };
}
