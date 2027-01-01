import {isDeepStrictEqual} from "node:util";
const url="https://laug.is/laug/sundlaug-stodvarfjardar";
const website="https://www.fjardabyggd.is/ibuar/ithrottir-og-tomstundir/sundlaugar";
const validTo="2027-06-30",until="2027-07-01T00:00:00Z";
// Exact current municipal pool source (same reviewed article identity)
// 2027-01-01T21:18:25.403Z c90b6ff7e9c2840b6798c5232ce4dc59ba43242dc7da2993892f80855b02293a.
// Independent detailed venue history expressly documents the single 136 m²
// stone changing facility at the south end of the pool, the outdoor pool
// and hot pot, https://www.islandihnotskurn.is/place/sundlaug-stodvarfjardar
// 2027-01-01T21:18:25.848Z f0f122aeda61a48c13737e29e4422f8c73c08dd3579bfc61408f44fbc445e9c0.
// Current venue directory independently confirms the same pool, hot pot,
// and stone changing building. The determination is limited to this
// immediate bathing footprint, excluding school, sports hall and community.
export const icelandScopedPhysical123Reviews=[{
  sectionId:"is-sundlaug-stodvarfjardar",destination:["Sundlaug Stöðvarfjarðar","","7300","Sundlaug Stöðvarfjarðar",
    "Skólabraut 20, 755 Stöðvarfjörður","outdoor",false],url,website,
  checkedAt:"2027-01-01T21:18:25.994Z",digest:"71c1c3fc9ed961f059232d09a9c445d61bb2bbb139d5b59d193982dfe6c13b09",
  poolNames:["Útilaug"],prior:{sauna:{available:null,source:{url:website,checkedAt:"2026-12-10T21:30:00Z"}}},
  scopedPhysical123:true,validTo,until,absent:["sauna","cafe"],
  amenities:{
    sauna:"Við laugina er einn heitur pottur og búningsaðstaða í steinhúsi við syðri enda laugarinnar.",
    cafe:"Við laugina er einn heitur pottur og búningsaðstaða í steinhúsi við syðri enda laugarinnar."
  },
  amenityGuidance:{
    sauna:"Við sjálfa útilaug Stöðvarfjarðar er heitur pottur og sérstakt steinhús fyrir búningsaðstöðu við suðurenda laugarinnar. Engin sérstök sána tilheyrir þessari afmörkuðu sundaðstöðu. Þetta á ekki við um íþróttahús, skóla eða aðra starfsemi í þorpinu.",
    cafe:"Við sjálfa útilaug Stöðvarfjarðar er heitur pottur og sérstakt steinhús fyrir búningsaðstöðu við suðurenda laugarinnar. Ekkert sérstakt kaffihús tilheyrir þessari afmörkuðu sundaðstöðu. Þetta á ekki við um íþróttahús, skóla eða aðra starfsemi í þorpinu."
  },
}];
export function recordIcelandScopedPhysical123(section,review,source){
  const pin=icelandScopedPhysical123Reviews[0];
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
