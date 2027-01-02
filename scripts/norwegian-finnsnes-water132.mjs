import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.senja.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommebasseng-og-apningstid/";
export const finnsnesWater132={
 sectionId:"no-finnsnes-folkebad",website,url:"https://www.medley.no/dokumenter/innbydelser/2026/Desember/20261205SOrreisaSKJulesvOmFinnsnesI.pdf",
 checkedAt:"2027-01-02T01:25:08.131Z",sha256:"058caa196d55d199222e101d561867a1a78a856a8a2846e078cbbd7a534cc4ba",pdfPage:1,
 destination:["Folkebadet Finnsnes","Senja kommune","5530","Folkebadet Finnsnes","Øvre Hamna 48, 9300 Finnsnes","indoor",false],
 location:[69.23469726569331,17.996697969197545],
 current:{url:website,checkedAt:"2027-01-02T01:24:43.066Z",sha256:"aaf8ced0deaf48c5458832dd531be72a858c8a18a69ed8537997ab8ddaea275a"},
 geometry:{url:"https://www.senja.kommune.no/_f/p1/i1b4f4ef9-df42-4120-8843-99ddcc690f20/anlegg-senja-kommune-eksisterende-pr-161122.pdf",checkedAt:"2026-12-31T13:26:24.553Z"},
 reviewThrough:"2027-03-31"
};
const r=finnsnesWater132;
const note="Sørreisa Svømmeklubbs stevneinnbydelse for Julesvøm 5.–6. desember 2026 på Finnsnes ungdomsskole beskriver 25-metersbassenget med seks baner og oppgitt vanntemperatur 27–28 °C. Dette er en datert nominell opplysning, ikke en sanntidsmåling eller garanti for temperaturen under offentlig bading. Ny temperaturkontroll senest 31. mars 2027.";
const link={title:"Julesvøm 2026 – publisert bassengbeskrivelse",url:r.url};
const source={url:r.url,checkedAt:r.checkedAt};
export function applyFinnsnesWater132(market,f,s,entry,checkedAt){
 const at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||!isNordicReviewDestination(market,f,s,entry,r,checkedAt)||
  !isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||s.pools.length!==1||
  s.poolCount!==undefined||!isDeepStrictEqual(s.sources.poolMeasurements,r.geometry)||!s.visit?.notes||!s.visit?.links)return false;
 const p=s.pools[0];
 if(p.name!=="Svømmebasseng"||p.kind!=="lap"||p.length!==25)return false;
 const expired=at>=Date.parse("2027-03-31T22:00:00Z");
 let changed=false;
 if(expired){
  if(isDeepStrictEqual(p.temperatureRangeApproximate,[27,28])&&isDeepStrictEqual(p.temperatureSource,source)){
   delete p.temperatureRangeApproximate;delete p.temperatureSource;changed=true;
  }
  return changed;
 }
 if(p.lanes===undefined&&p.lanesSource===undefined){
  p.lanes=6;p.lanesSource={...source};changed=true;
 }
 if(["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureRangeApproximate","temperatureApproximate"].every(k=>p[k]===undefined)){
  p.temperatureRangeApproximate=[27,28];p.temperatureSource={...source};changed=true;
 }
 if(changed){
  if(!s.visit.notes.includes(note))s.visit.notes.push(note);
  if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 }
 return changed;
}
