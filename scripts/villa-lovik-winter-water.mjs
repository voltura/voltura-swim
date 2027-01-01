import { nordicPageFingerprint } from "./nordic-page-fingerprint.mjs";

const id = "villa-lovik-spa";
const url = "https://www.lovik.se/spa/";
const name = "Uppvärmd utomhuspool";
const note = "Villa Lovik anger poolens temperatur vintertid; vattnet är något svalare under sommaren men en sommartemperatur anges inte.";
const winter = stamp => {
  const match = /^(\d{4})-(\d{2})-\d{2}(?:T|$)/u.exec(stamp ?? "");
  if (!match) return undefined;
  const year = Number(match[1]), month = Number(match[2]);
  return month===12 ? year+1 : month===1||month===2 ? year : undefined;
};
export function reviewedVillaLovikWinterWater(html) {
  const a = nordicPageFingerprint(html,url);
  if(a.canonical!==url||a.title!=="Spa by Villa Lovik | Lidingö, Stockholm"||
     !a.text.includes("Vår spaavdelning erbjuder en varm och inbjudande atmosfär. Här finns:")) {
    throw new Error("Unrecognized Villa Lovik pool page");
  }
  const matches=[...a.text.matchAll(/Utomhuspool som är (\d{2}) grader varm under vintern och något svalare under sommaren/gu)];
  const value=Number(matches[0]?.[1]);
  if(matches.length!==1||value<25||value>42)throw new Error("Missing unique winter temperature at Villa Lovik");
  return value;
}
export async function collectVillaLovikWinterWater(facility, previous, stamp, fetchOfficial, trySource) {
  if(facility.id!==id||facility.sections.length!==1)return facility;
  const s=facility.sections[0];
  if(s.id!==id||s.website!==url)return facility;
  const targets=s.pools?.filter(p=>p.name===name&&p.kind==="leisure"&&(p.quantity??1)===1);
  if(targets?.length!==1)return facility;
  const target=targets[0],season=winter(stamp);
  const own=p=>p?.temperatureSource?.url===url&&Number.isFinite(Date.parse(p.temperatureSource.checkedAt));
  const usable=p=>own(p)&&typeof p.temperatureApproximate==="number"&&p.temperatureApproximate>=25&&p.temperatureApproximate<=42&&
    winter(p.temperatureSource.checkedAt)===season&&Date.parse(p.temperatureSource.checkedAt)<=Date.parse(stamp);
  if(target.temperatureSource&&!own(target)||target.temperatureMinimumSource&&target.temperatureMinimumSource.url!==url||
    !target.temperatureSource&&(target.temperature!==undefined||target.temperatureApproximate!==undefined||target.temperatureRangeApproximate!==undefined))return facility;
  const prior=previous?.id===s.id&&previous.website===url?previous.pools?.find(p=>p.name===name&&p.kind===target.kind):undefined;
  const copy={...target};
  if(!season) {
    // The operator does not publish summer degrees. Retire our winter value
    // rather than keep a misleading year-round temperature.
    if(!own(target))return facility;
    delete copy.temperatureSource;
    delete copy.temperatureApproximate;
    delete copy.temperature;
    delete copy.temperatureRangeApproximate;
    return {...facility,sections:[{...s,pools:s.pools.map(p=>p===target?copy:p)}]};
  }
  const checked=await trySource(url,async()=>reviewedVillaLovikWinterWater(await fetchOfficial(url)));
  const value=typeof checked==="number"&&checked>=25&&checked<=42?checked:undefined;
  const old=usable(target)?target:usable(prior)?prior:undefined;
  const source=value===undefined?old?.temperatureSource:{url,checkedAt:stamp};
  if(!source){
    if(!own(target))return facility;
    delete copy.temperatureSource;
    delete copy.temperatureApproximate;
    delete copy.temperature;
    delete copy.temperatureRangeApproximate;
    return {...facility,sections:[{...s,pools:s.pools.map(p=>p===target?copy:p)}]};
  }
  delete copy.temperature;
  delete copy.temperatureRangeApproximate;
  copy.temperatureApproximate=value??old.temperatureApproximate;
  copy.temperatureSource=source;
  const visit=s.visit??{notes:[],links:[]};
  const link={title:"Villa Loviks vintertemperatur",url};
  return {...facility,sections:[{...s,pools:s.pools.map(p=>p===target?copy:p),visit:{...visit,
    notes:[...new Set([...visit.notes,note])],links:visit.links.some(l=>l.url===url)?visit.links:[...visit.links,link]}}]};
}
