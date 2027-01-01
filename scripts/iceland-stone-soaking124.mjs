import {isDeepStrictEqual} from "node:util";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
const blank={available:null};
export const icelandStoneSoaking124Reviews=[
 // Municipality's completed reconstructed bath, Jan1 22:00:49.189Z
 // https://dalir.is/frettir/gudrunarlaug-og-blygdunarhusid/
 // SHA ff0f32c2f078077880746c061033e9f5569b4c6b742416ae0d2e420bb6cab096.
 // Named actual contractor's stone-built basin, Jan1 22:00:48.863Z
 // https://www.stokkarogsteinar.com/pageg
 // SHA dd8185d13cbd5cab11d3d0c4a71acae29d1a7bf4edd59be8ca83327764360b1b.
 // Regional exact current view confirms the same commissioned 2009 pool,
 // distinct from the separate hotel facilities.
 {sectionId:"is-gudrunarlaug",destination:["Guðrúnarlaug","","3811","Guðrúnarlaug","Laugar í Sælingsdal, 371 Búðardalur","outdoor",false],
  url:"https://www.west.is/en/place/gudrunarlaug",website:"https://www.west.is/en/place/gudrunarlaug",
  checkedAt:"2027-01-01T22:00:48.467Z",digest:"75e455c5f3e5829df9099c3fc7f9e2bc6890c0af9d8cba41ccd2cf9fbe86d9be",validTo,until,
  stoneSoaking124:true,poolNames:["Guðrúnarlaug"],prior:blank,
  amenities:{hotTub:"In 2009 a new pool was built near to the location where the old pool is thought to have been situated and named Gudrunarlaug."},
  amenityGuidance:{hotTub:"Guðrúnarlaug er endurgerð jarðhitasetlaug úr þurri grjóthleðslu, opnuð árið 2009. Þetta á við eina afmarkaða baðlaug við blygðunarhúsið, ekki sundlaug eða potta Dalahótels. Nuddstútar og framboð við tiltekna heimsókn eru ekki staðfest."}},
 // Current regional exact site:
 // https://www.westfjords.is/en/place/hellulaug 2027-01-01T22:01:34.280Z
 // SHA 49b1936687382b225ecdd4dbbacb81795538b4aff5b3a38d9f1af50b04f330f4.
 // Independent public protected-area ranger field report page 35 explicitly
 // records construction around the warm source by road workers in the 1970s:
 // https://ust.is/library/Skrar/Einstaklingar/Fridlyst-svaedi/Landvarsla%20vi%C3%B0%20Brei%C3%B0afj%C3%B6r%C3%B0%202019.pdf
 // Jan1 22:01:51.574Z SHA d213f342a8548bcd21aa9800b8de6215f1f866fd602af994afda3e0f8f31b9e8.
 // Prior verified road authority geometry explicitly records the built stone
 // and concrete basin (iceland-hellulaug-geometry.mjs), not an unaltered spring.
 {sectionId:"is-hellulaug",destination:["Hellulaug við Flókalund","","4604","Hellulaug við Flókalund","Vatnsfjörður við Flókalund, 451 Patreksfjörður","outdoor",false],
  url:"https://www.islandihnotskurn.is/place/hellulaug",website:"https://www.westfjords.is/en/place/hellulaug",
  checkedAt:"2027-01-01T22:01:34.023Z",digest:"2c7318823598595d108912c33d047f326e0554a909645511b8971faf90a99328",validTo,until,
  stoneSoaking124:true,poolNames:["Náttúrulaugin"],prior:blank,
  amenities:{hotTub:"Hellulaugin er lítil og notaleg heit laug sem er hlaðin úr grjóti"},
  amenityGuidance:{hotTub:"Hellulaug við Flókalund er lítil, hlaðin heit setlaug úr grjóti og steypu í fjöruborðinu. Þetta er afmörkuð manngerð baðlaug sem nýtir náttúrulegt heitt vatn, ekki loforð um nuddstúta, aðra hveri, aðgang eða öryggi við tiltekna heimsókn."}}
];
const byId=Map.groupBy(icelandStoneSoaking124Reviews,r=>r.sectionId);
export function recordIcelandStoneSoaking124(s,review,source,evaluatedAt=source.checkedAt){
 const pin=byId.get(s.id)?.find(r=>isDeepStrictEqual(review,r));
 if(!pin||s.name!==pin.destination[3]||s.address!==pin.destination[4]||s.environment!==pin.destination[5]||
   Boolean(s.reservationOnly)!==pin.destination[6]||s.website!==pin.website||s.poolCount!=null||
   !isDeepStrictEqual(s.pools?.map(p=>p.name),pin.poolNames)||s.pools[0].kind!=="leisure"||
   source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(until))||
   !(Date.parse(evaluatedAt)>=Date.parse(source.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(until))||
   !isDeepStrictEqual(s.amenities.hotTub,pin.prior))return false;
 // Hellulaug has already been measured in the exact current physical
 // review; do not attach the constructed-basin classification to any other
 // geometry or an unverified replacement.
 if(s.id==="is-hellulaug"&&(s.pools[0].length!==4||s.pools[0].width!==3||s.pools[0].depthApproximate!==0.6))return false;
 s.amenities.hotTub={available:true,source:{url:pin.url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance.hotTub};return true;
}
