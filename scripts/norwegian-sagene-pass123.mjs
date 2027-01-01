import {isDeepStrictEqual} from "node:util";
const url="https://oslobadstuforening.no/manedskort/";
export const sagenePass123={
  sectionId:"no-sagene-folkebad",website:"https://oslobadstuforening.no/sagene-folkebad/",
  destination:["Sagene Folkebad","Oslo Badstuforening","0301","Sagene Folkebad","Sandakerveien 3, 0473 Oslo","indoor",false],
  url,checkedAt:"2027-01-01T21:36:51.037Z",until:"2027-12-30T23:00:00Z",
  digest:"300b9cb034a306f6d6988de0a25fb7756ee4490823a91bde1e7a2b2c055ddbb5",sagenePass123:true,
  proofs:["Abonnement på månedskort koster (fra 1.1.2027) kr 620 per måned. Årskort koster (fra 1.1.2027) kr 6200 per år.",
    "Medlemskap koster kr 400 per kalenderår (1.1. til 31.12)",
    "På Sagene Folkebad er også øktene med badstue + basseng inkludert."],
  offer:{title:"Medlemsabonnement og årskort 2027",scope:"Oslo Badstuforening · økter med badstue og basseng på Sagene",
    prices:["Månedskort (abonnement) 620 kr per måned","Årskort 6 200 kr per år","Påkrevd separat medlemskap 400 kr per kalenderår"],
    terms:["Medlemskap i Oslo Badstuforening er påkrevd. Kortene inkluderer økter med badstue og basseng på Sagene Folkebad; ikke ritualer, fjordturer eller privat booking.",
      "Dette er medlemskort, ikke pris for enkeltbillett eller garanti om ledig økt. Sjekk aktuell bestilling og medlemsvilkår."]}
};
// Independent owner English terms observed 2027-01-01T21:36:51.172Z,
// normalized digest 910678befb06eef2cc1cdafa7b874008d39eb413be55062b1424e301bc7796b2.
// Old single-entry 2026 receipt is not a predecessor of a membership
// product. Keep it unchanged and stale; never use the pass to re-stamp it.
export function recordSagenePass123(s,r,source,rechecked=false){
  const pin=sagenePass123;
  if(!isDeepStrictEqual(r,pin)||s.id!==pin.sectionId||s.name!==pin.destination[3]||s.address!==pin.destination[4]||
    s.environment!==pin.destination[5]||Boolean(s.reservationOnly)!==pin.destination[6]||s.website!==pin.website||
    source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(source.checkedAt)<Date.parse(pin.until)))return false;
  const previous=s.admission??[],next={...source,...structuredClone(pin.offer)};
  const owned=previous.filter(a=>a.url===url&&a.title===pin.offer.title);
  if(owned.length>1)return false;
  if(owned.length===1){
    const old=owned[0];
    if(!rechecked||!isDeepStrictEqual(old,{...next,checkedAt:old.checkedAt})||
      !(Date.parse(old.checkedAt)>=Date.parse(pin.checkedAt))||!(Date.parse(old.checkedAt)<Date.parse(source.checkedAt)))return false;
    s.admission=previous.map(a=>a===old?next:a);return true;
  }
  // An unrelated existing product at this exact URL may have changed.
  // Leave it alone rather than add a competing membership interpretation.
  if(previous.some(a=>a.url===url))return false;
  s.admission=[...previous,next];return true;
}
