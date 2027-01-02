import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const url="https://www.tonsberg.kommune.no/tjenester/kultur-idrett-og-fritid/svommehall/tonsberg-svommehall/";
export const tonsbergAbsence132={
 sectionId:"no-tonsberg-svommehall",website:url,url,checkedAt:"2027-01-02T01:21:28.803Z",
 sha256:"64f80be2664e71d2741752ff79c5295202542c924b92f1bef726f0b2e37b640a",
 destination:["Tønsberg svømmehall","Tønsberg kommune","3905","Tønsberg svømmehall","Wilhelm Wilhelmsens vei 1, 3112 Tønsberg","indoor",false],
 location:[59.2641567,10.4179245],
 school:{url:"https://faerder.kommune.no/tjenester/barnehage-skole-og-familie/svommeskolen-i-farder/lokasjoner/",checkedAt:"2027-01-02T01:21:29.290Z",sha256:"7bda8b9b24b72c309ff76a8e5644816c376331c52841d8584b724a591194757b"},
 visitor:{url:"https://www.visitvestfold.com/no/aktivitet/tonsberg-svommehall?name=Tonsberg-Swimming-Pool",checkedAt:"2027-01-02T01:21:29.614Z",sha256:"bd58a38d8a4cc2f45d9e20e4c2313c3e2b41079aeb4241e9934cba3ebdb13601"},
 pools:[{name:"Nedre basseng",length:25,depth:[0.9,1.5],temperature:[30,30]},{name:"Øvre basseng",length:25,depth:[0.9,4],temperature:[29,29]}],
 guidance:"Tønsberg kommune beskriver to ordinære 25-metersbasseng, garderobebadstuer, stupeanlegg og trimrom. Færder kommunes svømmeskole og Visit Vestfold bekrefter de to bassengene. Eget varmt boblekar er ikke en del av det dokumenterte ordinære publikumsbadet. Dette sier ikke om integrerte massasjedyser, andre anlegg, private tilbud eller dagens drift. Ny kontroll senest 30. juni 2027."
};
export function applyTonsbergAbsence132(market,f,s,entry,checkedAt){
 const r=tonsbergAbsence132,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.visitor.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||
   s.poolCount!==undefined||!isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 const receipt=s.sources.poolMeasurements;
 if(receipt?.url!==r.url||!(Date.parse(receipt.checkedAt)>=Date.parse("2027-01-01T21:45:41.283Z"))||!(Date.parse(receipt.checkedAt)<=at)||
  !isDeepStrictEqual(s.pools,r.pools.map(p=>({...p,temperatureSource:{...receipt}}))))return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const link of [{title:"Færder kommunes svømmeskole – lokasjoner",url:r.school.url},{title:"Visit Vestfold – Tønsberg svømmehall",url:r.visitor.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
