import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
import {isDeepStrictEqual as same} from "node:util";
export const ankerskogenTower141={
 sectionId:"no-ankerskogen-svommehall-og-idrettspark",website:"https://www.ankerskogen.no/",
 url:"https://www.ankerskogen.no/svommehall/",checkedAt:"2027-01-02T05:29:47.870Z",digest:"91f5b2c741148651e028fe93c4151e6612742db81e6fa17ea07ae7ae08bb017c",
 proof:"Stupeanlegget har plattformer på 1, 3, 5, 7.5 og 10 meters høyde, og bobleanlegg for mykere landinger.",
 status:{url:"https://www.ankerskogen.no/2026/04/29/vi-forbedrer-fasilitetene/",checkedAt:"2027-01-02T05:29:47.835Z",digest:"456b1b64c8c6e6a1dbb1ac0e5bf56a3f4322554bcc19e058d25fafe49450a1ed",
   proof:"50-metersbassenget med stupetårn: Stengt, i forbindelse med rehabilitering av barfotarealer rundt bassenget, forventet åpning i slutten av mars 2027."},
 destination:["Ankerskogen svømmehall","Ankerskogen svømmehall","3403","Ankerskogen svømmehall","Ankerskogvegen 7, 2319 Hamar","indoor",false],
 guidance:"Fast stupetårn ved 50-metersbassenget med plattformer på 1, 3, 5, 7,5 og 10 m er dokumentert av anlegget. Stupetårnet og 50-metersbassenget er stengt under rehabilitering; anlegget anslår gjenåpning i slutten av mars 2027, men ingen dato er bekreftet. Dette er fysisk inventar, ikke tilgjengelighet nå."
};
const pin=[60.804,11.066];
export const ankerskogenTowerNotice141={url:ankerskogenTower141.status.url,from:"2027-01-02",ongoing:true,
 text:"50-metersbassenget med stupetårn er stengt under rehabilitering av arealene rundt bassenget. Operatøren forventer åpning i slutten av mars 2027, men ny dato er ikke bekreftet. 25-metersbassenget har egen timeplan.",
 unavailableAmenities:["divingTower"]};
export function applyAnkerskogenTower141(market,f,s,entry,checkedAt){
 const r=ankerskogenTower141,at=Date.parse(checkedAt);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-04-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!same(s.location,pin)||!same(entry.section.location,pin)||
   f.directory!=="https://badelandene.no/badeland/"||entry.facility.directory!==f.directory||f.sections.length!==1||
   (s.amenities.divingTower!==undefined&&(s.amenities.divingTower.available!==null||s.amenities.divingTower.source!==undefined))||
   !Array.isArray(s.notices)||s.notices.some(n=>n.unavailableAmenities?.includes("divingTower"))||
   !Array.isArray(s.visit?.links))return false;
 // Add the exact outage atomically with the physical evidence so current
 // date-based availability never presents this closed tower as operating.
 s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-03-31",guidance:r.guidance};
 s.notices=[...s.notices,structuredClone(ankerskogenTowerNotice141)];
 if(!s.visit.links.some(x=>x.url===r.status.url))s.visit.links.push({title:"Ankerskogen – rehabilitering og aktuell bassengstatus",url:r.status.url});
 return true;
}
