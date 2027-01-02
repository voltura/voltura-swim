import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

const website="https://ullensvang.kommune.no/tenester/kultur-idrett-og-fritid/folkebading/";
export const jondalSauna133={
 sectionId:"no-jondal-symjehall",website,url:"https://jondalidrettslag.com/symjing/offentleg-bading-sesongen-2026-2027",
 checkedAt:"2027-01-02T01:57:28.108Z",sha256:"8a97cf8dea6020284748a2f8dcabf0b22ae3fbd42b72ef950a7d34d734c15444",
 current:{url:website,checkedAt:"2027-01-02T01:57:28.675Z",sha256:"3d8bf0e660e97f2be032bd81eb6be2e66b7e75a3791521bfe239395e44ac10f8"},
 destination:["Jondal symjehall","Ullensvang kommune","4618","Jondal symjehall","Vik 7, 5627 Jondal","indoor",false],
 location:[60.27855654983145,6.253036315542718],
 guidance:"Jondal IL opplyser i invitasjonen til offentleg bading sesongen 2026–2027 at badstovene står på. Kommunen stadfestar at idrettslaget har eigne offentlege badeøkter i Jondal symjehall. Avklar tidspunkt og tilgang med arrangøren; ikkje stadfesting for alle kommunale økter, billettvilkår eller drift på besøksdagen. Ny kontroll seinast 23. juni 2027."
};
export function applyJondalSauna133(market,f,s,entry,checkedAt){
 const r=jondalSauna133,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.current.checkedAt)||at>=Date.parse("2027-06-23T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!==website||entry.facility.directory!==website||!isDeepStrictEqual(s.amenities.sauna,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.sauna={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-23",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Jondal IL – offentleg bading 2026–2027",url:r.url});
 return true;
}
