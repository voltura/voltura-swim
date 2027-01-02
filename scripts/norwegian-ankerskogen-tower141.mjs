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

// Current rehab status distinguishes the bookable/open-by-schedule
// Terapibassenget from the separately closed Varmebassenget. The current
// 2027 baby programme names the therapy basin and its course water range;
// the latter must not be interpreted as a general pool temperature.
export const ankerskogenTherapy141={
 status:{...ankerskogenTower141.status,proof:"Terapibassenget: Åpent med timeplan. Se lengre ned på siden."},
 baby:{url:"https://www.ankerskogen.no/baby-og-smabarnssvomming/",checkedAt:"2027-01-02T05:31:24.891Z",digest:"a471a871e60a14015bd23e326520778de21ef0ec658503309350bf7d7cd56e96",proof:"Kursene blir holdt i det terapibassenget hvor det er 33-34 grader i vannet.",start:"Mandag – ny oppstart 18. januar"},
 pool:{name:"Terapibassenget",kind:"leisure"},
 note:"Ankerskogens statusoversikt, kontrollert 2. januar 2027, oppgir at Terapibassenget er åpent med egen timeplan; Varmebassenget er et annet basseng og fortsatt stengt. Operatørens annonserte babykurs med planlagt oppstart 18. januar 2027 oppgir 33–34 °C i Terapibassenget ved kursene. Dette er ikke bekreftet ordinær vanntemperatur eller garanti for plass/tilgang. Sjekk timeplan og kursbooking."
};
export function applyAnkerskogenTherapy141(market,f,s,entry,checkedAt){
 const r=ankerskogenTherapy141,at=Date.parse(checkedAt);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.baby.checkedAt)||at>=Date.parse("2027-04-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,ankerskogenTower141,checkedAt)||!same(s.location,pin)||!same(entry.section.location,pin)||
   f.directory!=="https://badelandene.no/badeland/"||entry.facility.directory!==f.directory||f.sections.length!==1||
   !same(s.pools,[{name:"Treningsbasseng",kind:"lap",length:25,lanes:5}])||
   !same(entry.section.pools,s.pools)||!same(s.sources.poolMeasurements,{url:ankerskogenTower141.url,checkedAt:"2026-12-12T10:55:56.943Z"})||
   !Array.isArray(s.visit?.links)||!Array.isArray(s.visit?.notes))return false;
 s.pools=[...s.pools,structuredClone(r.pool)];
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 for(const link of [{title:"Ankerskogen – rehabilitering og aktuell bassengstatus",url:r.status.url},{title:"Ankerskogen – babykurs 2027 og kursbasseng",url:r.baby.url}])if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 return true;
}
