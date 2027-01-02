import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.froya.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/froyahallene/svommehall/";
export const froyaAbsence134={
 sectionId:"no-froya-svommehall",website:url,url,checkedAt:"2027-01-02T02:33:57.412Z",
 sha256:"b2f84ccb0e30a676dfd9c10483b36e99a3d8419ebd4703129dcd1f9983dbfe67",
 tourism:{url:"https://visitfroya.no/opplevelser/sv%C3%B8mmehallen",checkedAt:"2027-01-02T02:33:56.400Z",sha256:"c0a85cef2aeb5d0dd8ece7da8627eb8aada4db7e152379cc9dbd553dbd2a7f54"},
 technical:{url:"https://www.mercell.com/m/file/GetFile.ashx?id=105891303&version=0",checkedAt:"2027-01-02T02:33:55.665Z",sha256:"9c737e2ac9e5940f0576e06c7c0983350866c5f94b0f7655aabfec878adf8ed4",pages:[1,3,4,7]},
 destination:["Frøya svømmehall","Frøya kommune","5014","Frøya svømmehall","Rådhusgata 15, 7260 Sistranda","indoor",false],
 location:[63.73018743472496,8.82725304866931],
 guidance:"Brannrådgiverens dokumentasjon av eksisterende anlegg ved Sistranda beskriver svømmehall, terapibad, garderober og badstuer, med uendret planløsning i bassenghallene ved ombyggingen. Kommunens driftsmelding oppgir hovedbasseng og eget, inntil videre stengt terapibad; Visitfrøya beskriver samme badeanlegg. Eget varmt boblekar eller boblebasseng utover disse er ikke del av det dokumenterte anlegget. Ikke en vurdering av integrerte dyser eller fremtidig nytt bad. Ny kontroll senest 30. juni 2027."
};
export function applyFroyaAbsence134(market,f,s,entry,checkedAt){
 const r=froyaAbsence134,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==url||entry.facility.directory!==url||s.poolCount!==undefined||s.pools.length!==2||
   s.pools.filter(p=>p.name==="Hovedbasseng"&&p.length===25).length!==1||s.pools.filter(p=>p.name==="Terapibasseng"&&p.kind==="leisure").length!==1||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.technical.url))s.visit.links.push({title:"Frøya svømmehall – teknisk dokumentasjon av eksisterende anlegg",url:r.technical.url});
 return true;
}
