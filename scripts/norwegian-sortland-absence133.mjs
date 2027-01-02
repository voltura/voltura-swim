import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/svommehall/";
export const sortlandAbsence133={
 sectionId:"no-sortlandshallen-svommehall",website:url,url,checkedAt:"2027-01-02T02:07:00.560Z",
 sha256:"e7223da671bc85aa0a53fac5a1fa5a9aa0dccbbe12cc0602ac2f97d2ba10e3db",
 directory:{url:"https://www.sortland.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettshaller/sortlandshallen/",checkedAt:"2027-01-02T02:06:44.988Z",sha256:"9a5273f8671bb564939a1555c40e1555b7f4c2776c4e7c7633e5a2be1fa47ba5"},
 booking:{url:"https://www.gibbs.no/listing/sortlandshallen-basseng/",checkedAt:"2027-01-02T02:06:46.472Z",sha256:"3f1c77131e067f12533fe415dde424934857c36eb8bcb1b3287a6529bc2373b0"},
 independent:{url:"https://www.idrettsarena.no/22-fylke/nordland/454-sortlandshallen.html",checkedAt:"2027-01-02T02:06:47.226Z",sha256:"ec0a30ee6fb2cca86f58ba94d485e49f2ca85286f1df6efe208f0bd7e12d8fc7"},
 destination:["Sortlandshallen svømmehall","Sortland kommune","1870","Sortlandshallen svømmehall","Skolegata 5, 8400 Sortland, Norge","indoor",false],
 location:[68.6961555,15.4072361],
 guidance:"Sortland kommune og hallens egen bookingoppføring beskriver de to ordinære bassengene: 25-meters svømmebasseng og plaskebasseng. Idrettsarena sin anleggsomtale beskriver de samme to bassengene. Eget varmt boblekar eller boblebasseng er ikke dokumentert som del av dette ordinære publikumsbadet. Ikke en vurdering av integrerte dyser eller andre anlegg, som det særskilte terapibassenget i kommunen. Ny kontroll senest 30. juni 2027."
};
export function applySortlandAbsence133(market,f,s,entry,checkedAt){
 const r=sortlandAbsence133,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||s.poolCount!==undefined||s.pools.length!==2||
   s.pools.filter(p=>p.name==="25-meters basseng"&&p.length===25).length!==1||s.pools.filter(p=>p.name==="Plaske-basseng"&&p.kind==="leisure").length!==1||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const link of [{title:"Sortland kommune – komplett halloversikt",url:r.directory.url},{title:"Sortlandshallen – bassengbooking",url:r.booking.url},{title:"Idrettsarena – Sortlandshallen",url:r.independent.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
