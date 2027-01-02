import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.bergen.kommune.no/innbyggerhjelpen/kultur-idrett-og-fritid/idrett/idrettsanlegg/apningstider-svommehaller";
const registry="https://backoffice.anleggsregisteret.no/map-search";
const owner={url,checkedAt:"2027-01-02T02:57:07.760Z",sha256:"4c07d7efe13cbb83cc0c4343d0ac441dafcf8fbd61ba1ee1b90e17b37359d7cd"};
export const bergenAbsence135=[
 {sectionId:"no-slatthaughallen",website:url,url,checkedAt:owner.checkedAt,owner,
  independent:{url:"https://www.idrettsarena.no/33-fylke/vestland/710-slatthaughallen.html",checkedAt:"2027-01-02T02:57:56.817Z",sha256:"c42caa04a23bb90afa6f5e9e4eb32a7f5cf9d1136bf327bc730eeba61184be7f"},
  booking:{url:"https://site1.aktiv-kommune.no/bergen/bookingfrontend/?menuaction=bookingfrontend.uibuilding.show&id=22",checkedAt:"2027-01-02T02:55:43.054Z",digest:"15b840db419ee03fef71d943e62f0e8982c6d46afc2e03ea5d99c6dd6ceeee75"},
  registry:{url:registry,id:"1470",name:"Slåtthaug idrettsanlegg svømmebasseng",checkedAt:"2027-01-02T02:56:43.938Z",sha256:"d9c568f37e753b9ece0a3974ea4f80cc1afa11ed7ec3073ddc93dc88c8f66309",location:[60.308501566583516,5.359085857547928]},
  destination:["Slåtthaughallen","Bergen kommune","4601","Slåtthaughallen","Slåtthaugvegen 142, 5222 Nesttun","indoor",false],location:[60.3084016,5.3592117],
  guidance:"Bergen kommunes komplette anleggsbeskrivelse oppgir ett 25-meters svømmebasseng i Slåtthaughallen. Idrettsarena og det aktive Anleggsregisteret bekrefter dette eksisterende bassenget. Eget varmt boblekar eller boblebasseng er ikke del av det dokumenterte ordinære anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift. Ny kontroll senest 30. juni 2027."},
 {sectionId:"no-astveit-svommehall",website:url,url,checkedAt:owner.checkedAt,owner,
  independent:{url:"https://www.idrettsarena.no/14-fylke/hordaland/20-astveithallen.html",checkedAt:"2027-01-02T02:57:56.652Z",sha256:"16f9a2e92a107a75d884b479a0910f99dd6b82ae58b8ccf45d4e1b529be18e4c"},
  registry:{url:registry,id:"24140",name:"Åstveit svømmehall",checkedAt:"2027-01-02T02:56:47.533Z",sha256:"66d5af17cc8c0ce8f4124dde12e8967cba4a10a4c08af22ab0f10d8837719229",location:[60.455016955900284,5.310554057515283]},
  destination:["Åstveit svømmehall","Bergen kommune","4601","Åstveit svømmehall","Tertnesveien 31, 5113 Bergen","indoor",false],location:[60.455137,5.310751],
  guidance:"Bergen kommune beskriver ordinært 25-metersbasseng i Åstveithallen. Idrettsarena sin komplette hallomtale og det aktive Anleggsregisteret bekrefter det eksisterende bassenget. Eget varmt boblekar eller boblebasseng er ikke del av det dokumenterte ordinære anlegget. Dette sier ikke om vanlige massasjedyser finnes, eller dagens temperatur og drift; gjelder ikke andre anlegg i Åsane. Ny kontroll senest 30. juni 2027."}
];
export function applyBergenAbsence135(market,f,s,entry,checkedAt){
 const r=bergenAbsence135.find(x=>x.sectionId===s.id),at=Date.parse(checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.independent.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||s.poolCount!==undefined||s.pools.length!==1||
   s.pools[0].name!=="Hovedbasseng"||s.pools[0].length!==25||s.pools[0].kind!=="lap"||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const link of [{title:"Anleggsregisteret – anleggsnr. "+r.registry.id,url:registry},{title:"Idrettsarena – hallbeskrivelse",url:r.independent.url},...(r.booking?[{title:"Bergen kommune – komplett anleggsbeskrivelse",url:r.booking.url}]:[])])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
