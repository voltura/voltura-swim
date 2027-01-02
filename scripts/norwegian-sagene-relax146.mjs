import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Current operator's named exact public facilities explicitly include a
// separate comfortable common room with benches and reading matter.
export const sageneRelax146={
  sectionId:"no-sagene-folkebad",
  website:"https://oslobadstuforening.no/sagene-folkebad/",
  destination:["Sagene Folkebad","Oslo Badstuforening","0301","Sagene Folkebad","Sandakerveien 3, 0473 Oslo","indoor",false],
  location:[59.9314009804829,10.759245082930647],
  url:"https://oslobadstuforening.no/lokasjon-sagene-folkebad/",
  checkedAt:"2027-01-02T07:25:21.480Z",
  digest:"ab26bb03154a7be5724702e1716e1464bf221ac6c416e77bfb273fa8800917c0",
  proof:"Du kan også bruke et behagelig fellesrom med benker og litt lesestoff.",
  guidance:"Oslo Badstuforening beskriver et eget behagelig fellesrom med benker og litt lesestoff på Sagene Folkebad. Dette er et felles hvileområde, ikke et eget varmt basseng eller garanti om ledig sitteplass. Se gjeldende økt og adgang hos arrangøren. Ny kontroll senest 30. juni 2027."
};
const r=sageneRelax146;
export function applySageneRelax146(market,f,s,entry,time){
  const at=Date.parse(time);
  if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
     !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
     f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
     s.pools?.length!==1||s.pools[0].name!=="Svømmebasseng"||s.pools[0].length!==12.5||s.pools[0].width!==6||
     !Array.isArray(s.visit?.links)||!(s.amenities.relaxArea===undefined||s.amenities.relaxArea.available===null&&s.amenities.relaxArea.source===undefined))return false;
  s.amenities.relaxArea={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
  if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Sagene Folkebad – fasiliteter og fellesrom",url:r.url});
  return true;
}
