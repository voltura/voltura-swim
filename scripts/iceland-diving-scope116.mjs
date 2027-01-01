import {isDeepStrictEqual} from "node:util";
import {icelandScopedPhysical109Reviews} from "./iceland-scoped-physical109.mjs";
import {icelandScopedPhysical110Reviews} from "./iceland-scoped-physical110.mjs";
import {icelandScopedPhysical115Reviews} from "./iceland-scoped-physical115.mjs";

// These eight previously independently verified complete physical
// bathing inventories contain only the natural rock bath/stream,
// small soaking tubs, or a single sauna cabin with natural sea cooling.
// The original current owner and independent constructed site receipts
// remain in those reviews; no new observation date or dive safety claim
// is derived from a no-diving rule, water depth or adjacent site.
const scopes={
  "is-hellulaug":"Hellulaug er náttúrulaug í fjöruborðinu án byggðrar þjónustuaðstöðu, við stíg og bílastæði. Hótel og tjaldsvæði í Flókalundi eru aðskilin þjónusta.",
  "is-gudrunarlaug":"Guðrúnarlaug er endurgerð söguleg náttúrulaug með litlu blygðunarhúsi; sundlaug og þjónusta Dalahótels eru aðskilin.",
  "is-pottarnir-a-drangsnesi":"Pottarnir í fjöruborðinu eru þrír, með aðskildu búnings- og sturtuhúsi handan götunnar. Þetta á aðeins við þessa potta, ekki Sundlaug Drangsness. Endurbætur voru boðaðar í október 2026; framtíðaraðstaða óstaðfest.",
  "is-reykjadalslaug":"Baðsvæðið uppi við Klambragil er náttúrulegur farvegur Reykjadalsár með trépalli og einföldum skýlum til fataskipta. Þetta á ekki við þjónustumiðstöðina og Reykjaböð við upphaf gönguleiðarinnar.",
  "is-skalakot-spa":"Heilsulind Skálakots er í sérstöku litlu húsi á hótellóð, með saunu, heitum potti og meðferðarrými. Þetta á ekki við aðra hótelþjónustu eða útivist.",
  "is-hvanndalir-spa":"Heilsulind Hvanndalir Lodge er með heitan útipott, kaldan pott, saunur, hvíldarrými og meðferðarherbergi. Þetta á aðeins við auglýsta heilsulind, ekki aðra starfsemi eða útivist.",
  "is-bryggjusauna":"Bryggjusauna við Kristjánsgötu er sjálfstætt gufuhús með búnings- og sturtuaðstöðu og náttúrulegum sjó til kælingar. Þetta á aðeins við gufuaðstöðuna, ekki aðra aðstöðu við höfnina.",
  "is-kria-fargufa":"Kría fargufa er sjálfstæð færanleg viðarkynt baðstofa utan sundstaða með búningsrými og náttúrulegum sjó til kælingar. Þetta á aðeins við bókaða baðstofuna, ekki aðra aðstöðu í Gufunesi.",
};
export const icelandDivingScope116Reviews=[
  ...icelandScopedPhysical109Reviews,...icelandScopedPhysical110Reviews,...icelandScopedPhysical115Reviews,
].filter(r=>Object.hasOwn(scopes,r.sectionId)).map(r=>({
  sectionId:r.sectionId,destination:r.destination,website:r.website,url:r.url,checkedAt:r.checkedAt,digest:r.digest,
  poolNames:r.poolNames,scopedDiving116:true,validTo:r.validTo??"2027-06-30",until:r.until,
  absent:["divingTower"],amenities:{divingTower:Object.values(r.amenities)[0]},
  amenityGuidance:{divingTower:scopes[r.sectionId]+" Enginn fastur stökkturn eða stökkpallur er hluti af þessari baðaðstöðu. Þetta staðfestir ekki aðgengi eða öryggi við sund eða köfun."},
}));
const byId=new Map(icelandDivingScope116Reviews.map(r=>[r.sectionId,r]));
export function recordIcelandDivingScope116(section,review,source){
  const pin=byId.get(section.id);
  if(!pin||!isDeepStrictEqual(review,pin)||section.name!==pin.destination[3]||
      section.address!==pin.destination[4]||section.environment!==pin.destination[5]||
      Boolean(section.reservationOnly)!==pin.destination[6]||section.website!==pin.website||
      section.poolCount!=null||!Array.isArray(section.pools)||
      !isDeepStrictEqual(section.pools.map(p=>p.name),pin.poolNames)||
      source.url!==pin.url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||
      !(Date.parse(source.checkedAt)<Date.parse(pin.until))||
      section.amenities.divingTower!==undefined)return false;
  section.amenities.divingTower={available:false,source:{url:pin.url,checkedAt:pin.checkedAt},
    validTo:pin.validTo,guidance:pin.amenityGuidance.divingTower};
  return true;
}
