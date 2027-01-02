import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://askoyhallene.no/arenaer/askoy-arena/";
export const askoyGym135={
 sectionId:"no-askoy-arena",website,url:website,checkedAt:"2027-01-02T02:51:21.584Z",
 sha256:"055124b1405d1f8b463084cfd8562345fdc28a28f7bece0d7155596569a09015",
 completed:{url:"https://byggeprosjekter.bygg.no/2026-vestland/myrane-idrettshall-og-svommeanlegg/2931505",checkedAt:"2027-01-02T02:51:22.977Z",sha256:"5a5d8e16d9232a455aeca4234caf602a2635fcb7445592d2fbaa09fe592bf48a"},
 visitor:{url:"https://askoyhallene.no/besok/",checkedAt:"2027-01-02T02:50:47.402Z",sha256:"9f8036fa8add582bf12d01cc6393d50613afbd2550da793c1649f25187468dee"},
 destination:["Askøy Arena","Askøyhallene KF","4627","Askøy Arena","Søre Myrane 12, 5300 Kleppestø","indoor",false],
 location:[60.415561245378164,5.221345952287781],
 guidance:"Askøy Arena har et separat styrketreningsrom på 100 m², med blant annet vekttreningsutstyr, romaskiner og tredemøller. Operatørens anleggsoversikt beskriver dette som trimrom for egentrening for lag tilknyttet IRA, ikke ordinært offentlig treningssenter for individuelle badegjester. Avklar adgang og vilkår med arenaen; dette gjelder ikke fravær av treningsutstyr. Klatrehallen er et eget tilbud. Ny kontroll senest 30. juni 2027."
};
export function applyAskoyGym135(market,f,s,entry,checkedAt){
 const r=askoyGym135,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.completed.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   f.directory!=="https://askoyhallene.no/kontakt/"||entry.facility.directory!==f.directory||
   !isDeepStrictEqual(s.amenities.gym,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 s.amenities.gym={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.completed.url))s.visit.links.push({title:"Dokumentert ferdig arena med styrketreningsrom (2026)",url:r.completed.url});
 return true;
}
