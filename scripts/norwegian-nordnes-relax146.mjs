import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// Completed 2019 contractor-built south-end sun terraces in the named bath,
// separate from the public northern park. Current operator confirms same site.
export const nordnesRelax146={
  sectionId:"no-nordnes-sjobad",
  website:"https://nordnessjobad.no/",
  destination:["Nordnes sjøbad","Nordnes sjøbad","4601","Nordnes sjøbad","Nordnesparken 30, 5005 Bergen","outdoor",false],
  location:[60.3990252,5.3026143],
  url:"https://www.walloe.no/om-oss/referanser/nordnes-sjobad",
  checkedAt:"2027-01-02T07:27:59.138Z",
  digest:"5bbc2337eb00bdbd8994459b1169735e0efc50769510e69f3ea89eb0e1161c01",
  proofs:["I sydenden av badet har vi laget terrasser i flere nivåer.","Rampen til solterrassene er tilpasset terrenget"],
  owner:{url:"https://nordnessjobad.no/om-nordnes-sjobad/",checkedAt:"2027-01-02T07:27:59.515Z",digest:"53f6b866fbfeeae6733c7f28dd71635818b663cb74f6378cde7224dc2428e460"},
  guidance:"Entreprenøren Walløe & Nilsen dokumenterer ferdige solterrasser i flere nivåer i sørenden av Nordnes Sjøbad fra oppgraderingen i 2019. De er bygget som et eget uteområde for sol og utsikt, ved samme sjøbad som dagens operatør driver. Dette er utendørs hvileområde, ikke innendørs relax, og tilgjengelighet, sitteplass eller sesongåpning er ikke garantert. Ny kontroll senest 30. juni 2027."
};
const r=nordnesRelax146;
export function applyNordnesRelax146(market,f,s,entry,time){
  const at=Date.parse(time);
  if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.owner.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
     !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
     f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
     s.pools?.length!==1||s.pools[0].name!=="25 m basseng"||s.pools[0].length!==25||
     !Array.isArray(s.visit?.links)||!(s.amenities.relaxArea===undefined||s.amenities.relaxArea.available===null&&s.amenities.relaxArea.source===undefined))return false;
  s.amenities.relaxArea={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
  if(!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Nordnes Sjøbad – ferdige utendørs solterrasser",url:r.url});
  return true;
}
