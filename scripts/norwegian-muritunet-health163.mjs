import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const website="https://www.muritunet.no/offentleg-bading";
const municipal="https://www.fjord.kommune.no/aldersvenleg-fjord/kva-vil-du-fylle-tida-di-med/sosiale-moteplassar/";
const society="https://mentalhelse.no/fjord/event/helsebading-pa-muritunet-3/";
export const muritunetHealth163={
 sectionId:"no-muritunet-svommebasseng",website,url:website,checkedAt:"2027-01-02T15:14:08.533Z",validTo:"2027-03-31",
 destination:["Muritunet symjebasseng","Muritunet","1578","Muritunet symjebasseng","Muri, 6210 Valldal","indoor",false],
 evidence:[
  {url:website,checkedAt:"2027-01-02T15:14:08.110Z",digest:"c452d1362c4bd71d90470f54e5c81285f8baa911b61d8369f303d77a75359d2a",proof:"Current exact pool operator public bathing schedule explicitly distinguishes the recurring Wednesday Helsebading session from ordinary public bathing; separate holiday closure Dec19–Jan6."},
  {url:municipal,checkedAt:"2027-01-02T15:14:08.380Z",digest:"3483f36ffb4904fd9ffe41c4d4126d5761279e5b66c799a0f8f618c5fd19c25e",proof:"Municipal standing senior activity list identifies Helsebading at Muritunet pool and explicitly says an instructor attends every other week, holidays excluded."},
  {url:society,checkedAt:"2027-01-02T15:14:08.533Z",digest:"fa71397415f28e8ab2f6c98f922b83002dd553d624b8a688cee7dbabb5c651dc",proof:"Mental Helse Fjord documents instructor-led water exercises at the exact pool autumn 2026, Sep30–Dec9, including membership terms. Dates and instructor times not reused as current 2027 terms."}
 ],
 note:"Muritunet sitt ordinære program skil helsebading frå vanleg offentleg bading. Fjord kommune omtalar dette som eit organisert tilbod med instruktør ved enkelte økter, og Mental Helse Fjord dokumenterer instruktørleidde øvingar hausten 2026. Avklar første økt etter juleferien, instruktør, deltaking og eventuell medlemskap eller pris direkte med arrangøren. Gjelder helsebadinga, ikkje vanleg fri bading; nye instruktørtider er ikkje stadfesta."
};
const local=new Intl.DateTimeFormat("en-CA",{timeZone:"Europe/Oslo"});
const unknown=a=>a==null||same(a,{available:null});
const exact=(f,s)=>f.directory===website&&f.municipality==="Fjord"&&!s.location&&s.pools?.some(p=>p.name==="Symjebasseng"&&p.temperature===30&&p.temperatureSource?.url===website);
export function applyMuritunetHealth163(market,f,s,entry,time){
 const r=muritunetHealth163,at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||local.format(at)>r.validTo||f.sections.length!==1||f.sections[0]!==s||
 !isNordicReviewDestination(market,f,s,entry,r,time)||!exact(f,s)||!exact(entry.facility,entry.section)||!unknown(s.amenities.classes)||!unknown(entry.section.amenities.classes)||!Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links))return false;
 s.amenities.classes={available:true,source:{url:website,checkedAt:r.checkedAt},validTo:r.validTo,guidance:r.note};
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 for(const l of [{title:"Kommunen – organisert helsebading",url:municipal},{title:"Tidlegare dokumentert instruktørtilbod",url:society}])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
