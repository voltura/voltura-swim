import {isDeepStrictEqual as same} from "node:util";

// Trade publication's facility questionnaire explicitly attributes every
// data item to the operator ("Alle Daten gemäß Selbstauskunft des Anbieters.").
// The current operator independently confirms this same in/out Infinity Pool:
// https://greatnorthern.dk/spa/aqua-spa/ checked 2027-01-01T08:50:06.652Z
// digest 0410fe00df96fb57f8fd8c4d3d3847125f1a8f85ee586a3b08dc9d8e428f1ddb
// Its June 2026 hotel expansion described new treatment rooms, not a new pool.
// Only the nominal single length is supplied; this is not a survey.
const id="dk-great-northern",name="Great Northern Aqua Spa",address="Great Northern Avenue 1, 5300 Kerteminde";
const operator="https://greatnorthern.dk/en/spa/aqua-spa/";
const url="https://www.greenfeed.news/articles/golfreise-daenemark-great-northern-golfresort";
const checkedAt="2027-01-01T08:49:59.126Z",start="2026-12-30T04:21:56.199Z";
const digest="28b0a9d5ca92f3874a0c679f6a02bd78f4f35c4960414153fe56ae1b096a1521";
const proof="Indoorpool und Größe Ja, 20 m (Infinity Pool von Innen nach Außen)";
const prior=[["Infinity Pool",32],["Isbad",6],["Varmt bad",40]];
export const greatNorthernGeometryReview={
  sectionId:id,website:operator,
  destination:[name,"Great Northern","440",name,address,"indoor",false],
  url,checkedAt,digest,greatNorthernGeometry:true,
  pools:[{name:"Infinity Pool",kind:"leisure",measuredLength:20,proof}],
};
const between=(value,from,to)=>Date.parse(value)>=Date.parse(from)&&Date.parse(value)<=Date.parse(to);
const matches=s=>s.id===id&&s.name===name&&s.website===operator&&s.address===address&&s.environment==="indoor"&&!s.reservationOnly&&s.poolCount===undefined;
function knownPools(section,at,hasLength){
  return section.pools?.length===3&&prior.every(([name,temp],i)=>{
    const p=section.pools[i],e=p.temperatureSource;
    return e?.url===operator&&between(e.checkedAt,start,at)&&
      same(p,{name,kind:"leisure",temperature:[temp,temp],temperatureSource:e,...(i===0&&hasLength?{length:20}:{})});
  });
}
export function recordGreatNorthernGeometry(section,review,source,rechecked=false){
  if(!matches(section)||!same(review,greatNorthernGeometryReview)||source.url!==url||!(Date.parse(source.checkedAt)>=Date.parse(checkedAt)))return false;
  const current=section.sources?.poolMeasurements;
  const original=current?.url===operator&&between(current.checkedAt,start,source.checkedAt)&&knownPools(section,source.checkedAt,false);
  const own=rechecked&&current?.url===url&&between(current.checkedAt,checkedAt,source.checkedAt)&&knownPools(section,source.checkedAt,true);
  if(!original&&!own)return false;
  if(original)section.pools[0].length=20;
  section.sources.poolMeasurements=structuredClone(source);
  return true;
}
// The existing operator's temperature rule can continue to renew its
// separate source after the questionnaire length has been added.
export function recordGreatNorthernTemperatureReview(section,review,source,rechecked){
  if(section.id!==id||review.sectionId!==id||review.url!==operator||
     review.digest!=="f7dc6cd2720dde6beb71bbf96557be0c8f97aa627e7698284a56566d8cc8c68b"||
     section.sources?.poolMeasurements?.url!==url)return undefined;
  if(!rechecked||!matches(section)||source.url!==operator||
    !between(section.sources.poolMeasurements.checkedAt,checkedAt,source.checkedAt)||
    !knownPools(section,source.checkedAt,true)||!same(review.pools.map(p=>[p.name,p.temperature]),prior.map(([n,t])=>[n,[t,t]])))return false;
  for(const p of section.pools)p.temperatureSource=structuredClone(source);
  return true;
}
