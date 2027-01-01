import {isDeepStrictEqual} from "node:util";

// Issued 19 June 2025 municipal health licence for the exact mobile
// bathhouse outside swimming establishments, valid until 19 June 2037:
// https://reykjavik.is/sites/default/files/2025-06/utg.-starfsleyfi-kria-fargufa-24.06.2025.pdf
// native PDF checked 2027-01-01T16:49:48.345Z SHA256
// 94ce47997468fc4abbdaba7081e0b6b60f0270d4629037e23d5b345f1eee28f1.
// Original application specifies the single wood-fired unit, changing
// cabin and natural sea at Gufunes; no separate licensed artificial bath:
// https://reykjavik.is/sites/default/files/2025-05/umsokn_um_starfsleyfi_-_kria_fargufa_0.pdf
// native checked 2027-01-01T16:49:48.457Z SHA256
// 0eecdac0f09ae271d3c59ebdc6090945b64c4e3aab2680948ce6aa079063113b.
// Current operator confirms same standalone dry sauna with changing room
// and outdoor/sea cooling; no inference for other businesses or natural water.
const url="https://www.kriafargufa.is/",id="is-kria-fargufa";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
export const kriaLicensedSaunaReview={
  sectionId:id,destination:["Kría fargufa","Kría fargufa","0000","Kría fargufa","Við bryggjuna í Gufunesi, 112 Reykjavík","mixed",true],
  website:url,url,checkedAt:"2027-01-01T16:49:39.684Z",digest:"5354ba4094c4a6a6ce9e98c7b4f9dc65e6368e66fc3f4426c3bcc993db5a649d",
  kriaLicensedSauna:true,until,absent:["hotTub"],
  amenities:{hotTub:"kæla líkamann þess á milli fyrir utan eða í sjónum."},
  amenityGuidance:{hotTub:"Starfsleyfi Reykjavíkurborgar tekur til færanlegrar baðstofu utan sundstaða. Kría fargufa er sjálfstæð viðarkynt þurrsauna með búningsrými; kæling fer fram utandyra eða í náttúrulegum sjó. Sérstakur tilbúinn heitur pottur er ekki hluti af þessari gufuaðstöðu. Þetta á aðeins við bókaða fargufu, ekki aðra aðstöðu í Gufunesi eða öryggi eða aðgengi að sjónum. Endurskoða eigi síðar en 30. júní 2027."}
};
export function recordKriaLicensedSauna(section,review,source){
  const pin=kriaLicensedSaunaReview,prior=section.amenities.hotTub;
  if(!isDeepStrictEqual(review,pin)||section.id!==id||section.name!==pin.destination[3]||
      section.website!==url||section.address!==pin.destination[4]||section.environment!=="mixed"||
      section.reservationOnly!==true||section.poolCount!=null||!Array.isArray(section.pools)||section.pools.length!==0||
      section.amenities.sauna?.available!==true||section.amenities.sauna.source?.url!==url||
      prior?.available!=null||prior?.source||prior?.guidance||prior?.validTo||
      source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  section.amenities.hotTub={available:false,source:{url,checkedAt:pin.checkedAt},validTo,guidance:pin.amenityGuidance.hotTub};
  return true;
}
