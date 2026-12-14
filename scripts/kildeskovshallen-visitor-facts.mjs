
const id="dk-kildeskovshallen";
const website="https://kildeskovshallen.gentofte.dk/";
const measurementUrl=website+"svoemmehal/information-om-bassinerne/";
const visitUrl=website+"om-kildeskovshallen/renovering-af-kildeskovshallen/";

// Fence only this one reviewed seed overlay. A successor at this ID, a
// non-public/different section or a different populated pool layout needs
// independent evidence rather than inheriting the current renovation notes.
export function fenceKildeskovVisitorReview(market,facility,section,reviewed,checkedAt) {
  if(!reviewed||section.id!==id)return reviewed;
  const epoch=Date.parse(checkedAt);
  const proof=source=>Number.isFinite(epoch)&&Number.isFinite(Date.parse(source?.checkedAt))&&Date.parse(source.checkedAt)<=epoch;
  const identity=market==="dk"&&facility.id===id&&facility.name==="Kildeskovshallen"&&
    facility.municipality==="Gentofte"&&facility.municipalityCode==="157"&&facility.operator===""&&
    facility.upcoming!==true&&!facility.hotel&&facility.sections?.length===1&&section.name==="Kildeskovshallen"&&section.environment==="indoor"&&
    section.website===website&&section.address==="Adolphsvej 25, 2820 Gentofte"&&
    section.reservationOnly!==true&&section.memberSwimming!==true&&
    reviewed.id===section.id&&reviewed.name===section.name&&reviewed.environment===section.environment&&
    reviewed.website===section.website&&reviewed.address===section.address;
  const compatible=Array.isArray(section.pools)&&(section.pools.length===0||
    JSON.stringify(section.pools)===JSON.stringify(reviewed.pools));
  const sources={...reviewed.sources};
  if(!identity||!compatible||sources.poolMeasurements?.url!==measurementUrl||!proof(sources.poolMeasurements))delete sources.poolMeasurements;
  if(!identity||!compatible||sources.visit?.url!==visitUrl||!proof(sources.visit))delete sources.visit;
  return {...reviewed,sources};
}
