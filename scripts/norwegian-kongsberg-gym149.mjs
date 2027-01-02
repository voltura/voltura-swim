import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://kongsberg.kommune.no/artikkel/idretts--og-svoemmehall";
export const kongsbergGym149={
 sectionId:"no-kongsberg-svommehall",website,directory:website,
 destination:["Kongsberg svømmehall","Kongsberg kommune","3303","Kongsberg svømmehall","Glabak 14, 3611 Kongsberg","indoor",false],
 location:[59.6715924,9.6420318],
 url:"https://www.actic.no/kongsberg/",checkedAt:"2027-01-02T09:07:21.365Z",articleCheckedAt:"2027-01-02T09:06:39.718Z",digest:"7b8cbc7b302b4bf882130a809464934732902a836f353f0785abb2289639c4ff",
 proof:"Treningssenteret her i Glabakveien 14 vil derfor stenges førstkommende fredag, den 6. mai 2022.",
 currentPool:{url:website,checkedAt:"2027-01-02T09:06:39.539Z",digest:"7537d2a9d6f4b35c5c40d8da14dafbbcf11b673702e5128b38658bee2bedcc46"},
 currentHall:{url:"https://www.kongsberg.kommune.no/artikkel/Idrettshallen",checkedAt:"2027-01-02T09:06:39.494Z",digest:"0e856460a5f1e9ecb303fcc4b5a37d12c9be7d2b70e0dc0018dfddd05a97ce84"},
 currentSuccessor:{url:"https://kongsberg.spenst.no/",checkedAt:"2027-01-02T09:07:21.365Z",digest:"fde30a7b2810d84a4af1a5aa55d75ba25c58cff806241f44786eedf3789ec956"},
 guidance:"Det tidlegare treningssenteret Actic på Glabak 14 vart stengt 6. mai 2022; medlemskap vart overført til Sense. Kommunens aktuelle ordinære svømmehall har basseng og badstuer, og idrettshallen har ballbaner. Sense/Spenst oppgir no treningssenter i Reinsgate 2 og Stasjonsbakken 4. Eige treningssenter er ikkje del av det dokumenterte ordinære badet; separate treningssentra er ikkje inkludert. Ny kontroll seinast 30. juni 2027."
};
function exact(s){
 const p=s.pools?.[0];
 return s.poolCount===undefined&&s.pools?.length===1&&p.name==="Svømmebasseng"&&p.kind==="lap"&&p.length===25&&p.width===12.5&&same(s.sources?.poolMeasurements,{url:website,checkedAt:"2026-12-31T10:10:00.000Z"});
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyKongsbergGym149(market,f,s,entry,time){
 const r=kongsbergGym149,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   !exact(s)||!exact(entry.section)||!unknown(s.amenities.gym)||!unknown(entry.section.amenities.gym))return false;
 s.amenities.gym={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
