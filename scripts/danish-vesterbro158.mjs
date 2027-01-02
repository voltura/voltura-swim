import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://svoemkbh.kk.dk/swimming-facilities/swimming-centres/vesterbro",url="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller/vesterbro",dir="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller",media="https://vogm.dk/wp-content/uploads/";
export const vesterbro158={
 sectionId:"dk-vesterbro",website,directory:dir,destination:["Vesterbro Svømmehal","Københavns Kommune","101","Vesterbro Svømmehal","Angelgade 4, 1765 København V","indoor",false],url,
 checkedAt:"2027-01-02T13:13:40.741Z",verifiedAt:"2027-01-02T13:14:30Z",digest:"9547bca8c2748b7763d108b0244cd791d9bfe1ef1f3612431cbadac930779695",
 contractor:{url:"https://vogm.dk/projekter/vesterbro-svoemmehal-renovering/",checkedAt:"2027-01-02T13:13:40.825Z",digest:"ce4ca5fbae512f9858f879e9efb93ea44ad4bbaa1faca3761562c9fd990da851"},
 photos:[{url:media+"IMG_7366-1024x768.jpg",sha256:"0b299f0ed91c3da4bc17b00ea6d0eda3d74ce54cdb9a2d641dc519d5b4fb928c",scope:"Refilled 25m pool in final renovation phase from raised board, whole sole basin and pool deck"},{url:media+"IMG_7380-scaled.jpg",sha256:"000dab1d7c1fda02954f53e155cf4fe75ac715a5e3f351b88502bf3562b708d8",scope:"Same refilled basin from near low deck with raised green springboard above"},{url:media+"IMG_3378-1-scaled.jpg",sha256:"e49d655996cd70cdcc80e0206449bfe6b634253706f0bc9d438af62b2f932019",scope:"Opposite whole pool level during renovation, no second basin or diving platform"}],
 fields:{divingTower:{available:false,guidance:"Den genåbnede Vesterbro Svømmehal har ifølge kommunens aktuelle oversigt et 25 m bassin med seks baner samt 1 og 3 meter vipper. Renoveringsentreprenørens fotos af det genetablerede bassin viser vipperne og hele bassinrummet, ikke et fast udspringstårn. Det er ikke en bekræftelse af aktuelle springregler eller tilgængelighed."},hotTub:{available:false,guidance:"Kommunens aktuelle facilitetsoversigt for den genåbnede Vesterbro Svømmehal angiver ét 25 m bassin og saunaer. Renoveringsentreprenørens fotos viser det fulde svømmerum med det ene bassin og tilhørende dæk, uden et særskilt varmt boblebad. Det gælder svømmehallens badeområde, ikke andre faciliteter i området."}}
};
const pin=s=>same(s.location,[55.6646001,12.5390911])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["Motionsbassin","lap",25]]);
const unknown=a=>a===undefined||same(a,{available:null});
const oldTrue={available:true,source:{url:website,checkedAt:"2026-12-07T18:34:10.479Z"}};
const withdrawn={available:null,source:{url,checkedAt:"2026-12-30T08:40:10.287Z"}};
const allowed=(a,k)=>unknown(a)||k==="divingTower"&&(same(a,oldTrue)||same(a,withdrawn));
export function applyVesterbro158(market,f,s,entry,time){
 const r=vesterbro158,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section))return false;
 let changed=false;
 for(const [field,v] of Object.entries(r.fields))if(allowed(s.amenities[field],field)&&allowed(entry.section.amenities[field],field)){s.amenities[field]={available:v.available,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:v.guidance};changed=true;}
 return changed;
}
