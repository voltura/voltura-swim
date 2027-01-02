import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.solastrandhotel.no/sola-strand-spa";
export const solaOrdinary135={
 sectionId:"no-sola-strand-spa",website:url,url,checkedAt:"2027-01-02T02:36:35.301Z",
 sha256:"814c2e0f6c142777995333eb60a747ff19cb71422a571f907a3ef10aef08025f",
 treatments:{url:"https://www.solastrandhotel.no/behandlinger-spa",checkedAt:"2027-01-02T02:36:35.936Z",sha256:"b165373f51669701d5efa3b512f399b03b506ba098c0802bce579795f8591c2a"},
 property:{url:"https://njordef.no/eiendommer/sola-strand-hotel-as",checkedAt:"2027-01-02T02:36:36.611Z",sha256:"d4d863e306064d2de5cce10d09dd4b65ac19bc04585709d0620bb64b96f05d51"},
 destination:["Sola Strand Spa","Sola Strand Hotel","1124","Sola Strand Spa","Axel Lunds veg 27, 4055 Sola","indoor",false],
 guidance:"Ordinær velværeavdeling på Sola Strand Spa har svømmebasseng, kaldtvannskulp, badstuer, fotbad og avslapningsområder, også bekreftet av eiendomsforvalter. Eget varmt boblekar er ikke oppgitt som del av vanlig velværeinngang. Spaet tilbyr derimot separat bestillbar 30-minutters Klafs hydroterapi med vannmassasje i terapibad, mot egen behandlingspris. Dette er ikke en vurdering av dyser i svømmebassenget eller tilgjengelighet på besøksdagen. Ny kontroll senest 30. juni 2027."
};
export function applySolaOrdinary135(market,f,s,entry,checkedAt){
 const r=solaOrdinary135,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.property.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,entry.section.location)||
   f.directory!=="https://www.visitnorway.com/listings/sola-strand-spa/275810/"||entry.facility.directory!==f.directory||s.poolCount!==undefined||s.pools.length!==2||
   s.pools.filter(p=>p.name==="Velværebasseng").length!==1||s.pools.filter(p=>p.name==="Kaldtvannskulp").length!==1||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const link of [{title:"Sola Strand Spa – separat bestillbar hydroterapibehandling",url:r.treatments.url},{title:"Njord Eiendomsforvaltning – Sola Strand Hotel",url:r.property.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
