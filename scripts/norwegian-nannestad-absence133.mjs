import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.nannestad.kommune.no/tjenester/kultur-og-aktivitet/kultur-fritid-og-idrett/svommehallen/";
export const nannestadAbsence133={
 sectionId:"no-nannestad-svommehall",website:url,url,checkedAt:"2027-01-02T02:10:51.319Z",
 sha256:"30e76a84b483369ec6eaafdd3da17f50ffa7ef8b19bbd767f9d5e88eec99c261",
 lead:{url:"https://svendby.no/nannestad-svommehall",checkedAt:"2027-01-02T02:10:51.575Z",sha256:"7c77968e09c50802f549a03b336c7e2a71e362996bbfb3071783ee6d7e444413"},
 architect:{url:"https://vindveggen.no/prosjekter/nannestad-svommehall",checkedAt:"2027-01-02T02:10:51.704Z",sha256:"66b8220035c393af19071672ec1f2e9b492458526b33a7d0e4efb00e2b1855e5"},
 contractor:{url:"https://nordengen.no/referanser/nannestad-svommehall",checkedAt:"2027-01-02T02:10:51.870Z",sha256:"ae997c725a07850657eef264efd5972cbe94b32308445c3d9f3981d4ba844f07"},
 destination:["Nannestad svømmehall","Nannestad kommune","3238","Nannestad svømmehall","Smedstuvegen 6","indoor",false],
 location:[60.218384,11.018291],
 guidance:"Byggelederen Svendby dokumenterer to bassengflater i Nannestad svømmehall. Arkitekt og teknisk entreprenør beskriver 25-meters konkurransebasseng og temperert opplærings-/terapibasseng, i samsvar med kommunens gjeldende badeanvisninger. Eget varmt boblekar eller boblebasseng inngår ikke i dette dokumenterte ordinære publikumsbadet. Ikke en vurdering av integrerte dyser, private anlegg, den tilknyttede idrettshallen eller annen svømmehall. Ny kontroll senest 30. juni 2027."
};
export function applyNannestadAbsence133(market,f,s,entry,checkedAt){
 const r=nannestadAbsence133,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.contractor.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||s.poolCount!==undefined||s.pools.length!==2||
   s.pools.filter(p=>p.name==="25 m basseng"&&p.length===25&&p.kind==="lap").length!==1||s.pools.filter(p=>p.name==="Opplæringsbasseng"&&p.length===12.5&&p.kind==="teaching").length!==1||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const link of [{title:"Svendby – Nannestad svømmehall, byggeledelse",url:r.lead.url},{title:"Vindveggen – Nannestad svømmehall",url:r.architect.url},{title:"Nordengen – Nannestad svømmehall",url:r.contractor.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
