import {isDeepStrictEqual as same} from "node:util";

export const fjorubodinTemperatureUrl="https://www.fjorubodin.is/terms-condition";
const id="is-fjorubodin",website="https://www.fjorubodin.is/hauganes-beach";
const name="Heitir pottar (sameiginlegt hitabil)";
const prior={url:website,checkedAt:"2026-12-10T21:30:00.000Z"};
const proof="The temperature of the water in the Hot tubs is between 38°-40°C.";
const digest="beda4b7f4049caa0284bf076882b92d0ff2fcfec8d64a237f00f338fe82beea0";
// The terms specify a common water temperature range, without assigning a
// separate temperature to each tub. Do not invent a count, geometry, seawater
// temperature or any restriction beyond this physical hot-tub observation.
export const fjorubodinTemperatureReview={
  sectionId:id,destination:["Fjöruböðin á Hauganesi","Ektaböð","6400","Fjöruböðin á Hauganesi","Hauganes, 621 Dalvík","outdoor",false],website,
  url:fjorubodinTemperatureUrl,checkedAt:"2027-01-01T04:55:39.389Z",digest,fjorubodinTemperature:true,
  pools:[{name,kind:"leisure",temperature:[38,40],proof}]
};
export function recordFjorubodinTemperature(section,review,source,rechecked=false){
 if(section.id!==id||section.website!==website||section.address!=="Hauganes, 621 Dalvík"||
    section.environment!=="outdoor"||section.reservationOnly||section.poolCount!==undefined||
    !same(review,fjorubodinTemperatureReview)||source.url!==fjorubodinTemperatureUrl||
    !(Date.parse(source.checkedAt)>=Date.parse(review.checkedAt))||!Array.isArray(section.pools))return false;
 const owned=section.pools[0]?.temperatureSource;
 const before=section.pools.length===0&&same(section.sources?.poolMeasurements,prior);
 const after=rechecked&&section.pools.length===1&&owned?.url===source.url&&
   Date.parse(owned.checkedAt)>=Date.parse(review.checkedAt)&&Date.parse(owned.checkedAt)<=Date.parse(source.checkedAt)&&
   same(section.pools[0],{name,kind:"leisure",temperature:[38,40],temperatureSource:owned});
 if(!before&&!after)return false;
 section.pools=[{name,kind:"leisure",temperature:[38,40],temperatureSource:structuredClone(source)}];
 return true;
}
