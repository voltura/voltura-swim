import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.valle.kommune.no/tenester/kultur-og-fritid/fritidsbading-og-badstova/";
const owner="https://www.valle.kommune.no/aktuelt/hypermoderne-teknologi-i-valle-kultursenter.7987.aspx",registry="https://backoffice.anleggsregisteret.no/map-search";
const api="https://allemannsdata.com/wiki/api/v1/kilder/anleggsregisteret/get_facility?facility_id=31739";
export const valleRegister162={
 sectionId:"no-valle-kultursenter-symjehall",website,url:api,checkedAt:"2027-01-02T15:01:10.781Z",validTo:"2027-06-30",
 destination:["Valle kultursenter symjehall","Valle kommune","4221","Valle kultursenter symjehall","Harstadvegen 67, 4747 Valle","indoor",false],
 location:[59.19938133087565,7.531447325338759],
 witnesses:[
  {url:registry,checkedAt:"2027-01-02T14:59:33Z",proof:"Official public map-search exact 31739 record Valle kultursenter symjehall 12,5m; owner/drifter VALLE KOMMUNE, category Svømme- og stupeanlegg, Opplæringsbasseng (inne), existing, coordinates 59.193895, 7.53113, built 1971, rebuilt 2026. Detail UI renders 12 m and 8 m as whole metres while the record name expressly says 12,5m."},
  {url:api,checkedAt:"2027-01-02T15:01:10.781Z",digest:"f76342e38ad5ac1b6c6b42aebab3a645b5cb4f3f916c37e9c11d068eea10e9f0",proof:"Machine-readable Norwegian national Anleggsregisteret, publisher Kultur- og likestillingsdepartementet, via Allemannsdata, NLOD 2.0. Exact length 12.5 m, width 8 m, matching name, operator, municipality and record ID. Roof height not used as water depth."},
  {url:owner,checkedAt:"2027-01-02T15:01:10.429Z",digest:"4e54c45ffc18d1270e2a96461530d1c95338edf22ce16006bf08486ef41a3618",proof:"Municipal completed new Valle kultursenter reopening April 2026 and improved pool facilities."},
  {url:website,checkedAt:"2027-01-02T15:01:10.726Z",digest:"4fe3be62ead86ec47e4d0ff03746542235d7c116112ddc14aa0fe19cdc6bbd90",proof:"Municipality current public recreational swimming/bathing provision, same exact venue."}
 ],
 pool:{name:"Opplæringsbasseng",kind:"teaching",length:12.5,width:8},
 note:"Anleggsregisteret nr. 31739, Valle kultursenter symjehall 12,5m, oppgir 12,5 × 8 m i maskinlesbart registerutdrag frå Kultur- og likestillingsdepartementet via Allemannsdata. Den offentlege detaljvisinga viser heilmetermål, men sjølve anleggsnamnet stadfestar 12,5 m. Dette gjeld det registrerte symjebassenget, ikkje djupn, temperatur, inngang eller opningstid."
};
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
function exact(f,s,r){return f.directory===website&&f.municipality==="Valle"&&same(s.location,r.location)&&Array.isArray(s.pools)&&s.pools.length===0&&s.sources?.poolMeasurements===undefined;}
export function applyValleRegister162(market,f,s,entry,time){
 const r=valleRegister162,at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>r.validTo||f.sections.length!==1||f.sections[0]!==s||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!exact(f,s,r)||!exact(entry.facility,entry.section,r)||!Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links))return false;
 s.pools=[structuredClone(r.pool)];s.sources.poolMeasurements={url:api,checkedAt:r.checkedAt};
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 for(const l of [{title:"Anleggsregisteret nr. 31739 – offentleg oppslag",url:registry},{title:"Registrerte eksakte bassengmål, nasjonalt register via Allemannsdata",url:api}])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
