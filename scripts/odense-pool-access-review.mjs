import {correctedOdenseUniversityDestination} from "./odense-university-location.mjs";

const prefix="https://odense-idraetspark.dk/";
const measurementTime="2026-12-11T07:51:00.000Z";
const hoejmeLegacySource="https://svomning.dk/haller/haller_info.php?id=172&tilf=111";
const match={
  "dk-hoejme-svoemmehal":{
    name:"Højme Svømmehal",address:"Højmevænget 3B, 5250 Odense SV",slug:"hoejme",
    pool:{name:"Varmtvandsbassin",kind:"leisure",length:10,temperature:[34,34]},
    notes:[
      "Motionsbassinet måler 25 × 12,5 m. Varmtvandsbassinet måler 10 × 5 m og er 34 °C.",
      "Odense Idrætspark oplyser, at der er lifte ved bassinerne, handicapomklædningsrum og en særskilt indgang til varmtvandsbassinet. Kontakt anlægget for at afklare, hvordan indgangen og liften kan benyttes ved dit besøg.",
    ],
  },
  "dk-universitetet-svoemmehal":{
    name:"Universitetets Svømmehal",address:"Campusvej 55, 5230 Odense M",slug:"universitetet",
    pool:{name:"Konkurrencebassin",kind:"lap",length:50},accessDetail:prefix+"universitets-svoemmehallen",
    notes:[
      "Konkurrencebassinet måler 50 × 21 m. Dette er bassinets mål, ikke en bekræftelse af ledige baner.",
      "Ved konkurrencebassinets dybe ende (3,8 m) er der en lift med sele til op til 200 kg. Svømmehallen har handicapvenlige brusere og indgangsparti. Kontakt anlægget for de praktiske forhold ved brug af liften.",
    ],
  },
};
const fresh=(old,now)=>Number.isFinite(Date.parse(now))&&Date.parse(measurementTime)<=Date.parse(now)&&
  (!old||!Object.hasOwn(old,"checkedAt")||old.checkedAt===""||
    Number.isFinite(Date.parse(old.checkedAt))&&Date.parse(old.checkedAt)<Date.parse(measurementTime));
const samePool=(a,b)=>a&&b&&Object.keys(a).length===Object.keys(b).length&&
  Object.keys(b).every(key=>JSON.stringify(a[key])===JSON.stringify(b[key]));
const knownHoejmeLap=pool=>pool?.name==="25 m bassin"&&pool.length===25&&pool.kind==="lap"&&pool.lanes===6&&
  pool.lanesSource?.url===hoejmeLegacySource&&Object.keys(pool).every(key=>["name","length","kind","lanes","lanesSource"].includes(key));

export function applyOdensePoolAccessReview(market,facility,section,reviewed,now){
  const venue=Object.hasOwn(match,facility.id)?match[facility.id]:undefined;
  if(market!=="dk"||!venue||!reviewed||facility.id!==section.id||section.id!==reviewed.id||
     facility.operator!=="Odense Idrætspark"||facility.municipality!=="Odense"||facility.municipalityCode!=="461"||
     facility.name!==venue.name||facility.hotel||facility.upcoming||facility.sections?.length!==1||
     section.name!==venue.name||reviewed.name!==venue.name||section.environment!=="indoor"||reviewed.environment!=="indoor"||
     (section.address!==venue.address&&!correctedOdenseUniversityDestination(facility,section,venue.address))||reviewed.address!==venue.address||section.memberSwimming||section.reservationOnly)return false;
  const url=prefix+"aabningstider-og-info/svoemmehallen-"+venue.slug;
  if(section.website!==url||reviewed.website!==url)return false;
  const source={url,checkedAt:measurementTime};
  const pools=section.pools;
  if(!Array.isArray(pools))return false;
  const isHoejme=venue.slug==="hoejme";
  // Never replace a different populated pool layout or fresh alternative.
  const layout=isHoejme ? knownHoejmeLap(pools[0])&&(pools.length===1||pools.length===2&&samePool(pools[1],venue.pool)) :
    pools.length===0||pools.length===1&&samePool(pools[0],venue.pool);
  if(!layout)return false;
  let changed=false;
  if(fresh(section.sources?.poolMeasurements,now)){
    section.pools=[...(isHoejme?[pools[0]]:[]),structuredClone(venue.pool)];
    section.sources={...section.sources,poolMeasurements:source};changed=true;
  }
  if(fresh(section.sources?.visit,now)){
    const links=[...(section.visit?.links??[])];
    if(venue.accessDetail&&!links.some(link=>link.url===venue.accessDetail)){
      links.push({title:"Lift og handicapadgang",url:venue.accessDetail});
    }
    section.visit={...section.visit,notes:[...new Set([...(section.visit?.notes??[]),...venue.notes])],links};
    section.sources={...section.sources,visit:source};changed=true;
  }
  const access=section.amenities?.accessible;
  if((!access||access.available===null||access.source?.url===url)&&
     fresh(access?.source,now)&&fresh(section.sources?.accessibility,now)){
    section.amenities={...section.amenities,accessible:{available:true,source}};
    section.sources={...section.sources,accessibility:source};changed=true;
  }
  return changed;
}
