import {isDeepStrictEqual} from "node:util";
const url="https://romskogspa.no/restaurant/";
// The exact restaurant article, re-inspected on 1 January 2027, still
// offers à la carte meals; the spa's lounge offers drinks. Neither
// establishes an ordinary separate café. Retire only the claim from
// this exact old reviewed article, never independent café evidence.
export const romskogCafeScope121={
  sectionId:"no-romskog-spa",website:"https://romskogspa.no/dagspa/",
  destination:["Rømskog Spa","Rømskog Hotell Spa & Resort","3226","Rømskog Spa","Eikestadveien 95, 1950 Rømskog","mixed",true],
  digest:"0a2d487b0dc7fb76f616f0c33e2de3cf54123992053adec867b0539a8dbe66e7",
  url,checkedAt:"2026-12-30T06:38:46.070Z",romskogCafeScope121:true,
  withdraw:{cafe:{url,checkedAt:"2026-12-30T06:38:46.070Z",proof:"Lunsj kl 12–16 À la carte / Middag kl 18:00–21:00"}},
  note:"Hotellet har en egen restaurant med lunsj og à la carte-middag. Spaets lounge tilbyr drikke. En ordinær kafé er ikke bekreftet.",
  visitLinkTitle:"Hotellets restaurant"
};
export function recordRomskogCafeScope121(section,review,source){
  const pin=romskogCafeScope121;
  if(!isDeepStrictEqual(review,pin)||section.id!==pin.sectionId||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||section.reservationOnly!==true||
      section.website!==pin.website||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt)))return false;
  let changed=false;
  const old=section.amenities.cafe;
  if(old?.source?.url===url&&Date.parse(old.source.checkedAt)>=Date.parse(pin.checkedAt)&&
      Date.parse(old.source.checkedAt)<=Date.parse(source.checkedAt)&&
      isDeepStrictEqual(old,{available:true,source:{url,checkedAt:old.source.checkedAt}})){
    section.amenities.cafe={available:null};changed=true;
  }
  if(section.amenities.cafe?.available!==true&&Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(pin.note)){section.visit.notes.push(pin.note);changed=true;}
  if(Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===url&&l.title===pin.visitLinkTitle)){
    section.visit.links.push({url,title:pin.visitLinkTitle});changed=true;
  }
  return changed;
}
