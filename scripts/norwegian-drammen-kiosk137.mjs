import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The current hours page links the dated 17 December 2025 board decision.
// Its yearless "05.01" is NOT evidence of a new January 2027 closure.
const hours="https://drammensbadet.no/apningstider/";
const decision="https://drammensbadet.no/stenging-av-kafedrift-ved-drammensbadet-fra-1-januar-2026/";
const location=[59.7360154,10.1999661];
export const drammenKiosk137={
 sectionId:"no-drammensbadet",website:"https://drammensbadet.no/",url:hours,checkedAt:"2027-01-02T03:49:27.138Z",
 digest:"b17cc7a9d78a8d277ca12f75b6bc6274758b507e6a55ee62a1449a4ee3044bc9",
 destination:["Drammensbadet","Drammensbadet","3301","Drammensbadet","Danvikgata 40, 3045 Drammen","mixed",false],
 decision:{url:decision,checkedAt:"2027-01-02T03:49:15.176Z",digest:"9b44d645a8a1ed54a9b5c03b5c8e2be6aa749c9afa244365561a1de3abbcc4b1"},
 proof:"Resepsjonen fortsetter med kioskutsalg.",
 note:"Den betjente kafeen er stengt; resepsjonen har et begrenset kioskutsalg. Det daterte vedtaket fra 17. desember 2025 opplyser også at medbrakt mat og drikke er tillatt i badehallen, og at servering ved badebursdager og i velværeavdelingen er et separat tilbud. Sjekk gjeldende vilkår hos Drammensbadet.",
 validTo:"2027-06-30"
};
export function applyDrammenKiosk137(market,f,s,entry,stamp){
 const r=drammenKiosk137,at=Date.parse(stamp);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,stamp)||f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||
   f.sections.length!==1||entry.facility.sections.length!==1||!same(s.location,location)||!same(entry.section.location,location)||
   s.amenities.cafe?.available!==false||s.amenities.cafe.source?.url!==hours||!s.visit?.notes||!s.visit?.links)return false;
 let changed=false;
 if(!s.visit.notes.includes(r.note)){s.visit.notes.push(r.note);changed=true;}
 for(const link of [{title:"Drammensbadet – kioskutsalg i resepsjonen",url:hours},{title:"Datert vedtak om kafédriften",url:decision}])if(!s.visit.links.some(l=>l.url===link.url)){s.visit.links.push(link);changed=true;}
 return changed;
}
