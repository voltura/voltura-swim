// Exact infant swimming programmes witnessed at their actual pool, not provider-wide.
import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const smia="https://www.indrefosen.kommune.no/tjenester/kultur-idrett-og-fritid/idrett/svommehaller/";
const club="https://leksvikil.no/svomming/svommetrening";
const ask="https://askoyhallene.no/arenaer/askoy-terapibad/";
const provider="https://www.bvsk.no/babysvomming-0-2-ar/";
const course="https://www.tryggivann.no/kursinfo.aspx?kursid=212614";
const listed="https://www.tryggivann.no/finnkursklubb.aspx?arr=4&kurstype=10";
const checkedAt="2027-01-02T11:23:21.000Z";
export const infant154=[
 {sectionId:"no-smia-svommehall",website:smia,directory:smia,checkedAt,
 destination:["Smia svømmehall","Indre Fosen kommune","5054","Smia svømmehall","Hallveien 24, 7120 Leksvik","indoor",false],location:[63.678421,10.620533],pools:[["25 m basseng","lap",25],["12.5 m basseng","teaching",12.5]],
 witnesses:[
 {url:smia,checkedAt:"2027-01-02T11:23:20.040Z",digest:"4f2268ba2b92b4d70fccef7440a8b12a731fc7ade3e536f360faac3e4905690d",proof:"Municipal Smia pool page identifies Leksvik IL organizer and the two exact pools, including 32°C therapy pool."},
 {url:club,checkedAt:"2027-01-02T11:23:20.555Z",digest:"f526936cfa317ce8556e25d85392566cdc77cb7d1b6e3f8244a437379ed08b52",proof:"Current organizer's training schedule expressly lists Tuesday 16:30–17:30 baby and pregnant swimming, Spond for changes and membership required."}
 ],url:club,validTo:"2027-03-31",guidance:"Leksvik IL har eit eige tilbod med baby- og gravidsvømming i Smia. Den publiserte veketimeplanen viser tysdag 16.30–17.30. Eige organisert klubbtilbod med medlemskap; sjekk Spond eller kontakt klubben om faktisk kursstart, ferieavvik, pris og ledige plassar. Gjelder ikkje ordinær folkebadbillett."},
 {sectionId:"no-askoy-terapibad",website:ask,directory:"https://askoyhallene.no/kontakt/",checkedAt,
 destination:["Askøy Terapibad","Askøyhallene KF","4627","Askøy Terapibad","Brandaneset 29, 5306 Erdal","indoor",false],location:[60.45867255849718,5.2265963916684655],pools:[["Terapibasseng","leisure",12],["Barnebasseng","leisure",undefined]],
 witnesses:[
 {url:provider,checkedAt:"2027-01-02T11:23:20.414Z",digest:"d7ec6f3397d193fb83c357364771a194ec3d1dd1f121e8701f520df18440aa90",proof:"Bergen Vest Svømmeklubb lists exact Askøy Terapibad as infant-programme location, distinct from Ortun school."},
 {url:course,checkedAt:"2027-01-02T11:23:20.184Z",digest:"00cc74824aef1ba06baf71211ec881957eca0a33aa1d1c9132b457d4bc81dee9",proof:"Federation course 212614, baby swimming advanced, ages 0–2, Askøy Terapibad, 6 January–24 February 2027, Wednesdays 16:00–16:30."},
 {url:listed,checkedAt:"2027-01-02T11:23:20.212Z",digest:"ccfc5aaef303ce2408c77823c2c7b9895c220d3507fc74d9bbc27c07dd1efa92",proof:"Current Bergen Vest federation listing includes active course 212614 at Askøy Terapibad, not Askøy Arena."}
 ],url:course,validTo:"2027-02-24",guidance:"Bergen Vest Svømmeklubb har publisert babysvømming for vidarekomne på Askøy Terapibad 6. januar–24. februar 2027, onsdag kl. 16–16.30. Eige påmeldingskurs for dei minste med foresatt i vatnet. Avklar nivå, ledig plass og eventuelle endringar med klubben; ikkje ordinær badebillett og ikkje Askøy Arena."}
];
const unknown=v=>v===undefined||same(v,{available:null});
function geom(s,r){const p=s.pools?.map(p=>[p.name,p.kind,p.length]);return same(s.location,r.location)&&same(p,r.pools)&&(s.poolCount==null||s.poolCount===p.length)&&!s.pools.some(p=>p.depth!==undefined||p.depthMaximum!==undefined);}
export function applyInfant154(market,f,s,entry,time){
 const r=infant154.find(x=>x.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(checkedAt)||new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"}).format(new Date(time))>r.validTo||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!same(f.sections.map(x=>x.id),[s.id])||!same(entry.facility.sections.map(x=>x.id),[s.id])||!f.sections.includes(s)||f.directory!==r.directory||entry.facility.directory!==r.directory||!geom(s,r)||!geom(entry.section,r)||!unknown(s.amenities.babysim)||!unknown(entry.section.amenities.babysim))return false;
 s.amenities.babysim={available:true,source:{url:r.url,checkedAt},validTo:r.validTo,guidance:r.guidance};return true;
}
