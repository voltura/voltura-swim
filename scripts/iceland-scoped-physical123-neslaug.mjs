import {isDeepStrictEqual} from "node:util";
const url="https://www.skeidgnup.is/is/ithrottir-og-utivist/heilsueflandi-samfelag/neslaug-i-arnesi";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// Exact 16 December municipal decision on separate pool and sports-centre
// opening: https://www.skeidgnup.is/is/stjornsysla/fundargerdir/sveitarstjorn/764
// 2027-01-01T21:23:25.979Z 3d1a663d8b9a259e9af2e4d78273a11ee558e75a16b98552a53c0ad773d46df3.
// Independent historic footprint identifies old pool by Kálfá/Nónsteinn:
// https://www.skeidgnup.is/static/files/Skyrslur/20240424-thettbyli-vid-arnes-addragandi-og-upphafsar_sent.pdf
// p.10, 2027-01-01T21:23:37.125Z 1d19db516aea585c03d3c58bc5d694f913aefd611143ddc1ab60c9fc96dff537.
// 4 March municipal council confirms the new sports centre is physically
// connected to Þjórsárskóli, not this earlier standalone pool:
// https://www.skeidgnup.is/is/stjornsysla/fundargerdir/sveitarstjorn/722
// 2027-01-01T21:23:26.184Z e1f2a36bd4eac99a200a33ee68168831b9c8c49ece3e831feed25761a64fbff7.
// Independent current pool profile https://laug.is/en/laug/neslaug
// 2027-01-01T21:23:26.386Z ef228ef582443634a8497d2930743e34b29ff87108d67111239dad93e26185ff.
// The gym determination excludes the separately managed sports centre, and
// does not promise that its electronic admission is already operational.
export const icelandScopedPhysical123NeslaugReviews=[{
  sectionId:"is-neslaug",destination:["Neslaug","","8720","Neslaug","Árnesi, 804 Selfossi (dreifbýli)","outdoor",false],
  url,website:url,checkedAt:"2027-01-01T21:23:25.669Z",
  digest:"f87172587b855427c92aa18b60f89adc75631a5e08dadede1413e126520f4a19",
  poolNames:["12.5×12.5 m laug"],prior:{gym:{available:null,source:{url,checkedAt:"2026-12-10T22:30:00.000Z"}}},
  scopedPhysical123Neslaug:true,validTo,until,absent:["gym"],
  amenities:{gym:"Laugin er 12.5 m á lengd og breidd. Heitur pottur."},
  amenityGuidance:{gym:"Enginn sérstakur líkamsræktarsalur er hluti af sjálfri Neslaug við Kálfá. Tækjasalur er í nýrri, aðskildri íþróttamiðstöð sambyggðri Þjórsárskóla í Árnesi. Samkvæmt samþykkt sveitarstjórnar 16. desember 2026 er fyrirkomulag rafræns aðgangs og opnunartíma í þeirri miðstöð enn í þróun. Ekki er staðfestur aðgangur að henni með sundmiða."},
}];
export function recordIcelandScopedPhysical123Neslaug(section,review,source){
  const pin=icelandScopedPhysical123NeslaugReviews[0];
  if(section.id!==pin.sectionId||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||Boolean(section.reservationOnly)!==pin.destination[6]||
      section.website!==pin.website||section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||source.url!==pin.url||
      !(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  let changed=false;
  for(const key of pin.absent){
    if(!isDeepStrictEqual(section.amenities[key],pin.prior[key]))continue;
    section.amenities[key]={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},validTo:pin.validTo,
      guidance:pin.amenityGuidance[key]};
    changed=true;
  }
  return changed;
}
