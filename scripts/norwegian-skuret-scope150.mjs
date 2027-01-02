import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
import {sandvikenVenue} from "./norwegian-sandviken-sjobad124.mjs";
const website="https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-felles-booking/";
export const skuretScope150={
 sectionId:"no-skuret-sauna",facilityId:"no-sandviken-sjobad",website,directory:"https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/",
 destination:["Sandviken Sjøbad","AdO arena Drift AS","4601","Skuret Sauna","Elsesro 56, 5042 Bergen","indoor",true],
 url:"https://adoarena.no/kurs-aktiviteter/sandviken-sjobad/skuret-sauna-privat-booking/",checkedAt:"2027-01-02T09:27:52.442Z",articleCheckedAt:"2027-01-02T09:27:11.929Z",digest:"727eed7192d379e1717e5f2c20e4d5f26624d05d3205b287493aad01e12e0428",
 proof:"Skuret Sauna · tidligere lagerbygg · skifteområde · egen utendørs dusj · omtrent åtte personer",
 shared:{url:website,checkedAt:"2027-01-02T09:27:11.741Z",digest:"5f23d65ab657f22b53d95bb49c6d57d0b5ed7310d6c1257af50ab6db4e29eb43"},
 terms:{url:"https://adoarena.no/informasjon/kjopsvilkaar-skuret-sauna/",checkedAt:"2027-01-02T09:27:12.102Z",digest:"de2f0a4cdd57fe373a4ee4b6bcefe02eb1ac2d084d3679e6b39ed419c8132635"},
 municipal:{url:"https://www.bergen.kommune.no/hvaskjer/tema/badevann-og-parker/badeplasser/bergenhus/sandviken-sjobad",checkedAt:"2027-01-02T09:27:14.419Z",digest:"a094a4c59f1db5e7633150f312556ced1e58b522b292936298aeca9b7d25712e"},
 photo:{url:"https://adoarena-no.s3.amazonaws.com/images/Sandviken_sauna_SKURET_1.width-800.jpg",bytes:87488,sha256:"63547a1d7ab975c1b00a8d1ca544cd5059a128f6d7793748c05545c2f60549bd"},
 guidance:{
  hotTub:"Skuret Sauna er ei separat bestillbar badstue for inntil åtte personar i det ombygde skuret, med skifteområde og utedusj. Avkjøling skjer ved sjøbadet; eit eige varmt boblekar inngår ikkje i det dokumenterte badstuetilbodet. Gjelder ikkje andre AdO-fasilitetar eller sjøbadets øvrige område. Ny kontroll seinast 30. juni 2027.",
  gym:"Operatøren beskriver eit lite separat bestillbart badstuebygg med skifteområde og utedusj, ikkje eit ordinært treningssenter. Tilleggsøkter med yoga og Aufguss er ikkje treningssenter. Opplysninga gjeld berre Skuret Sauna, ikkje andre AdO-tilbod eller sjøbadets øvrige område. Ny kontroll seinast 30. juni 2027."
 }
};
function exact(s){return s.poolCount==null&&s.pools?.length===0&&s.amenities.sauna?.available===true&&s.amenities.sauna.source?.url===website;}
const unknown=value=>value===undefined||same(value,{available:null});
export function applySkuretScope150(market,f,s,entry,time){
 const r=skuretScope150,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at<Date.parse(r.checkedAt)||at>=Date.parse("2027-07-01T00:00:00+02:00")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||!sandvikenVenue(market,f)||!sandvikenVenue(market,entry.facility)||f.sections[1]!==s||entry.facility.sections[1]!==entry.section||
   !exact(s)||!exact(entry.section))return false;
 let changed=false;
 for(const [field,guidance] of Object.entries(r.guidance)){
  if(!unknown(s.amenities[field])||!unknown(entry.section.amenities[field]))continue;
  s.amenities[field]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};changed=true;
 }
 return changed;
}
