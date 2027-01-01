import {isDeepStrictEqual} from "node:util";
const url="https://www.krauma.is/en/Krauma-geothermal-baths",website="https://www.krauma.is/";
const checkedAt="2027-01-01T22:04:08.350Z",validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// Current detailed operator exact page identifies five hot baths constructed
// for sitting and relaxing in warm water, plus a separate cold plunge.
// Independent actual 2018 opening tour with manager identifies five outdoor
// circular hot pots, independently corroborating the physical soaking scope:
// https://grapevine.is/travel/pools-hot-springs/2018/02/22/go-steam-yourself-the-krauma-geothermal-spa-is-a-relaxing-treat/
// Jan1 22:04:08.539Z SHA 6b3f91ab262dfa68823dce97eeb76a656218fc3b240769cb5d8157a1a764c4c4.
// Existing independently corroborated complete facility (review110) matches
// this inventory. Preserve the existing grouped five and separate cold pool,
// and do not infer jets or resolve conflicting source temperature ranges.
export const kraumaConstructedSoaking124={
 sectionId:"is-krauma",destination:["Krauma","","3609","Krauma","Deildartungu 3, 320 Reykholti","outdoor",false],
 url,website,checkedAt,digest:"cdf5741f8a95db592636b96ccbd5024b25f0db9fd83c770325f58734629e0688",validTo,until,
 kraumaConstructedSoaking124:true,poolNames:["Heitar náttúrulaugar (5)","Köld laug"],prior:{available:null},
 amenities:{hotTub:"The pools are designed to have a shallow depth which allows guests to sit and relax while immersing in the warm water"},
 amenityGuidance:{hotTub:"Í Krauma eru fimm aðskildar, byggðar heitar setlaugar (heitir pottar) til slökunar og ein sérstök köld laug. Rekstraraðili lýsir heitu laugunum sem grunnum og hönnuðum til setbaðs. Ekki eru staðfestir nuddstútar; engin breyting er gerð á fyrri hitaupplýsingum eða staðfesting á framboði við ákveðna heimsókn."}
};
export function recordKraumaConstructedSoaking124(s,review,source,evaluatedAt=source.checkedAt){
 const pin=kraumaConstructedSoaking124;
 if(!isDeepStrictEqual(review,pin)||s.id!==pin.sectionId||s.name!==pin.destination[3]||s.address!==pin.destination[4]||
   s.environment!==pin.destination[5]||Boolean(s.reservationOnly)!==pin.destination[6]||s.website!==website||s.poolCount!=null||
   !isDeepStrictEqual(s.pools?.map(p=>p.name),pin.poolNames)||s.pools.some(p=>p.kind!=="leisure")||
   source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until))||
   !(Date.parse(evaluatedAt)>=Date.parse(source.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(until))||
   !isDeepStrictEqual(s.amenities.hotTub,pin.prior))return false;
 s.amenities.hotTub={available:true,source:{url:pin.url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
