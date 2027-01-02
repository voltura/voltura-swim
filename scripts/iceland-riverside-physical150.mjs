import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.hotelselfoss.is/is/spa";
export const riversidePhysical150={
 sectionId:"is-riverside-spa-selfoss",website,directory:"https://laug.is/allar",
 destination:["Riverside Spa","Hótel Selfoss","8200","Riverside Spa","Eyravegur 2, 800 Selfoss","indoor",true],
 location:[63.937525,-21.006224],url:website,checkedAt:"2027-01-02T09:35:27.609Z",
 owner:{url:website,checkedAt:"2027-01-02T09:34:23.026Z",digest:"f73188ff2d41df254d9e1f4d3fef02bbe977a8e9d676a861f629d72789230914",proof:"Traditional steam bath, sauna, hot tub, three relaxation showers and recliner room."},
 english:{url:"https://www.hotelselfoss.is/health",checkedAt:"2027-01-02T09:34:23.309Z",digest:"dddf855df1376f1606f8dc0c017f034b346c5d6c31bfaf34eb607571ee6d087e"},
 hotel:{url:"https://www.hotelselfoss.is/hotel",checkedAt:"2027-01-02T09:35:26.559Z",digest:"2806374b0e20412648eeef22c0039a4655564f98c91abde377c83d4e7613f5e3"},
 national:{url:"https://www.visiticeland.com/things-to-do/hotel-selfoss/",checkedAt:"2027-01-02T09:35:27.195Z",digest:"e7101188e08ef52ad4611798b764a155974a1d84f6a1adc1e408ecca438badf7"},
 regional:{url:"https://www.south.is/en/food-accommodation/food/restaurants/hotel-selfoss",checkedAt:"2027-01-02T09:35:27.609Z",digest:"24f78032f6256d327e178127721d7b57fc9da9dec96ea7746e28ea213e42ade0"},
 gallery:[
 {url:"https://irp.cdn-website.com/5309cbf5/dms3rep/multi/opt/hs34-f862b73b-1920w.jpg",bytes:107749,sha256:"96f8e7ba871591869a2e109939dff306b9a40f31463b09ccd5c60e5e48a1746e",caption:"Actual compact hot tub, side view"},
 {url:"https://irp.cdn-website.com/5309cbf5/dms3rep/multi/opt/ZrlvuplU-3fbb0d4e-1920w.jpeg",bytes:85783,sha256:"f6fcc28d17c81b4fd4d4d17c84880e8b2b58fb666da4964d4eefa0984e85e8c2",caption:"Sauna interior"},
 {url:"https://irp.cdn-website.com/5309cbf5/dms3rep/multi/opt/Spa+-+2_-bc25b104-1920w.jpg",bytes:171890,sha256:"82504c4a04dc421186d3816433d89809c94143ffdb8079982a0803fb134c0c29",caption:"Entire compact indoor hot tub from entrance"}],
 guidance:{
 gym:"Heilsulind Hótels Selfoss býður upp á gufubað, sánu, heitan pott, þrjár slökunarsturtur og slökunarherbergi. Þjónustulýsing hótelsins og ferðaþjónustuskrár lýsa þessari afmörkuðu heilsulind; líkamsræktarsalur er ekki hluti af venjulegum aðgangi að heilsulindinni. Þetta er ekki almenn yfirlýsing um aðra þjónustu hótelsins. Endurskoða fyrir 30. júní 2027.",
 divingTower:"Venjulegur aðgangur að heilsulind Hótels Selfoss nær til eins heits potts, gufu, sánu, sturta og hvíldarherbergis. Ljósmyndir hótelsins sýna afmarkaðan lítinn heitan pott í innandyra rými án fasts stökkpalls. Þetta er ekki regla um stökk, leyfi eða öryggi. Endurskoða fyrir 30. júní 2027."
 }
};
const r=riversidePhysical150;
const prior={available:null,source:{url:website,checkedAt:"2026-12-10T22:30:00.000Z"}};
const unknown=a=>a===undefined||same(a,{available:null})||same(a,prior);
const exact=s=>s.poolCount===undefined&&same(s.pools,[])&&same(s.location,r.location)&&s.amenities.hotTub?.available===true&&s.amenities.hotTub?.source?.url===website&&s.amenities.sauna?.available===true&&s.amenities.sauna?.source?.url===website;
export function applyRiversidePhysical150(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="is"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00Z")||!isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==r.directory||entry.facility.directory!==r.directory||!exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const field of ["gym","divingTower"])if(unknown(s.amenities[field])&&unknown(entry.section.amenities[field])){
  s.amenities[field]={available:false,source:{url:website,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance[field]};changed=true;
 }
 return changed;
}
