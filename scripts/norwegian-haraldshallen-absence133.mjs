import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.haugesund.kommune.no/kultur-og-fritid/fritid/svommehall/";
export const haraldshallenAbsence133={
 sectionId:"no-haraldshallen-svommehall",website:url,url,checkedAt:"2027-01-02T01:51:07.225Z",
 sha256:"fec614458aab477b63696e3ff167741d05f06bb3cc159839deec26f75a4b7703",
 destination:["Haraldshallen svømmehall","Haugesund kommune","1106","Haraldshallen svømmehall","Hanne Hauglands veg 8, 5519 Haugesund","indoor",false],
 location:[59.4236543,5.2799081],
 activity:{url:"https://aktivihaugesund.no/aktiviteter/haraldshallen-svommehall",checkedAt:"2027-01-02T01:51:07.840Z",sha256:"df96a70c6299dfe3af05c88b979b95ae114b74bcbb7add216143625820fb8cea"},
 registry:{url:"https://backoffice.anleggsregisteret.no/map-search",checkedAt:"2027-01-02T01:51:34.686Z",sha256:"ef6e6de3cd4bbc45ffd32f5933150be297265eb13ecf0d3a4d7d1560e794edff",id:"27501",name:"Haraldshallen svømmehall",type:"Trenings-/konkurransebasseng (inne)",owner:"HAUGESUND KOMMUNE",location:[59.423569,5.279894],status:"Eksisterende",nominal:[25,12]},
 guidance:"Haugesund kommune oppgir ett 25 × 12,5 m svømmebasseng, 3 m stupetårn og badstue i Haraldshallen. Aktiv i Haugesund og det nasjonale Anleggsregisteret bekrefter dette anlegget. Eget varmt boblekar eller boblebasseng er ikke en del av det dokumenterte ordinære publikumsbadet. Herregarderobens badstue er oppgitt ute av drift. Dette avklarer ikke integrerte massasjedyser, det separate MOVA-tilbudet, private anlegg eller dagens drift. Ny kontroll senest 30. juni 2027."
};
export function applyHaraldshallenAbsence133(market,f,s,entry,checkedAt){
 const r=haraldshallenAbsence133,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.registry.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==url||entry.facility.directory!==url||s.poolCount!==undefined||s.pools.length!==1||
   s.pools[0].name!=="Svømmebasseng"||s.pools[0].length!==25||s.pools[0].width!==12.5||s.pools[0].kind!=="lap"||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const link of [{title:"Aktiv i Haugesund – Haraldshallen svømmehall",url:r.activity.url},{title:"Anleggsregisteret – anleggsnr. "+r.registry.id,url:r.registry.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
