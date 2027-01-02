import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const locations="https://www.sauna85.dk/lokationer/",bornholm="https://www.sauna85.dk/saunagus-bornholm/",photo="https://www.sauna85.dk/wp-content/uploads/";
const mainReceipt={url:locations,checkedAt:"2027-01-02T10:11:05.171Z",digest:"8ec45ce9b1ca5feb28f8fd08f64b2ace46538a7929e1117d30c347a8640692ef"};
const nexoeReceipt={url:bornholm,checkedAt:"2027-01-02T10:11:06.050Z",digest:"354c13a01ac2ca3d3a5872be3db5e3091234ab45ac608a61bdedc45c853d5a5d"};
export const sauna85Physical152=[
 {slug:"amager",name:"Sauna85 Amager",address:"Yderlandsvej 1, 2300 København S",code:"101",website:locations+"#amager",location:[55.6690783,12.6221558],receipt:mainReceipt,scope:"20-person sauna, garden, separate changing rooms, cold outdoor showers and cold-water tub.",gallery:[{url:photo+"2026/04/S85_Amager.webp",bytes:193156,sha256:"66de55fa36ea22b052ec17873b75c282600ed00373ab69e838a104eb0aab2a49",caption:"Actual garden deck, cold tub, low steps and sauna cabins"}]},
 {slug:"nordvest",name:"Sauna85 Nordvest",address:"Rentemestervej 64, 2400 København NV",code:"101",website:locations+"#nordvest",location:[55.7077308,12.5249988],receipt:mainReceipt,scope:"25-person sauna, courtyard, separate changing rooms and lockers, cold outdoor showers and cold-water tub.",gallery:[{url:photo+"2026/04/S85_Nordvest.webp",bytes:230614,sha256:"e3d35b3d465f33cefde10df12626f0dcfebbea4e8b5c40a833fefbc21ebb1284",caption:"Actual sauna courtyard, cold tub and low poolside deck"}]},
 {slug:"nexoe",name:"Sauna85 Nexø",address:"Sdr. Hammer 3, 3730 Nexø",code:"400",website:bornholm,receipt:nexoeReceipt,scope:"18-person sauna now open, simple changing facilities and access to a Baltic Sea dip; operator's location listing corroborates.",locations:mainReceipt,gallery:[
 {url:photo+"2026/11/sauna85-bornholm-15.webp",bytes:51666,sha256:"3fc2cba2ceec5c575e2d23c568ce3524a6ec483d6e8ee0f4efe426ecf976529f",caption:"Actual small Nexø sauna cabin"},
 {url:photo+"2026/11/sauna85-bornholm-18.webp",bytes:62254,sha256:"05b58cd3265afe825c01a44c2d2337db7318036bf37e61fa780a8506044f9503",caption:"Actual harbour dip"},
 {url:photo+"2026/11/sauna85-bornholm-11.webp",bytes:119142,sha256:"1e593dcc3bf59b82673208763deb60c5f70347218ecad4a9dcdea82f0cfaf88d",caption:"Actual harbour water access"},
 {url:photo+"2026/11/sauna85-bornholm-05.webp",bytes:76182,sha256:"8d85d67f626befe88ae226b315bd02895c77b6953a2ab71226f13139f5867caa",caption:"Actual waterside low deck and metal bathing ladders"}]}
].map(r=>({...r,sectionId:"dk-sauna85-"+r.slug,directory:r.website,destination:[r.name,"Sauna85",r.code,r.name,r.address,"mixed",true],checkedAt:r.receipt.checkedAt,digest:r.receipt.digest}));
function exact(s,r){return s.poolCount===undefined&&same(s.pools,[])&&same(s.location,r.location)&&s.sources?.facts?.url===r.website&&s.amenities.sauna?.available===true;}
const unknown=a=>a===undefined||same(a,{available:null});
function facts(r){const site=r.slug==="nexoe"?"saunaen med plads til 18 gæster, enkle omklædningsfaciliteter og adgang til et havdyp":"saunaen, separate omklædningsfaciliteter, kolde brusere og koldtvandskar",end=" Gælder kun den navngivne Sauna85-lokation. Ny kontrol senest 30. juni 2027.";
 return {
 hotTub:"Sauna85 beskriver "+r.name+" med "+site+". Dette er et ordinært varme-kulde-saunatilbud, ikke et varmt spabad."+end,
 gym:"Operatørens komplette beskrivelse af "+r.name+" omfatter "+site+". Det omfatter ikke et udstyret motionscenter til fri træning."+end,
 ...(r.slug==="nexoe"?{}:{divingTower:"Operatørens navngivne stedfoto af "+r.name+" viser det afgrænsede saunaområde med træterrasse og lavt koldtvandskar uden fast udspringstårn. Dette beskriver ikke en tilladelse til udspring."+end})
 };}
export function applySauna85Physical152(market,f,s,entry,time){
 const r=sauna85Physical152.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="dk"||!r||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s,r)||!exact(entry.section,r))return false;
 let changed=false;
 for(const [field,guidance] of Object.entries(facts(r)))if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){s.amenities[field]={available:false,source:{url:r.website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;}return changed;
}
