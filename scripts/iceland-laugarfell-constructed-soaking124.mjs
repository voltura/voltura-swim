import {isDeepStrictEqual} from "node:util";
const url="https://uos.is/umhverfi/hringrasarhagkerfi/hollustuhaettir/badstadir-i-natturunni";
const website="https://laugarfell.is/hot-springs/";
const checkedAt="2027-01-01T21:54:15.370Z", ownerReviewed="2027-01-01T20:46:40.300Z";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// The national current licence register explicitly designates the EAST
// Laugarfell in Fljótsdalshrepp as two soaking basins (not Laugafell).
// Regional current same-site scope:
// https://www.east.is/en/service/laugarfell 2027-01-01T21:52:38.168Z
// SHA 6f74b0e2b6e6d06001ba64f0282184fe0432a4cb2f596b65edfffd13ebf6825a.
// National heritage fieldwork (2010), p9, independently documents the old
// pool's constructed stone edge, including a participant's account:
// https://skraning.minjastofnun.is/Verkefni_1518.pdf 2027-01-01T21:53:09.740Z
// SHA 5ec67673971ed3f4c28587a6c0aa583ca29ace00656c53b0edabbaf8d4a599df.
// The existing ordinary collector confirmed the same two named hot springs
// and actual owner-specific temperature data on Jan1 20:46:40.300Z.
// This is constructed soaking, not a claim about whirlpool jets, a natural
// unconstructed spring, public winter opening or bathing safety.
export const laugarfellConstructedSoaking124={
 sectionId:"is-laugarfell",destination:["Laugarfell","","7505","Laugarfell","Laugarfell, 701 Egilsstöðum (dreifbýli)","outdoor",false],
 url,website,checkedAt,digest:"3aba93bd7f480b6b0f6aa5ac3d1fc68326468517649069d36879174c9de293f8",validTo,until,
 laugarfellConstructedSoaking124:true,
 poolNames:["Large hot spring","Small hot spring"],
 prior:{available:null,source:{url:website,checkedAt:"2026-12-10T21:30:00Z"}},
 amenities:{hotTub:"Laugarfell, Fljótsdalshreppi, 701 Egilsstaðir (2 setlaugar)"},
 amenityGuidance:{hotTub:"Á Laugarfelli í Fljótsdalshreppi eru tvær afmarkaðar heitar setlaugar í náttúrusteini. Opinber skrá telur tvær setlaugar þar; eldri laugin var endurhlaðin samkvæmt fornleifaskráningu. Hér er átt við heita potta til setbaðs, ekki staðfesta nuddstúta. Opnun og aðgengi á veturna eru ekki tryggð."}
};
function acceptedOwnerProof(s,receiptAt){
 const expected=[[37,39],[42,44]];
 return s.pools.every((pool,i)=>pool.kind==="leisure"&&isDeepStrictEqual(pool.temperature,expected[i])&&
   pool.temperatureSource?.url===website&&Date.parse(pool.temperatureSource.checkedAt)>=Date.parse(ownerReviewed)&&
   Date.parse(pool.temperatureSource.checkedAt)<=Date.parse(receiptAt));
}
export function recordLaugarfellConstructedSoaking124(s,review,source,evaluatedAt=source.checkedAt){
 const pin=laugarfellConstructedSoaking124;
 if(!isDeepStrictEqual(review,pin)||s.id!==pin.sectionId||s.name!==pin.destination[3]||s.address!==pin.destination[4]||
   s.environment!==pin.destination[5]||Boolean(s.reservationOnly)!==pin.destination[6]||s.website!==website||s.poolCount!=null||
   !isDeepStrictEqual(s.pools?.map(p=>p.name),pin.poolNames)||source.url!==url||
   !(Date.parse(source.checkedAt)>=Date.parse(checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until))||
   !(Date.parse(evaluatedAt)>=Date.parse(source.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(until))||
   !acceptedOwnerProof(s,evaluatedAt)||!isDeepStrictEqual(s.amenities.hotTub,pin.prior))return false;
 s.amenities.hotTub={available:true,source:{url:pin.url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
