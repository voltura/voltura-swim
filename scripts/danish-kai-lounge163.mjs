import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const id="dk-kai-vandkulturhuset-papiroeen",warm=id+"-varmtvand",well=id+"-wellness",directory="https://svoemkbh.kk.dk/svoemmeanlaeg/svoemmehaller",url="https://kai.kk.dk/about-kai/facilities/harbour-hall";
const sections=[id,warm,well],location=[55.6797054,12.5980738],address="Papirøen 47, 1436 København K",owner="KAI Vandkulturhuset på Papirøen";
const site="https://kai.kk.dk/vand/";
const source={url,checkedAt:"2027-01-02T15:15:29.595Z"};
const guidance="Havnesalen på stueetagen er KAIs fælles velkomstområde med loungemøbler, hvor svømmehallens gæster kan sætte sig i forbindelse med besøget. Det er et tørt fælles opholdsområde ved indgangen, ikke den særskilte våde wellnessafdeling og ikke adgang til en separat spa-lounge.";
export const kaiLounge163=[{sectionId:id,website:site+"bassiner-i-stueetagen",name:"Motion og læring",environment:"indoor",pools:["Motionsbassin","Læringsbassin"]},{sectionId:warm,website:site+"opvarmede-udendoersbassiner",name:"Opvarmede bassiner",environment:"mixed",pools:["Kaskadebassin","Dalbassin","Onsen-bad"]}].map(r=>({...r,facilityId:id,url,checkedAt:source.checkedAt,digest:"164fabbecadd6cd8be6f04178f48a69312f17aa9da4aeb9531790f36f16fdacf",verifiedAt:"2027-01-02T15:17:00Z",validTo:"2027-06-30",destination:[owner,"Københavns Kommune","101",r.name,address,r.environment,false],guidance,
 english:{url:"https://kai.kk.dk/en/about-kai/facilities/harbour-hall",checkedAt:"2027-01-02T15:15:29.258Z",digest:"bbe4e2b5feddeffac60cd29b744bbee8ba3d18fc9c0fa874779fcce73e58b920"},
 publicWater:{url:"https://kai.kk.dk/vand",checkedAt:"2027-01-02T15:15:29.284Z",digest:"eb6ca13e71ef950fe9af35d7948f7a20a3e55d3575dcad5e3f4cc78af3b2fdd8"}}));
const unknown=a=>a===undefined||same(a,{available:null});
function pin(f,s,r){return f.directory===directory&&same(f.sections.map(x=>x.id),sections)&&f.sections.find(x=>x.id===r.sectionId)===s&&same(s.location,location)&&s.sources.facts?.url===r.website&&same(s.pools?.map(p=>p.name),r.pools);}
export function applyKaiLounge163(market,f,s,entry,time){
 const r=kaiLounge163.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="dk"||!r||!Number.isFinite(at)||at<Date.parse(r.verifiedAt)||at>=Date.parse(r.validTo+"T22:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||!pin(f,s,r)||!pin(entry.facility,entry.section,r)||!unknown(s.amenities.relaxArea)||!unknown(entry.section.amenities.relaxArea))return false;
 s.amenities.relaxArea={available:true,source:{...source},validTo:r.validTo,guidance};return true;
}
