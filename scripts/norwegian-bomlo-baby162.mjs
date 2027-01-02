import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.bomlo.kommune.no/tenester/kultur-idrett-og-frivilligheit/symjehallar-og-basseng/bomlo-symjehall/";
const owner=website+"kurs/baby-og-smabarnssymjing.11771.aspx",url="https://bomlo.actorsmartbook.no/";
export const bomloBaby162={
 sectionId:"no-bomlo-symjehall",website,url,checkedAt:"2027-01-02T14:45:47.232Z",validTo:"2027-01-12",
 destination:["Bømlo symjehall","Bømlo kommune","4613","Bømlo symjehall","Idrettsvegen 89, 5430 Bremnes","indoor",false],
 location:[59.792021084846176,5.187410421840864],
 witnesses:[
  {url:owner,checkedAt:"2027-01-02T14:45:47.111Z",digest:"7cecce3091b2968472317a1f30d024b7a82317d5c11f1621ae98519cd753ac7f",proof:"Municipal baby and small-child course page directs registrations to named Actor Smartbook portal; old September dates and price not reused."},
  {url,checkedAt:"2027-01-02T14:45:26.920Z",proof:"Ordinary logged-out public booking listing rendered exact Bømlo Symjehall baby and small-child courses January 11–12 with open registration."},
  {url:url+"GetActivities",checkedAt:"2027-01-02T14:45:47.232Z",digest:"a8305f1e0a752ad1c591c8880ae59f99a3699bd46ec341b3f5dfaabc2561e722",proof:"Anonymous read-only availability response; only the four exact course occurrence descriptors retained. No raw response, user, cookie or key persisted."}
 ],
 rows:[
  [627,10,"2027-01-11T17:30:00+01:00","2027-01-11T18:00:00+01:00","Baby 2 - kurs i baby- og småbarnssymjing (10-24mnd)","Min. 4 påmeldte",7],
  [628,11,"2027-01-11T18:00:00+01:00","2027-01-11T18:30:00+01:00","småbarn 2-4 år - kurs i baby- og småbarnssymjing","Min. 4 påmeldte",7],
  [629,9,"2027-01-12T13:00:00+01:00","2027-01-12T13:30:00+01:00","Baby 1 - kurs i baby- og småbarnssymjing (2-9 mnd)","2-5 mnd",6],
  [630,9,"2027-01-12T13:30:00+01:00","2027-01-12T14:00:00+01:00","Baby 1 - kurs i baby- og småbarnssymjing (2-9 mnd)","5-9mnd",2]
 ],
 guidance:"Bømlo symjehall har annonserte kurs i baby- og småbarnssymjing i opplæringsbassenget med kursstart 11. januar kl. 17.30 (10–24 månadar) og 18.00 (2–4 år) og 12. januar kl. 13.00 (2–5 månadar) og 13.30 (5–9 månadar). Kvar annonsert økt varer 30 minutt. Påmeldinga var open ved kontroll 2. januar, ikkje garanti for plass eller at kurset startar. Meld på via kommunen si bestillingslenkje og kontroller vilkår og pris. Ingen nye kursdatoar etter 12. januar er stadfesta."
};
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const unknown=a=>a==null||same(a,{available:null});
function exact(s){return same(s.location,bomloBaby162.location)&&s.pools?.some(p=>p.name==="Opplæringsbasseng"&&p.kind==="teaching"&&p.length===12.5);}
export function applyBomloBaby162(market,f,s,entry,time){
 const r=bomloBaby162,at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>r.validTo||f.sections.length!==1||f.sections[0]!==s||
 !isNordicReviewDestination(market,f,s,entry,r,time)||f.directory!==website||entry.facility.directory!==website||!exact(s)||!exact(entry.section)||!unknown(s.amenities.babysim)||!unknown(entry.section.amenities.babysim)||
 !Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links))return false;
 s.amenities.babysim={available:true,source:{url,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 for(const l of [{title:"Kommunen – baby- og småbarnssymjing",url:owner},{title:"Aktuelle kurs og påmelding hos Bømlo symjehall",url}])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
