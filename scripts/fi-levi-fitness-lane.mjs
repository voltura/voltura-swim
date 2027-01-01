import {isDeepStrictEqual as same} from "node:util";

export const leviFitnessLaneUrl="https://www.levihotelspa.fi/wp-content/uploads/2026/10/LeviHotelSpaResort_Water_World_info_A4_FI.pdf";
const geometryKeys=["name","kind","length","width","depth","depthMaximum","depthApproximate","swimLength","quantity","restricted"];
const geometryOf=pool=>Object.fromEntries(geometryKeys.filter(key=>pool[key]!==undefined).map(key=>[key,pool[key]]));
const prior=[{name:"Monitoimiallas"},{name:"Terapia-allas"},{name:"Kylmäallas"}];
const fitness={name:"Kuntoiluallas",kind:"lap",swimLength:20};
const next=[...prior,fitness];

// The current spa's one-page visitor guide names a 20m fitness swimming
// lane. Keep independent directory temperature evidence and do not infer
// the size of the whole basin, its number of lanes or total pool count.
export function recordLeviFitnessLane(section,entry,source,rechecked) {
  if(section.id!=="fi-levi-hotel-spa"||section.website!=="https://www.levihotelspa.fi"||
    section.environment!=="indoor"||section.address!=="Levintie 1590, 99130 Sirkka"||
    section.reservationOnly||entry.sectionId!==section.id||entry.url!==leviFitnessLaneUrl||
    source.url!==leviFitnessLaneUrl||!(Date.parse(source.checkedAt)>=Date.parse(entry.checkedAt))||
    section.poolCount!==undefined||!Array.isArray(section.pools))return false;
  const before=section.pools.map(geometryOf),current=section.sources?.poolMeasurements;
  if(same(before,prior)&&!current)section.pools.push({...fitness});
  else if(!(rechecked&&same(before,next)&&current?.url===source.url&&
    Date.parse(current.checkedAt)>=Date.parse(entry.checkedAt)&&Date.parse(current.checkedAt)<=Date.parse(source.checkedAt)))return false;
  section.sources.poolMeasurements=source;
  return true;
}
