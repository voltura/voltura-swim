import {isDeepStrictEqual} from "node:util";
// Current exact operator scopes. Kippermoen explicitly excludes an ordinary
// gym, but rents its training rooms; independent current municipal 2026
// notice confirms rental-room facilities. Preserve all existing pool
// measurements and visitor guidance.
const pins=[
  {
    "sectionId": "no-kippermoen-idrettssenter",
    "website": "https://kippermoen.no/",
    "destination": [
      "Kippermoen folkebad",
      "Vefsn kommune",
      "1824",
      "Kippermoen folkebad",
      "Kippermovegen 30, 8661 Mosjøen",
      "indoor",
      false
    ],
    "url": "https://kippermoen.no/artikler/alle-kan-leie-treningsrom-p%C3%A5-kippermoen",
    "digest": "375a08ef44373fb6f2230bab6ed119d59ce954e632f42305ae7dc8b7d9f8a0f0",
    "checkedAt": "2027-01-01T19:52:09.038Z",
    "amenities": {
      "gym": "Vi driver ikke ordinært treningssenter på Kippermoen, men både private og bedrifter kan leie alle våre treningsrom til ønskede aktiviteter."
    },
    "amenityGuidance": {
      "gym": "Kippermoen har ikke ordinært treningssenter. Private og bedrifter kan leie treningsrom, inkludert styrkerom, etter avtale. Avklar leie og vilkår hos idrettssenteret; dette gjelder ikke fravær av treningsutstyr. Ny kontroll senest 30. juni 2027."
    },
    "norwegianScoped118": true,
    "validTo": "2027-06-30",
    "until": "2027-06-30T22:00:00Z",
    "absent": [
      "gym"
    ]
  }
];
export const norwegianScoped118Reviews=pins.map(r=>structuredClone(r));
export function recordNorwegianScoped118(section,review,source,evaluatedAt=source.checkedAt){
 const r=pins.find(x=>x.sectionId===section.id);
 if(!r||!isDeepStrictEqual(r,review)||source.url!==r.url||
    !(Date.parse(source.checkedAt)>=Date.parse(r.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(r.until))||
    !(Date.parse(evaluatedAt)>=Date.parse(r.checkedAt))||!(Date.parse(evaluatedAt)<Date.parse(r.until))||
    section.name!==r.destination[3]||section.address!==r.destination[4]||section.website!==r.website||
    section.environment!==r.destination[5]||Boolean(section.reservationOnly)!==r.destination[6])return false;
 const [key]=Object.keys(r.amenities),prior=section.amenities?.[key];
 if(prior?.available!=null||prior?.source||prior?.validTo||prior?.guidance)return false;
 section.amenities[key]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.amenityGuidance[key]};
 return true;
}
