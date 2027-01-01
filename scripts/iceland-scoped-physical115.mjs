import {isDeepStrictEqual} from "node:util";

const blank={available:null};
const review=(sectionId,destination,website,url,checkedAt,digest,poolNames,prior,proof,scope)=>({
  sectionId,destination,website,url,checkedAt,digest,poolNames,prior,
  scopedPhysical115:true,validTo:"2027-06-30",until:"2027-07-01T00:00:00Z",
  absent:Object.keys(prior),amenities:Object.fromEntries(Object.keys(prior).map(key=>[key,proof])),
  amenityGuidance:Object.fromEntries(Object.keys(prior).map(key=>[key,scope+" "+({
    gym:"Enginn sérstakur líkamsræktarsalur er hluti af þessari baðaðstöðu.",
    cafe:"Ekkert sérstakt kaffihús er hluti af þessari baðaðstöðu.",
    sauna:"Engin sérstök sána er hluti af þessari baðaðstöðu.",
  })[key]])),
});

export const icelandScopedPhysical115Reviews=[
  // The hotel operator describes this public pool complex and its own
  // separate pool reception. Completed 2023 reconstruction and independent
  // national pool inventory corroborate the entire dedicated bath:
  // https://www.husafell.is/frettir/upplifdu-fullkomna-slokun-og-vellidan-i-lindinni
  // 2027-01-01T18:52:54.210Z 03956ef33fbb61ed29a8a5666adc2e6f7ec4e33ed8c7a279854b9904fbd8cdd1
  // https://laug.is/en/laug/husafell
  // 2027-01-01T18:52:54.392Z fda6f1b2867089bf485119a23d3314b7bca26c37023915006622c0f256d1c619
  // https://www.west.is/en/service/husafell-geothermal-baths
  // 2027-01-01T18:52:54.739Z 616494c8d1c8b168ec65fbaf2081bbe8d55a13aff1f648976286eb06000da3b1
  review("is-husafell",["Lindin í Húsafelli","","3609","Lindin í Húsafelli","Húsafelli, 320 Reykholti","outdoor",false],
    "https://www.husafell.com/activities/thermal-baths","https://www.husafell.com/faq","2027-01-01T18:52:53.901Z","a19a10d668e884671563b989aca10f8d7d66adb17137c3112d19b132cf37448d",
    ["Lindin laug 1","Lindin laug 2"],{gym:blank},"Lindin/The Springs is a geothermal public pool complex including hot tubs next to the hotel",
    "Lindin í Húsafelli er sérstök sundlaugaraðstaða með tveimur laugum, pottum, gufu-/sánuaðstöðu, búningsaðstöðu og eigin afgreiðslu. Þetta á aðeins við baðstaðinn, ekki nálægt hótel, aðra þjónustu eða útivist."),
  // Current owner describes its day spa's sauna and hot tub. Independent
  // March 2025 firsthand specialist site inspection and a second current
  // travel partner both describe the small separate spa building and
  // its entire sauna/hot pool/treatment-room footprint:
  // https://www.kimkim.com/h/skalakot-manor-hotel-hvolsvollur-iceland
  // 2027-01-01T18:56:42.393Z 0202861d0ee0dec8c346a0a9ffef7f5e58a2f910c51bceec773cf5b91d36a311
  // https://cazloyd.com/iceland/hotels/the-skalakot-manor-hotel-south-coast/
  // 2027-01-01T18:56:43.212Z 9e6735fae3ffcd8651a7af92607aa0ad21b5fe7cdee18e02d1a53e54b20063e9
  review("is-skalakot-spa",["Skálakot – heilsulind","Skálakot Manor Hotel","8613","Skálakot – heilsulind","Skálakoti, 861 Hvolsvöllur","indoor",false],
    "https://skalakot.is/spa/","https://skalakot.is/spa/","2027-01-01T18:52:09.743Z","08aa35d6315442bd8d2339b19e1b9e2ec064c44b4ca7c0b791b66b3a72bc54fa",
    [],{gym:blank},"ENJOY OUR SPA SAUNA & HOT TUB",
    "Heilsulind Skálakots er í sérstöku litlu húsi á lóð hótelsins, með saunu, heitum potti og meðferðarrými. Þetta á aðeins við auglýsta heilsulind, ekki hótelsvæðið, aðrar athafnir eða útivist."),
];
const byId=new Map(icelandScopedPhysical115Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandScopedPhysical115(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  let changed=false;
  for(const key of pin.absent){
    if(!isDeepStrictEqual(section.amenities[key],pin.prior[key]))continue;
    section.amenities[key]={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
      validTo:pin.validTo,guidance:pin.amenityGuidance[key]};
    changed=true;
  }
  return changed;
}
