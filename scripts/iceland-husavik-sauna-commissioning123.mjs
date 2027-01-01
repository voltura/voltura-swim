import {isDeepStrictEqual} from "node:util";
// The municipal construction decision and current operator identity corroborate
// the pool manager's dated interview. An installed cabin is not yet a public
// sauna service: preserve unknown until a commissioned opening is documented.
// https://www.nordurthing.is/is/stjornsysla/skjol-og-utgefid-efni/fundargerdir/malsnumer/202611118
// 2027-01-01T21:26:15.976Z 7ddc67eb57673e04bc807c301a1955309c1c6e622816c77d7fe47364d90ecf60.
// https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur
// 2027-01-01T21:26:16.156Z 8ad6d3d0666296da121f2b0c388dde9bed1619b7faf694162a4e458b6afaf7d6.
export const husavikSaunaCommissioning123={
  sectionId:"is-sundlaug-husavikur",destination:["Sundlaug Húsavíkur","","6100","Sundlaug Húsavíkur","Laugarbrekku 2, 640 Húsavík","outdoor",false],
  website:"https://www.nordurthing.is/is/thjonusta/ithrottir-og-tomstundir/ithrottamannvirki/sundlaug-husavikur",
  url:"https://www.vikubladid.is/is/moya/news/langthradur-saunaklefi-kominn-i-sundlaug-husavikur-1",
  checkedAt:"2027-01-01T21:26:15.698Z",digest:"af788f5230edaa19cb8a9af2ecb898035db6ee954cc533d0ddbb389554ca6d36",
  husavikSaunaCommissioning:true,until:"2027-02-01T00:00:00Z",
  visitLinkTitle:"Sundlaug Húsavíkur – nýr saunaklefi 23. desember 2026",
  visitProof:"Í húsinu eru hefðbundinn þurrgufuklefi og innrauður saunaklefi með sameiginlegu forrými.",
  note:"Nýr klefi með hefðbundinni þurrsánu og innrauðri sánu var hífður á sinn stað á sundlaugarsvæðinu 23. desember 2026. Í viðtali þann dag sagði rekstrarstjóri að ætlunin væri að taka hann í notkun strax á nýju ári. Opnun fyrir gesti var enn óstaðfest við athugun 1. janúar 2027; hafið samband við sundlaugina áður en komið er sérstaklega til að nota sánu. Ný athugun eigi síðar en 31. janúar 2027."
};
export function recordHusavikSaunaCommissioning123(section,review,source){
  const pin=husavikSaunaCommissioning123;
  if(!isDeepStrictEqual(pin,review)||section.id!==pin.sectionId||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until))||section.amenities.sauna?.available!==null||section.closure||
      !Array.isArray(section.visit?.notes)||section.visit.notes.includes(pin.note)||!Array.isArray(section.visit?.links)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),["16,67 m laug","Barnalaug"]))return false;
  section.visit.notes.push(pin.note);
  if(!section.visit.links.some(l=>l.url===pin.url))section.visit.links.push({title:pin.visitLinkTitle,url:pin.url});
  return true;
}
