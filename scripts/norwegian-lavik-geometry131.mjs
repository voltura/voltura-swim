import {isDeepStrictEqual} from "node:util";
import {lavikVenue} from "./norwegian-lavik-inventory127.mjs";
import {lavikOrdinaryUrl} from "./norwegian-lavik-ordinary130.mjs";

// The explicitly adopted municipal facility plan 2015–26, p.34,
// names Lavik Helsesenter and its 12.5 m swimming pool. A firsthand
// January 2026 local swimmer's account confirms the same health centre
// and 12.5 m pool. The current municipality's ordinary bathing page
// (updated 18 Dec 2026) independently confirms continued public use.
// We do not extrapolate old width, separate therapy basin, or any
// current physical basin count from the historical plan.
export const lavikGeometryProof131={
 plan:{url:"https://www.hoyanger.kommune.no/_f/p9/if1988bd8-246a-4bbb-8288-78de4882c0c7/vedtatt-plandokument.pdf",checkedAt:"2027-01-02T01:01:36.361Z",sha256:"b706312aa131b5442ef5a1c1521c0cf3bd8091dc98b3705802bcb78c9b6474b6",page:34},
 continuity:{url:"https://ytresogn.no/2026/01/quo-vadis-hoyanger/",checkedAt:"2027-01-02T01:00:35.621Z",sha256:"0f664ae120a4d16b18bbfcf32f3d1030f9253776d8e814b6facfd7de84238855"},
 current:{url:lavikOrdinaryUrl,checkedAt:"2027-01-02T00:30:58.675Z"},
 programme:{url:"https://hoyanger.friskus.com/events/c294b2c3-b7b9-481e-8ce9-cc380195e274",checkedAt:"2027-01-01T22:49:35.833Z"}
};
const p=lavikGeometryProof131;
const prior=[{name:"Terapibasseng",kind:"leisure"}];
const note="Kommunens vedtekne anleggsplan 2015–26 (side 34) dokumenterer eit 12,5 m symjebasseng ved Lavik Helsesenter; ein lokal symjar stadfesta lengda i januar 2026. Kommunen har ei aktuell side for ordinær publikumsbading. Frisklivsgruppa omtalar terapibassenget i sitt eige program. Den nøyaktige aktuelle inndelinga i separate basseng er ikkje stadfesta; lengda gjeld det dokumenterte symjebassenget, ikkje ein påstått separat terapidel. Breidd, djupn og vasstemperatur er ikkje stadfesta.";
function hasProgramme(s){
 return s?.amenities?.classes?.available===true&&s.amenities.classes.source?.url===p.programme.url&&
  s.schedules?.some(x=>x.url===p.programme.url)&&s.visit?.links?.some(x=>x.url===p.programme.url);
}
export function applyLavikGeometry131(market,f,s,entry,checkedAt){
 const at=Date.parse(checkedAt);
 if(!Number.isFinite(at)||at<Date.parse(p.plan.checkedAt)||market!=="no"||!lavikVenue(market,f)||
  f.sections[0]!==s||!entry?.facility||!lavikVenue(market,entry.facility)||entry.section?.id!==s.id||
  !hasProgramme(s)||!hasProgramme(entry.section)||s.poolCount!==undefined||
  !isDeepStrictEqual(s.pools,prior)||s.sources?.poolMeasurements||
  !s.hours?.some(x=>x.source?.url===p.current.url&&Date.parse(x.source.checkedAt)>=Date.parse(p.current.checkedAt)&&Date.parse(x.source.checkedAt)<=at)||
  !s.visit?.notes||!s.visit?.links)return false;
 s.pools=[{name:"Symjebasseng",length:12.5}];
 s.sources.poolMeasurements={url:p.plan.url,checkedAt:p.plan.checkedAt};
 if(!s.visit.notes.includes(note))s.visit.notes.push(note);
 for(const link of [{title:"Kommunens vedtekne anleggsplan – side 34",url:p.plan.url},{title:"Lokal omtale av symjebassenget, januar 2026",url:p.continuity.url}])
  if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
