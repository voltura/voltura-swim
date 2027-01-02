import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.scandichotels.com/en/hotels/hotel-norge-by-scandic/the-pool-spa";
export const hotelNorgeOrdinary134={
 sectionId:"no-hotel-norge-pool-spa",website,url:"https://www.vivaspa.no/spafasiliteter",checkedAt:"2027-01-02T02:17:18.204Z",
 sha256:"c45a086591fc9741a91ad64986e0a4692ce9774f2f1ec2c253cd9e3ffed112e5",
 owner:{url:website,checkedAt:"2027-01-02T02:17:19.159Z",sha256:"8851616741eba9d003592e7fe43d69c232447f8f7646c3872e1ab0c471a2d7c4"},
 destination:["Hotel Norge The Pool & Spa","Hotel Norge by Scandic","4601","Hotel Norge The Pool & Spa","Nedre Ole Bulls plass 4, 5012 Bergen","indoor",false],
 layout:[{name:"Oppvarmet basseng",kind:"leisure"}],
 guidance:"Viva Spa oppgir at det ordinære spaet på Hotel Norge har ett oppvarmet basseng, badstue, dampbad, kald dusj og avslapningsområde med daybeds. Hotelleieren Scandic beskriver de samme spafasilitetene. Eget varmt boblekar eller boblebasseng er ikke dokumentert i dette ordinære spatilbudet. Ikke en vurdering av private hotellrom, integrerte dyser eller driften på besøksdagen. Ny kontroll senest 30. juni 2027."
};
export function applyHotelNorgeOrdinary134(market,f,s,entry,checkedAt){
 const r=hotelNorgeOrdinary134,at=Date.parse(checkedAt);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.owner.checkedAt)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!isDeepStrictEqual(s.location,entry.section.location)||
   f.directory!==website||entry.facility.directory!==website||s.poolCount!==undefined||
   !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 const blank=s.pools.length===0&&s.sources.poolMeasurements===undefined;
 const one=s.pools.length===1&&s.pools[0].name===r.layout[0].name&&s.pools[0].kind===r.layout[0].kind;
 if(!blank&&!one)return false;
 if(blank){s.pools=structuredClone(r.layout);s.sources.poolMeasurements={url:r.url,checkedAt:r.checkedAt};}
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Viva Spa – ordinære spafasiliteter",url:r.url});
 return true;
}
