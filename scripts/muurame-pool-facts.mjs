const id="fi-muuramen-uimahalli";
const operator="Muurame";
const source="https://www.muurame.fi/palvelut/uimahallin-esittely/";
const lipas="https://api.lipas.fi/v1/sports-places/505907";
const oldAt="2026-12-07T17:43:22.149Z";
const expected=new Map([
  ["Kuntouintiallas",[25,27]],["Monitoimiallas",[8,30]],["Lastenallas",[8,30]],["Kylmäallas",[2,9]],
]);
const timestamp=source=>Date.parse(source?.checkedAt??"");
// Recognize the incoming packet independently of the destination. A
// renamed/replaced operator or another basin under the same seed ID must
// not cause this targeted packet to fall through to generic overwrites.
export const isMuurameMeasuredReview=reviewed=>
  reviewed?.id===id && reviewed.sources?.poolMeasurements?.url===source;
export const isMuurameDestination=(market,facility,section)=>
  market==="fi" && facility.id===id && facility.operator===operator && facility.municipality===operator &&
  facility.municipalityCode==="500" && section.id===id && section.environment==="indoor" &&
  section.website==="https://www.muurame.fi/palvelut/uimahalli-kuntosali-aallotar/";

function oldAlias(p) {
  if(Object.keys(p).length<4 || Object.keys(p).some(k=>!["name","length","kind","temperature","temperatureSource"].includes(k)) ||
     p.temperatureSource?.url!==lipas || p.temperatureSource.checkedAt!==oldAt)return undefined;
  if(p.name==="Pääallas" && p.length===25 && p.kind==="lap" && p.temperature===27)return "Kuntouintiallas";
  if(p.name==="Allas 2" && p.length===7 && p.kind===undefined && p.temperature===30)return "Lastenallas";
}
export function applyMuurameMeasuredReview(section,reviewed) {
  const review=reviewed.sources.poolMeasurements;
  const t=timestamp(review);
  const old=section.pools;
  const incoming=reviewed.pools;
  if(!Number.isFinite(t) || incoming.length!==expected.size ||
    new Set(incoming.map(p=>p.name)).size!==expected.size || reviewed.poolCount!==expected.size ||
    incoming.some(p=>{
      const [length,water]=expected.get(p.name)??[];
      return p.length!==length || p.temperature?.length!==2 || !p.temperature.every(n=>n===water) ||
        p.temperatureSource?.url!==source || p.temperatureSource.checkedAt!==review.checkedAt ||
        (p.name==="Kuntouintiallas" ? !(p.kind==="lap" && p.lanes===4 && p.lanesSource?.url===source && p.lanesSource.checkedAt===review.checkedAt)
          : !(p.kind==="leisure" && p.lanes===undefined));
    }))return false;
  const updated=[...old];
  for(const p of incoming){
    const hits=old.map((x,i)=>({x,i})).filter(({x})=>x.name===p.name || oldAlias(x)===p.name);
    if(hits.length>1)continue;
    if(hits.length===0){
      // A newer or differently sourced alias isn't necessarily the same basin.
      if(old.some(x=>x.name===(p.name==="Kuntouintiallas"?"Pääallas":p.name==="Lastenallas"?"Allas 2":null)))continue;
      updated.push(p);
      continue;
    }
    const {x,i}=hits[0];
    if([x.temperatureSource,x.temperatureMinimumSource,x.lanesSource].some(s=>timestamp(s)>=t))continue;
    updated[i]={...x,...p};
  }
  if(JSON.stringify(old)===JSON.stringify(updated))return false;
  section.pools=updated;
  if(updated.length===expected.size && updated.every(p=>expected.has(p.name)))section.poolCount=reviewed.poolCount;
  section.sources={...section.sources,poolMeasurements:review};
  return true;
}
