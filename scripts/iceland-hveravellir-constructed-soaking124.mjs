import {isDeepStrictEqual} from "node:util";
const url="https://hveravellir.is/hveravellir-geothermal-pool-in-icelandic-highlands/";
const website="https://hveravellir.is/pricelist/";
const checkedAt="2027-01-01T21:58:12.431Z",validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// Current operator describes the exact small-to-medium 38–40 degree
// soaking pool. The national licensed-list names Hveravellir category 2:
// https://uos.is/umhverfi/hringrasarhagkerfi/hollustuhaettir/badstadir-i-natturunni
// 2027-01-01T21:54:15.370Z SHA3aba93bd7f480b6b0f6aa5ac3d1fc68326468517649069d36879174c9de293f8.
// Independent published physical fieldwork (2013, site description) explicitly
// confirms the existing stone-built bathing pool supplied by a pipe from a
// hot spring, https://pmc.ncbi.nlm.nih.gov/articles/PMC3709305/
// Jan1 21:58:12.842Z SHA50ce9f065bab032aacf911c7c501294459dd4e11a3f79a6a74269cc145a1a519.
// Current environmental agency same exact venue confirms hot pool fed by spillwater:
// https://ust.is/english/visiting-iceland/protected-areas/north-west/hveravellir-in-kjolur/access-and-services/
// Jan1 21:58:13.186Z SHA ff32c01fad784ccea23ba504ede0ad8f00793c8be185b9a2baa11f4069d06b78.
// This classification concerns the constructed soaking basin only, not the
// natural unconstructed hot springs in the surrounding protected area.
export const hveravellirConstructedSoaking124={
 sectionId:"is-hveravellir",destination:["Hveravellir","Hveravellir","5613","Hveravellir","Kjölur, vegur 35","outdoor",false],
 url,website,checkedAt,digest:"03abe4ab85cd0246d8e04dae67ef7ebf8a3fc8c5b7fcf5752cc093a3beed0136",validTo,until,
 hveravellirConstructedSoaking124:true,poolNames:["Heit baðlaug"],
 prior:{available:null,source:{url:website,checkedAt:"2026-12-10T21:30:00.000Z"}},
 amenities:{hotTub:"Size & Depth: Small to medium-sized, ideal for groups but can become crowded during peak hours."},
 amenityGuidance:{hotTub:"Á Hveravöllum á Kili er afmörkuð, hlaðin setlaug sem nýtir heitt vatn af hverasvæðinu. Hún er til setbaðs og slökunar, ekki hefðbundin sundbraut. Þetta merkir ekki að þar séu nuddstútar; ekki heldur að öðrum hverum svæðisins megi baða sig í eða að vetraraðgangur sé tryggður."}
};
export function recordHveravellirConstructedSoaking124(s,review,source,evaluatedAt=source.checkedAt){
 const pin=hveravellirConstructedSoaking124;
 if(!isDeepStrictEqual(review,pin)||s.id!==pin.sectionId||s.name!==pin.destination[3]||s.address!==pin.destination[4]||
   s.environment!==pin.destination[5]||Boolean(s.reservationOnly)!==pin.destination[6]||s.website!==website||s.poolCount!=null||
   !isDeepStrictEqual(s.pools?.map(p=>p.name),pin.poolNames)||s.pools[0].kind!=="leisure"||
   source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until))||
   !(Date.parse(evaluatedAt)>=Date.parse(source.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(until))||
   !isDeepStrictEqual(s.amenities.hotTub,pin.prior))return false;
 s.amenities.hotTub={available:true,source:{url:pin.url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
