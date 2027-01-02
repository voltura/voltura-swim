import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://fyrinorway.com/pool-club/";
export const fyriCafe149={
 sectionId:"no-fyri-pool-club",website,directory:website,
 destination:["Fýri Pool Club","Fýri Resort","3326","Fýri Pool Club","Totteskogen 55, 3560 Hemsedal","mixed",true],
 location:[60.86097696691249,8.53479582510142],
 url:"https://fyrinorway.com/restaurants/",checkedAt:"2027-01-02T09:10:33.099Z",digest:"a8f8b35623541de6509361b3cc50bd46e1a5c12ddf9412c4a1a440ee69d2d4ad",
 proof:"Pool Club: Snacks and light plates by the water",
 currentPool:{url:website,checkedAt:"2027-01-02T09:10:32.887Z",digest:"defaacc12fa05246b2f7d932d24abc98df97bc93bb7ea3ab07b64c2726580111"},
 tourism:{url:"https://hemsedal.com/f%C3%BDri-resort-of-hemsedal/f%C3%BDri-pool-club",checkedAt:"2027-01-02T09:10:33.960Z",digest:"a182b807ded5a992a988af0e4c7a3260a712c61620961e8cc2d60ad33971af09"},
 guidance:"Fýri Resort oppgir servering av snacks og smårettar ved bassenga i sjølve Pool Club. Hemsedal si reiselivside stadfestar bassengområde med bar og snacks. Pris, meny og opningstid kan variere; restaurant Liv er eit separat serveringstilbod. Ny kontroll seinast 30. juni 2027."
};
function exact(s){
 const p=s.pools;
 return s.poolCount===undefined&&p?.length===2&&p[0].name==="Innebasseng"&&p[0].kind==="leisure"&&p[1].name==="Utebasseng"&&p[1].kind==="leisure"&&same(s.sources?.poolMeasurements,{url:website,checkedAt:"2026-12-12T10:55:33.538Z"});
}
const unknown=value=>value===undefined||same(value,{available:null});
export function applyFyriCafe149(market,f,s,entry,time){
 const r=fyriCafe149,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
   f.directory!==r.directory||entry.facility.directory!==r.directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   !exact(s)||!exact(entry.section)||!unknown(s.amenities.cafe)||!unknown(entry.section.amenities.cafe))return false;
 s.amenities.cafe={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 return true;
}
