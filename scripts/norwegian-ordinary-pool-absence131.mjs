import {isDeepStrictEqual} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The employer-authored municipal whole-hall recruitment inventories
// independently corroborate the current public municipal descriptions.
// The finite reviews exclude only an ordinary standalone warm whirlpool;
// they say nothing about integrated jets, private products or other sites.
const klepp="https://klepp.kommune.no/artikkel/klepphallen";
const gol="https://gol.kommune.no/meny/kultur-fritid-og-aktivitet/offentleg-bading/";
export const norwegianOrdinaryAbsence131=[
 {sectionId:"no-klepphallen-symjehall",website:klepp,url:klepp,checkedAt:"2027-01-02T01:13:05.375Z",
  sha256:"a057e5c2d82700316aac71827dff506ceb615d907180a642e01227cbb0b184cc",
  destination:["Klepphallen symjehall","Klepp kommune","1120","Klepphallen symjehall","Stasjonsvegen 26A, 4350 Kleppe","indoor",true],
  location:[58.77609050137567,5.642614316966205],earliest:"2026-12-31T10:37:51.521Z",
  pools:[{name:"Stort basseng",length:25,kind:"lap",depth:[1.1,3.8],temperature:[28,28]},{name:"Barnebasseng",kind:"leisure",depth:[0.5,0.8],temperature:[33,33]}],
  corroboration:{url:"https://jobbsafari.no/jobb/arbeidsleder-idrettbygg-374228",checkedAt:"2027-01-02T01:13:05.608Z",sha256:"c0623cfddb66858fbf267247403ca3e89e966322bc779493745c188cec356c44"},
  programme:{url:"https://klepp.friskus.com/events/f5365f00-19ee-47e5-9663-6d68e57e377e",checkedAt:"2027-01-02T01:13:12.729Z",sha256:"51dea60bc537ff5e81fa837d84778e23c4251a320843198fb38a66c1e4e61883"},
  guidance:"Kommunen dokumenterer to ordinære publikumsbasseng i Klepphallen: eit 25-metersbasseng og eit oppvarma barnebasseng, samt badstover. Den kommunale anleggsoversikta i stillingsutlysinga 2026 stadfestar at desse to bassenga er til offentleg bading. Eit separat varmt boblekar er ikkje del av dette dokumenterte publikumsbadet. Dette seier ikkje noko om integrerte massasjedyser eller andre kommunale anlegg. Ny kontroll seinast 30. juni 2027."},
 {sectionId:"no-svommehallen-gol",website:gol,url:gol,checkedAt:"2027-01-02T01:14:13.069Z",
  sha256:"e08b2e26f684eb75c560704f5b78e3d5633bbae3bc9a8cc27724f0ea036ad0fe",
  destination:["Svømmehallen Gol","Gol kommune","3324","Svømmehallen Gol","Svøovegen 7","indoor",false],
  location:[60.7035911,8.9438515],earliest:"2026-12-12T10:20:20.793Z",
  pools:[{name:"Hovedbasseng",length:25,kind:"lap",lanes:5,lanesSource:{url:gol,checkedAt:"2026-12-07T22:48:28.115Z"},temperature:[29,29]}],
  corroboration:{url:"https://jobbsafari.no/jobb/badevakt-i-gol-symjehall-454615",checkedAt:"2027-01-02T01:14:13.288Z",sha256:"298f5d623069149935f8201d881e99682ef8cc9a2716b79bc6719704edbae379"},
  rental:{url:"https://gol.kommune.no/meny/kultur-fritid-og-aktivitet/utleige-kommunale-anlegg/utleige-av-gol-symjehall/",checkedAt:"2027-01-02T01:14:13.101Z",sha256:"1b42b3ac34d6776b624e6ae2ba170931313bd5e6648374932fb87b57455742f6"},
  guidance:"Kommunens publikumsside for 2026/27 og eiga utleigeside dokumenterer eitt 25-metersbasseng med fem banar, stupeanlegg og badstover. Kommunens badevaktutlysing frå august 2026 stadfestar den same heilskapen. Eit separat varmt boblekar er ikkje del av det dokumenterte ordinære publikumsbadet. Dette seier ikkje noko om integrerte massasjedyser, andre anlegg, privat tilbod eller aktuell drift. Ny kontroll seinast 30. juni 2027."}
];
const end="2027-06-30T22:00:00Z";
export function applyNorwegianOrdinaryAbsence131(market,f,s,entry,checkedAt){
 const r=norwegianOrdinaryAbsence131.find(x=>x.sectionId===s.id),at=Date.parse(checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at>=Date.parse(end)||at<Date.parse(r.corroboration.checkedAt)||
  r.programme&&at<Date.parse(r.programme.checkedAt)||!isNordicReviewDestination(market,f,s,entry,r,checkedAt)||
  !isDeepStrictEqual(s.location,r.location)||!isDeepStrictEqual(entry.section.location,r.location)||s.poolCount!==undefined||
  !isDeepStrictEqual(s.amenities.hotTub,{available:null})||!s.visit?.notes||!s.visit?.links)return false;
 const receipt=s.sources.poolMeasurements;
 if(receipt?.url!==r.url||!(Date.parse(receipt.checkedAt)>=Date.parse(r.earliest))||!(Date.parse(receipt.checkedAt)<=at)||
  !isDeepStrictEqual(s.pools,r.pools.map(p=>({...p,temperatureSource:{...receipt}}))))return false;
 s.amenities.hotTub={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 if(!s.visit.notes.includes(r.guidance))s.visit.notes.push(r.guidance);
 if(!s.visit.links.some(x=>x.url===r.corroboration.url))s.visit.links.push({title:"Kommunens dokumenterte anleggsoversikt i stillingsutlysing 2026",url:r.corroboration.url});
 return true;
}
