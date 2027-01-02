import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The municipality's standing Frisklivssentral service currently links its
// exercise timetable, which explicitly places resistance exercise in the
// swimming pool in Øvre Årdal. The ordinary facility page confirms the
// same named sole indoor municipal pool; the outdoor bath is separate.
export const ardalClasses145={
  sectionId:"no-ardalshallen",
  website:"https://www.ardal.kommune.no/tenester/kultur-idrett-og-fritid/idrett/idrett-og-fritid/idrettsanlegg/basseng/ardalshallen/",
  destination:["Årdalshallen svømmebasseng","Årdal kommune","4643","Årdalshallen svømmebasseng","Jotunvegen 13","indoor",false],
  location:[61.3085432,7.8056573],
  url:"https://www.ardal.kommune.no/tenester/helse-og-omsorg/frisklivssentralen/",
  checkedAt:"2027-01-02T07:05:08.144Z",
  digest:"8ecdfb8a6cb5f2e90a637760e127d425fad9c96d836e71b458d2edb131b4fd3c",
  proof:"Aktivitetstilbod som styrketrening, bassengtrening og spinning.",
  programme:{url:"https://www.ardal.kommune.no/_f/p1/idbbb1656-2d0b-417b-8fc9-6b79193f3233/timeplan-friskliv.pdf",
    checkedAt:"2027-01-02T07:05:17.011Z",bytes:153699,digest:"600171b81cb73327b2e34aa4785ec500b66b7005b099760d4bb8e8eedb328913",
    page:1,proofs:["Bassengtrening: Ulike øvingar, ståande i bassenget.","Bassenget i Øvre Årdal"]},
  owner:{checkedAt:"2027-01-02T07:05:08.465Z",digest:"263d84f1854e3f68bdb762d06727e6fde51242a7463ca839d08b559f1c3867ca"},
  guidance:"Årdal kommune si Frisklivssentral tilbyr bassengtrening med styrkeøvingar og motstand i vatnet; den lenkja timeplanen plasserer økta i bassenget i Øvre Årdal. Tilbodet er for målgruppa til Frisklivssentralen i yrkesaktiv alder som treng støtte til levevaneendring. Ta kontakt med Frisklivssentralen for vurdering, gjeldande tider og eventuell betaling. Ingen ordinær badebillett, plass eller kursstart er stadfesta. Ny kontroll seinast 31. mars 2027."
};
const r=ardalClasses145;
export function applyArdalClasses145(market,f,s,entry,time){
  const at=Date.parse(time);
  if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.programme.checkedAt)||at>=Date.parse("2027-04-01T00:00:00+02:00")||
     !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
     f.directory!==r.website||entry.facility.directory!==r.website||!same(s.location,r.location)||!same(entry.section.location,r.location)||
     s.pools?.length!==1||s.pools[0].name!=="25 m basseng"||s.pools[0].length!==25||
     !Array.isArray(s.visit?.links)||!(s.amenities.classes===undefined||s.amenities.classes.available===null&&s.amenities.classes.source===undefined))return false;
  s.amenities.classes={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance};
  for(const [title,url] of [["Årdal Frisklivssentral – bassengtrening",r.url],["Frisklivssentralen – publisert treningsplan",r.programme.url]])
    if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
  return true;
}
