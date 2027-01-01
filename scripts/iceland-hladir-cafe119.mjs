import {isDeepStrictEqual} from "node:util";
const url="https://www.hladirsund.is/";
// Exact direct operator repeats the old source-owned claim: ice or a
// cold drink in the bathing pool, paid afterward. No dedicated café or
// kiosk is established by this particular evidence.
export const hladirCafeCorrection119={
  sectionId:"is-sundlaugin-hlodum",
  destination:["Sundlaugin Hlöðum","","3511","Sundlaugin Hlöðum","Hlöðum, 301 Akranesi (dreifbýli)","outdoor",false],
  website:"https://www.hvalfjardarsveit.is/is/thjonusta/ithrottir-og-tomstundamal/sundlaugin-ad-hlodum",
  url,checkedAt:"2027-01-01T20:04:28.236Z",digest:"d7cc80e083b232dacb896ebf50c62432af7421dbccd7abc727119454783a9055",
  poolNames:["Sundlaug","Vaðlaug"],hladirCafeCorrection119:true,
  visitLinkTitle:"Ís og drykkir í sumarlauginni",
  visitProof:"Hægt er að gera upp reikning þegar komið er upp úr lauginni.",
  note:"Rekstraraðili lýsir því að hægt sé að fá sér ís eða kaldan drykk í potti eða vaðlaug og greiða eftir sundið (skoðað 1. janúar 2027). Sérstök kaffiaðstaða og framboð veitinga næsta sumar eru ekki staðfest.",
};
export function recordHladirCafeCorrection119(section,review,source){
  const pin=hladirCafeCorrection119;
  if(section.id!==pin.sectionId||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||source.url!==pin.url||
      !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt)))return false;
  let changed=false;
  const old=section.amenities.cafe;
  if(old?.source?.url===url&&Date.parse(old.source.checkedAt)>=Date.parse("2026-12-31T16:13:00.000Z")&&
      Date.parse(old.source.checkedAt)<=Date.parse(pin.checkedAt)&&
      isDeepStrictEqual(old,{available:true,source:{url,checkedAt:old.source.checkedAt}})){
    section.amenities.cafe={available:null};changed=true;
  }
  if(Array.isArray(section.visit?.notes)&&!section.visit.notes.includes(pin.note)){section.visit.notes.push(pin.note);changed=true;}
  if(Array.isArray(section.visit?.links)&&!section.visit.links.some(l=>l.url===url&&l.title===pin.visitLinkTitle)){
    section.visit.links.push({url,title:pin.visitLinkTitle});changed=true;
  }
  return changed;
}
