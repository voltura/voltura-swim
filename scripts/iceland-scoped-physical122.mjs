import {isDeepStrictEqual} from "node:util";
const url="https://www.ffa.is/skalar/allir-skalar/laugafell";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// Exact current operator sanitary-house scope: toilets and changing cubicles
// for the adjacent pool, https://www.ffa.is/en-gb/all-cabins/laugafell
// 2027-01-01T21:08:35.367Z digest 284903d9dc4d4b8978a0273bae550328179bf110d5fd79f9789ad7de87f78d7c.
// Independent 20 August 2026 municipal parcel disposition enumerates four
// existing FFA structures, consistent with the operator maintenance committee
// explicitly enumerating two houses, sanitary house and pool:
// https://www.esveit.is/eyjafjardarsveit/stjornsysla/skjol-og-utgefid-efni/fundargerdir/sveitarstjorn/3074
// 2027-01-01T21:08:39.979Z digest c1007d6e44ca7a78195fc0a8f15250ed269d7af24760c2dfe4243afa55187fc6.
// https://www.ffa.is/felagid/um-ffa/stjorn-og-nefndir
// 2027-01-01T21:08:38.331Z digest 2b3fe3e6b98acef1e27bc30cac1d39d087277e273e358fabf72b93fa5524f750.
// The two determinations apply solely to the pool and its sanitary building,
// not the other accommodation, camping or services, or future availability.
export const icelandScopedPhysical122Reviews=[{
  sectionId:"is-laugafell",destination:["Laugin í Laugafelli","Ferðafélag Akureyrar","6513","Laugin í Laugafelli",
    "Laugafell, Eyjafjarðarsveit","outdoor",false],url,website:url,
  checkedAt:"2027-01-01T21:10:16.322Z",digest:"f25e80ac4feda0b1467bca070a80e72f8df8dc6f1fbd3e4008457fcbf4b81e00",
  poolNames:["Jarðhitalaug"],prior:{gym:{available:null},sauna:{available:null}},
  scopedPhysical122:true,validTo,until,absent:["gym","sauna"],
  amenities:{gym:"Veglegt snyrtihús var byggt á svæðinu 1998.",sauna:"Veglegt snyrtihús var byggt á svæðinu 1998."},
  amenityGuidance:{
    gym:"Við sjálfa jarðhitalaugina í Laugafelli er sér snyrtihús með salerni og búningsklefum. Enginn sérstakur líkamsræktarsalur er hluti af þessari afmörkuðu baðaðstöðu. Þetta á ekki við um aðra skála, tjaldsvæði eða þjónustu á svæðinu.",
    sauna:"Við sjálfa jarðhitalaugina í Laugafelli er sér snyrtihús með salerni og búningsklefum. Engin sérstök sána er hluti af þessari afmörkuðu baðaðstöðu. Þetta á ekki við um aðra skála, tjaldsvæði eða þjónustu á svæðinu.",
  },
}];
export function recordIcelandScopedPhysical122(section,review,source){
  const pin=icelandScopedPhysical122Reviews[0];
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
