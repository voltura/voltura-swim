import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

const website="https://svom.no/svommehall/giskehallen-svommehall";
export const giskeTower133={
 sectionId:"no-giskehallen-svommehall",website,url:"https://arkitekt.modena.no/referanser/giskehallen/",
 checkedAt:"2027-01-02T01:45:24.349Z",sha256:"544e4fc718537f6bd422684d81d7c48401683b16fd1afdfaf5c93d1b8344d5aa",
 destination:["Giskehallen svømmehall","Sandnes kommune","1108","Giskehallen svømmehall","Jønningheiveien 47, 4316 Sandnes","indoor",false],
 current:{url:"https://www.sandnes.kommune.no/artikkel/giske-svoemmehall",checkedAt:"2027-01-02T01:43:29.748Z",sha256:"d3504d90941edc72a30e41bd89a24821ba92afc24ba211330e86333e3501163e"},
 image:{url:"https://arkitekt.modena.no/_next/image?url=https%3A%2F%2Fcms.modena.no%2Fapi%2Fimages%2Ffile%2FArkipartner%252B-%252BGiskehallen%252B-%252B300EDIT.jpg%3Fupdated%3D2026-10-23T08%253A44%253A25.535Z&w=3840&q=82",sha256:"6c8dcc7028d7a75466db8691434e29fa0092987737aad9278b2dc03570043f01",caption:"Konkurransebassenget i Giskehallen med stupetårn."},
 guidance:"Bassengleverandøren Modena viser et fast stupetårn med trapp ved det navngitte konkurransebassenget i Giskehallen. Sandnes kommune beskriver fortsatt et 25-metersbasseng i denne hallen. Høyde, tilgjengelighet og bruk på besøksdagen er ikke bekreftet. Ny kontroll senest 30. juni 2027.",
 laneConflict:"Sandnes kommune oppgir seks baner, mens tidligere bassengopplysninger og den publiserte prosjektfotograferingen viser fem startplasser. Antall baner er ikke avklart; tidligere registrerte fem beholdes inntil opplysningene kan samordnes."
};
export function applyGiskeTower133(market,f,s,entry,checkedAt){
 const r=giskeTower133,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,entry.section.location)||
   f.directory!=="https://svom.no/svommehaller/sandnes"||entry.facility.directory!==f.directory||
   s.pools.length!==1||s.pools[0].name!=="25 m basseng"||s.pools[0].kind!=="lap"||s.pools[0].length!==25||
   s.amenities.divingTower!==undefined&&!isDeepStrictEqual(s.amenities.divingTower,{available:null})||
   !s.visit?.notes||!s.visit?.links)return false;
 s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const note of [r.guidance,...s.pools[0].lanes===5&&s.pools[0].lanesSource?.url===website?[r.laneConflict]:[]])if(!s.visit.notes.includes(note))s.visit.notes.push(note);
 for(const link of [{title:"Modena – Giskehallen, bassengprosjekt med stupetårn",url:r.url},{title:"Sandnes kommune – Giske svømmehall",url:r.current.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
