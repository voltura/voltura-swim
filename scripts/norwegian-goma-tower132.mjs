import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.oppkokbadstue.no/badstuer/goma";
export const gomaTower132={
 sectionId:"no-oppkok-goma",website,url:"https://oppkokbadstue.no/magasin/ny-badstue-pa-goma-i-kristiansund",
 checkedAt:"2027-01-02T01:32:23.658Z",sha256:"b71f8f0fd5398abb4cbbc76dbcde143085147955afe7194216dc0643a29584cc",
 destination:["OPPKOK Goma","OPPKOK","1505","OPPKOK Goma",null,"indoor",true],location:[63.11734,7.749553],
 current:{url:"https://oppkokbadstue.no/badstuer/goma",checkedAt:"2027-01-02T01:32:23.984Z",sha256:"8c857a2cdf9e5f2c1a5c81a2f981b27f26d0e5af10384632020f7dda7a590f3f"},
 guidance:"OPPKOKs åpningsnyhet 19. november 2026 beskriver et stupetårn utendørs ved Goma, med hopp ned i sjøen fra oppgitte 3–5 meters høyder. Det er ikke et svømmebasseng eller en bekreftelse på at tårnet er åpent eller trygt å bruke på besøksdagen. Følg lokale regler, forhold og anvisninger. Ny kontroll senest 30. juni 2027."
};
export function applyGomaTower132(market,f,s,entry,checkedAt){
 const r=gomaTower132,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.current.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==website||entry.facility.directory!==website||s.pools.length||s.poolCount!==undefined||s.amenities.sauna?.available!==true||
   s.amenities.sauna.source?.url!==website||!s.visit?.notes||!s.visit?.links||
   s.amenities.divingTower!==undefined&&!isDeepStrictEqual(s.amenities.divingTower,{available:null}))return false;
 s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"OPPKOKs åpningsnyhet for Goma, 19. november 2026",url:r.url});
 return true;
}

export function applyGomaStandalone132(market,f,s,entry,checkedAt){
 const r=gomaTower132,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.current.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==website||entry.facility.directory!==website||s.pools.length||s.poolCount!==undefined||
   s.amenities.sauna?.available!==true||s.amenities.sauna.source?.url!==website||!s.visit?.notes||!s.visit?.links)return false;
 const guidance="OPPKOKs åpningsnyhet og aktuelle bestillingsside beskriver det separate Goma-tilbudet som ett badstuerom med garderobe og dusj, utendørs badetrapp og sjøbad. Et eget varmt boblekar eller dedikert treningsrom er ikke del av det dokumenterte bookbare badstuetilbudet. Dette sier ikke noe om andre anlegg, den offentlige strandsonen eller dagens drift. Ny kontroll senest 30. juni 2027.";
 let changed=false;
 for(const field of ["hotTub","gym"]){
  if(!isDeepStrictEqual(s.amenities[field],{available:null}))continue;
  s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};
  changed=true;
 }
 if(changed){
  if(!s.visit.notes.includes(guidance))s.visit.notes.push(guidance);
  if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"OPPKOKs åpningsnyhet for Goma, 19. november 2026",url:r.url});
 }
 return changed;
}
