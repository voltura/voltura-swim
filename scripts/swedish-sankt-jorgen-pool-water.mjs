import {nordicPageFingerprint} from "./nordic-page-fingerprint.mjs";
const id="sankt-jorgen-park-spa",name="Sankt Jörgen Park Spa & Pool Club";
const site="https://www.sanktjorgenpark.se/paket/day-bliss",sourceUrl="https://www.sanktjorgenpark.se/spa",inventory="https://www.sanktjorgenpark.se/spa/pool-club";
const targets=["Uppvärmd inomhuspool","Varm utomhuskälla"];
const names=[...targets,"Utomhuspool (sommartid)","Isvak i ritualspaet"];
const note="Sankt Jörgen Park annonserar 33 °C för Pool Clubs inomhuspool och varma utomhuskälla som finns året runt. Detta är annonserad temperatur, inte en aktuell mätning. Temperaturen i den extra sommarpoolen är inte verifierad på samma sätt.";
const links=[{title:"Spaets annonserade temperatur för Pool Club",url:sourceUrl},{title:"Pool Clubs åretruntspooler och extra sommarpool",url:inventory}];
function fits(s){return s?.id===id&&s.name===name&&s.website===site&&s.address==="Knipplekullen 10"&&s.environment==="mixed"&&s.pools?.length===names.length&&names.every(n=>s.pools.filter(p=>p.name===n&&p.kind==="leisure"&&(p.quantity??1)===1).length===1);}
function identity(f,s){return f?.id===id&&f.name===name&&f.operator==="Sankt Jörgen Park"&&f.municipalityCode==="1480"&&f.sections.length===1&&fits(s);}
export function verifySanktJorgenYearRoundPools(html){
  const a=nordicPageFingerprint(html,inventory);
  return a.canonical===inventory&&a.title==="Göteborgs njutigaste Pool Club | Sankt Jörgen Park"&&a.headings.includes("Pool Club")&&
    ["Här väntar en upplevelsepool inomhus, en varm källa under bar himmel, loungeytor och sköna vilobäddar","Sommartid öppnar vi upp ytterligare en utomhuspool"].every(p=>a.text.includes(p));
}
export function verifySanktJorgenPoolNominalWater(html){
  const a=nordicPageFingerprint(html,sourceUrl);
  return a.canonical===sourceUrl&&a.title==="Spahotell i Göteborg – Vinnare 2026 | Sankt Jörgen Park"&&a.headings.includes("Spa & Pool Club")&&
    a.text.includes("På Pool Club njuter du av inomhus- och utomhuspooler som levererar sommarkänsla året om. 33 grader i vattnet,")?33:undefined;
}
const independent=p=>p?.temperatureSource?.url&&p.temperatureSource.url!==sourceUrl||p?.temperatureMinimumSource?.url&&p.temperatureMinimumSource.url!==sourceUrl;
function owns(p,now){const t=Date.parse(p?.temperatureSource?.checkedAt);return p?.temperatureSource?.url===sourceUrl&&p.temperature?.[0]===33&&p.temperature?.[1]===33&&Number.isFinite(t)&&t<=now;}
function apply(p,source){const out={...p,temperature:[33,33],temperatureSource:source};delete out.temperatureApproximate;delete out.temperatureRangeApproximate;return out;}
export async function collectSanktJorgenPoolWater(f,previous,stamp,fetchOfficial,trySource){
  const s=f.sections?.[0],now=Date.parse(stamp);
  if(!identity(f,s)||!Number.isFinite(now))return f;
  const priorPool=n=>fits(previous)?previous.pools.find(p=>p.name===n):undefined;
  const ownPrior=n=>[s.pools.find(p=>p.name===n),priorPool(n)].filter(p=>owns(p,now)).sort((a,b)=>Date.parse(b.temperatureSource.checkedAt)-Date.parse(a.temperatureSource.checkedAt))[0];
  const wanted=targets.filter(n=>!independent(s.pools.find(p=>p.name===n))&&!independent(priorPool(n)));
  let live;
  if(wanted.some(n=>{const p=ownPrior(n);return !p||now-Date.parse(p.temperatureSource.checkedAt)>=23*3600000;})){
    live=await trySource(inventory,async()=>{const html=await fetchOfficial(inventory);try{return verifySanktJorgenYearRoundPools(html)}catch{return false;}});
    if(live===true)live=await trySource(sourceUrl,async()=>{const html=await fetchOfficial(sourceUrl);try{return verifySanktJorgenPoolNominalWater(html)===33}catch{return false;}});
  }
  let changed=false;
  const pools=s.pools.map(p=>{
    if(!targets.includes(p.name)||independent(p))return p;
    const prev=priorPool(p.name);
    if(independent(prev)){const out={...p};for(const k of ["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureApproximate","temperatureRangeApproximate"]){if(prev[k]!==undefined)out[k]=prev[k];else delete out[k];}changed=true;return out;}
    const old=ownPrior(p.name),source=live===true?{url:sourceUrl,checkedAt:stamp}:
      live===undefined&&old&&now-Date.parse(old.temperatureSource.checkedAt)<7*86400000?old.temperatureSource:undefined;
    if(source){changed=true;return apply(p,source);}
    if(owns(p,now)){const out={...p};delete out.temperature;delete out.temperatureSource;changed=true;return out;}
    return p;
  });
  const visit=s.visit??{notes:[],links:[]},notes=visit.notes.filter(n=>n!==note),vlinks=visit.links.filter(l=>!(l.url===sourceUrl&&l.title===links[0].title));
  if(targets.every(n=>owns(pools.find(p=>p.name===n),now))){notes.push(note);for(const l of links)if(!vlinks.some(v=>v.url===l.url))vlinks.push(l);}
  return changed||visit.notes.includes(note)?{...f,sections:[{...s,pools,visit:{...visit,notes,links:vlinks}}]}:f;
}
