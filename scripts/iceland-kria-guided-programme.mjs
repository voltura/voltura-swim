import {isDeepStrictEqual} from "node:util";

// The operator explicitly distinguishes ordinary public/private sauna
// slots from guided sauna or Aufguss; special events remain separate.
// Current homepage https://www.kriafargufa.is/, 2027-01-01T18:02:13.073Z,
// digest 5354ba4094c4a6a6ce9e98c7b4f9dc65e6368e66fc3f4426c3bcc993db5a649d.
const website="https://www.kriafargufa.is/",id="is-kria-fargufa";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
export const kriaGuidedProgrammeReview={
  sectionId:id,destination:["Kría fargufa","Kría fargufa","0000","Kría fargufa","Við bryggjuna í Gufunesi, 112 Reykjavík","mixed",true],
  website,url:"https://www.kriafargufa.is/gufu-og-gaedastundir",
  checkedAt:"2027-01-01T18:02:34.178Z",digest:"f509dd8d239842252597497dd889a14d7278c8816d806226318397151b3dc044",
  kriaGuidedProgramme:true,until,
  visitProof:"Kría fargufa er ekki með leiddar sánur eða sánugús, hvorki í almennri gufu né einkagufum.",
  note:"Samkvæmt upplýsingum Kríu fargufu 1. janúar 2027 fela venjulegar almennar og einkagufur ekki í sér leiddar sánur eða sánugús; sérstakir viðburðir geta verið auglýstir sér. Athugið nýjustu dagskrá hjá rekstraraðila.",
};
export function recordKriaGuidedProgramme(section,review,source){
  const pin=kriaGuidedProgrammeReview,prior=section.amenities.classes;
  if(!isDeepStrictEqual(review,pin)||section.id!==id||section.name!==pin.destination[3]||
      section.website!==website||section.address!==pin.destination[4]||section.environment!=="mixed"||
      section.reservationOnly!==true||section.poolCount!=null||!Array.isArray(section.pools)||section.pools.length!==0||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(until)))return false;
  // No guided sauna ritual does not establish absence of group exercise.
  let changed=false;
  if(isDeepStrictEqual(prior,{available:false,source:{url:pin.url,checkedAt:pin.checkedAt},validTo})){
    section.amenities.classes={available:null};changed=true;
  }
  if(Array.isArray(section.visit?.notes)&&section.visit.links?.some(link=>link.url===pin.url)&&!section.visit.notes.includes(pin.note)){
    section.visit.notes.push(pin.note);changed=true;
  }
  return changed;
}
