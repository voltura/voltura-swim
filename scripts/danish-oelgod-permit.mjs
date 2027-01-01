import {isDeepStrictEqual as same} from "node:util";

// 2025 municipal approval of the existing, refurbished swimming facility
// and its named two basins (pp 8–9). The same CVR/name and two basins appear
// at the current operator's Skolegade 18 entrance; municipal technical
// approval identifies building Skolegade 20. Both dimensions are also
// corroborated by the 2025 wastewater permit. The heading reverses axes
// for the explicitly named 25 m lap pool; express longer/shorter sides,
// not a separate swimming distance for the teaching basin.
const id="dk-oelgod-svoemmehal",website="https://www.oelgod-hallerne.dk/",address="Skolegade 18, 6870 Ølgod";
const url="https://vardekommune.dk/wp-content/uploads/2025/06/8509770-22.0-Tilladelse-Oelgod-Svoemmehal.pdf";
const reviewedAt="2027-01-01T10:46:34.000Z";
const historic={url:"https://www.oelgod-hallerne.dk/svm/bningstider1",checkedAt:"2026-12-11T09:00:00.000Z"};
// The current independent swimming federation list names this exact
// Ølgod 25m/6-lane facility. The permit itself does not establish lanes.
const lanesSource={url:"https://svomning.dk/haller/hallerne.php",checkedAt:"2027-01-01T10:46:34.000Z"};
const temperatureUrl="https://www.oelgod-hallerne.dk/svm/nr-du-har-baby-med-i-svmmehallen";
const temperatureAt="2026-12-30T04:56:05.901Z";
const temperatureDigest="b97b5dc09520402aa2397535dd9868fa2e0a8547885b0ca456c0cc0c34c64bb9";
const lap="25m konkurrencebassin",warm="Børne-/opvarmet bassin";
export const oelgodPermitReview={sectionId:id,website,
  destination:["Ølgod Svømmehal","","573","Ølgod Svømmehal",address,"indoor",false],
  url,checkedAt:reviewedAt,pdfPage:8,geometryOelgodPermit:true,
  digest:"27199b0a41ed5b70ee6da9aa570969190c2635b3014e6514d9dc5a0cc7e791a0",
  pools:[{name:lap,kind:"lap",measuredLength:25,width:12.5,depth:[1.1,2],proof:"25 meter bassin: 25 meter x 12,5 meter; 1,1–2,0 meter"},
    {name:warm,kind:"leisure",measuredLength:12.5,width:6,depth:[0.65,0.8],proof:"Træningsbassin: 12,5 meter x 6 meter; 0,65–0,80 meter"}]};
const matches=s=>s.id===id&&s.name==="Ølgod Svømmehal"&&s.address===address&&s.website===website&&s.environment==="indoor"&&!s.reservationOnly&&s.poolCount===undefined&&s.pools?.length===2;
const between=(value,start,end)=>Date.parse(value)>=Date.parse(start)&&Date.parse(value)<=Date.parse(end);
function exact(section,sourceAt,owned){
  const [big,small]=section.pools,heat=small.temperatureSource;
  if(heat?.url!==temperatureUrl||!between(heat.checkedAt,temperatureAt,sourceAt))return false;
  const lane=big.lanesSource;
  if(lane && (lane.url!==lanesSource.url||!between(lane.checkedAt,lanesSource.checkedAt,sourceAt)))return false;
  if(owned && !lane)return false;
  return same(big,{name:lap,kind:"lap",length:25,lanes:6,...(lane&&{lanesSource:lane}),
    ...(owned&&{width:12.5,depth:[1.1,2]})})&&same(small,{name:warm,kind:"leisure",temperatureApproximate:33,temperatureSource:heat,
    ...(owned&&{length:12.5,width:6,depth:[0.65,0.8]})});
}
export function recordOelgodPermit(section,review,source,rechecked=false){
  if(!matches(section)||!same(review,oelgodPermitReview)||source.url!==url||
    !(Date.parse(source.checkedAt)>=Date.parse(reviewedAt)))return false;
  const current=section.sources?.poolMeasurements;
  const original=same(current,historic)&&exact(section,source.checkedAt,false);
  const own=rechecked&&current?.url===url&&between(current.checkedAt,reviewedAt,source.checkedAt)&&exact(section,source.checkedAt,true);
  if(!original&&!own)return false;
  if(original){
    Object.assign(section.pools[0],{width:12.5,depth:[1.1,2]});
    section.pools[0].lanesSource??=structuredClone(lanesSource);
    Object.assign(section.pools[1],{length:12.5,width:6,depth:[0.65,0.8]});
  }
  section.sources.poolMeasurements=structuredClone(source);
  return true;
}
// The earlier operator temperature rule remains independent of geometry;
// its exact reviewed article can renew only the existing 33°C approximate
// temperature after the permit source owns the geometry.
export function recordOelgodTemperatureReview(section,review,source,rechecked){
  if(section.id!==id||review.sectionId!==id||review.url!==temperatureUrl||
     review.digest!==temperatureDigest||section.sources?.poolMeasurements?.url!==url)return undefined;
  if(!matches(section)||!rechecked||source.url!==temperatureUrl||
     !between(section.sources.poolMeasurements.checkedAt,reviewedAt,source.checkedAt)||
     !exact(section,source.checkedAt,true)||review.pools.length!==1||
     review.pools[0].name!==warm||review.pools[0].temperatureApproximate!==33)return false;
  section.pools[1].temperatureSource=structuredClone(source);
  return true;
}
