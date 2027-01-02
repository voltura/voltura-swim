import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://svoemmeland.dk/herfoelge-svoemmehal.16879.aspx",url="https://dn-sjaelland.dk/kalender/3393/2027-01-17/";
export const herfoelge157={
 sectionId:"dk-herfoelge-svoemmehal",website,directory:"https://svomning.dk/haller/",destination:["Herfølge Svømmehal","Køge Svømmeklub","259","Herfølge Svømmehal","Scheelsvej 2A, 4681 Herfølge","indoor",false],url,
 checkedAt:"2027-01-02T12:34:01.150Z",verifiedAt:"2027-01-02T12:34:35Z",digest:"e4c853be0f5f66a22815666e92937643484d7ba70138a102f8689363c743a9ab",
 operator:{url:"https://www.ksk.dk/page/svoemmehaller",checkedAt:"2027-01-02T12:34:01.738Z",digest:"8808e94de1d993b07dd404b64242b227226fe2a1109fa21c92ea664d2ff8a905",scope:"25m main pool and child pool"},
 municipal:{url:website,checkedAt:"2027-01-02T12:34:01.641Z",digest:"5cef3be48e9f4d58666472d60b6375370b694a0406da57ec6794fe0b3af55227",
 image:{url:"https://svoemmeland.dk/files/$images/25mHerf2016-5.jpg",sha256:"da20b0da9bfc7a0f830ee6400c8ab52d34aa42e0c5c7a17aae4708205d8d23e9"}},
 guidance:"Danske Naturister Sjællands aktuelle sæsonarrangement i januar 2027 beskriver Herfølge Svømmehals 25 m bassin uden vipper, men med startskamler samt børnebassin med ca. 75 cm dybde. Køge Kommune viser et oversigtsfoto af hele svømmehallen uden fast springtårn. De to bassiner bekræftes af Køge Svømmeklub. Dette gælder Herfølge, ikke springbassinet i Køge Svømmeland, og er ikke tilladelse til udspring."
};
const pin=s=>same(s.location,[55.4173566,12.144209])&&s.poolCount===undefined&&s.sources?.facts?.url===website&&(same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25]])||same(s.pools?.map(p=>[p.name,p.kind??null,p.length??null]),[["25 m bassin","lap",25],["Børnebassin","leisure",null]]));
const unknown=a=>a===undefined||same(a,{available:null});
export function applyHerfoelge157(market,f,s,entry,time){
 const r=herfoelge157,at=Date.parse(time);
 if(market!=="dk"||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse("2027-06-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||entry.facility.sections.length!==1||entry.facility.sections[0]!==entry.section||f.directory!==r.directory||entry.facility.directory!==r.directory||!pin(s)||!pin(entry.section)||!unknown(s.amenities.divingTower)||!unknown(entry.section.amenities.divingTower))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-05-31",guidance:r.guidance};return true;
}