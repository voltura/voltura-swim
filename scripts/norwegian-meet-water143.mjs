import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// Repeated firsthand club competition descriptions name the same physical
// 25 m lap basins and their usual advertised approximate temperatures.
// Each current municipality independently confirms the same public hall;
// these are not measurements of water during today's public swim.
export const meetWater143=[
 {sectionId:"no-vardo-svommehall",website:"https://www.vardo.kommune.no/tjenester/kultur-idrett-og-fritid/idrettsanlegg/svommehall",
 destination:["Vardø svømmehall","Vardø kommune","5634","Vardø svømmehall","Kirkegata 4, 9950 Vardø","indoor",false],location:[70.370429,31.107574],
 url:"https://www.medley.no/dokumenter/innbydelser/2026/September/20260912VardOSKHOstkapp2026I.pdf",checkedAt:"2027-01-02T06:09:36.086Z",digest:"f1bc65c9ac52c1350497939c51640a13883b7e1c34967d2c46e4ad7359cf4f5b",pdfPage:2,
 proof:"Bassenget er 25m langt og har 6 baner. Kloret ferskvann med temperatur på ca. 27 grader.",
 previous:{url:"https://www.medley.no/dokumenter/innbydelser/2025/November/20251101VardOSKHOstkapp2025I.pdf",checkedAt:"2027-01-02T06:08:58.616Z",digest:"f2cb4d6ad2cbde7126b8b15a90806dc70134614af9827993c29d22fc2b5b2694",pdfPage:2,proof:"Bassenget er 25m langt og har 6 baner. Kloret ferskvann med temperatur på ca. 27 grader."},
 current:{checkedAt:"2027-01-02T06:09:43.668Z",digest:"1939b0d2935028e2eb5e43fb22f2c891fb4d310a1cd56a8896bb846c271d686c",proof:"Svømmehall – Vardø kommune; offentlig billetter"},
 geometrySince:"2026-12-31T10:36:55.887Z",
 note:"Vardø Svømmeklubbs Høstkapp-innbydelser i september 2026 og november 2025 beskriver det samme hovedbassenget på 25 m med seks baner, ca. 27 °C. Dette er gjentatte, daterte nominelle opplysninger for hovedbassenget, ikke en måling i dag eller garanti om temperaturen under offentlig bading. Ny temperaturkontroll senest 31. mars 2027."
 },
 {sectionId:"no-eid-svommehall",website:"https://www.stad.kommune.no/tenester/kultur-idrett-og-fritid/svommehall/",
 destination:["Eid Svømmehall","Stad kommune","4649","Eid Svømmehall","Skulevegen 89, 6770 Nordfjordeid, Norge","indoor",false],location:[61.9125068,5.9874558],
 url:"https://www.medley.no/dokumenter/innbydelser/2026/Oktober/20261031EidSKHauststemneI.pdf",checkedAt:"2027-01-02T06:08:57.945Z",digest:"61f9601fdf5579234ffa8e71ee8669333d5cee9f36a0f0cae8068e9246557d99",pdfPage:2,
 proof:"BASSENGET: 25 m med 6 baner, ca. 27 grader i vatnet og bølgjebrytande baneskilje.",
 previous:{url:"https://www.medley.no/dokumenter/innbydelser/2024/November/20241123EidSKHauststemneI.pdf",checkedAt:"2027-01-02T06:09:36.459Z",digest:"792ee1b7aed5011187e0246ada45411d59b1c983f8fb59e24861908e70775df1",pdfPage:2,proof:"BASSENGET: 25 m med 6 baner, ca. 27 grader i vatnet og bølgjebrytande baneskilje."},
 current:{checkedAt:"2027-01-02T06:09:44.118Z",digest:"5457736289179b6d37cfd2798fd87c9e53905a9291edb81f4d44acf2e9b049f9",proof:"Svømmehallen på Nordfjordeid ligg i Eid Idrettshus. Hallen er open for offentleg bading 3 dagar i veka."},
 geometrySince:"2026-12-31T10:36:54.917Z",
 note:"Eid Symjeklubb sine innbydingar til Hauststemne i oktober/november 2026 og november 2024 omtalar det same hovudbassenget i Eid Idrettshus på 25 m med seks baner, ca. 27 °C. Dette er gjentekne, daterte nominelle opplysningar, ikkje ei måling i dag eller garanti om temperaturen ved offentleg bading. Ny temperaturkontroll seinast 31. mars 2027."
 },
 {sectionId:"no-ueneshallen",website:"https://www.flekkefjord.kommune.no/tjenester/kultur-idrett-og-fritid/idrett-og-friluftsliv/idrettsanlegg/svommehall/",
 destination:["Ueneshallen","Flekkefjord kommune","4207","Ueneshallen","Tunveien 18, 4400 Flekkefjord","indoor",false],location:[58.3033212,6.6664569],
 url:"https://www.medley.no/dokumenter/innbydelser/2026/November/20261122FlekkefjordSKListerstevnetI.pdf",checkedAt:"2027-01-02T06:08:57.267Z",digest:"13a5debbc335db9c8c8b0d27309cc0eb87d93b84eeba262bd05d1e63fcd1207f",pdfPage:2,
 proof:"Bassenget: 25 meter, 6 baner med bølgebrytende baneskillere. Det er kloret ferskvann i bassenget, og det holder 27 grader.",
 previous:{url:"https://www.medley.no/dokumenter/innbydelser/2025/November/20251123FlekkefjordSKListerstevnetI.pdf",checkedAt:"2027-01-02T06:09:36.604Z",digest:"e0a14aef949ebe0360953e66a0972b132b6bd989dad65297966c5c67c4e437ab",pdfPage:2,proof:"Bassenget: 25 meter, 6 baner med bølgebrytende baneskillere. Det er kloret ferskvann i bassenget, og det holder 27 grader."},
 current:{checkedAt:"2027-01-02T06:09:44.501Z",digest:"63564af2bbd8ad0c8679fbf7f69adac4611ce86b999410243d07a16cbf35ecb5",proof:"Svømmehallen ligger i Ueneshallen og brukes hele året av klubber, skoler, barnehager"},
 geometrySince:"2026-12-31T10:36:56.317Z",
 note:"Flekkefjord Svømmeklubbs innbydelser til Listerstevnet i november 2026 og november 2025 beskriver det samme hovedbassenget på 25 m med seks baner og oppgitt temperatur 27 °C. Dette er gjentatte, daterte nominelle opplysninger, ikke en måling i dag eller garanti om temperaturen under offentlig bading. Ny temperaturkontroll senest 31. mars 2027."
 }
];
const directory="https://svom.no/svommehaller";
const source=r=>({url:r.url,checkedAt:r.checkedAt});
function sameGeometry(x,r,at){
 return x?.url===r.url&&Date.parse(x.checkedAt)>=Date.parse(r.geometrySince)&&Date.parse(x.checkedAt)<=at;
}
export function applyMeetWater143(market,f,s,entry,time){
 const r=meetWater143.find(r=>r.sectionId===s.id),at=Date.parse(time);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Date.parse(r.current.checkedAt)||!isNordicReviewDestination(market,f,s,entry,r,time)||
    f.sections.length!==1||f.sections[0]!==s||f.directory!==directory||entry.facility.directory!==directory||
    !same(s.location,r.location)||!same(entry.section.location,r.location)||!Array.isArray(s.visit?.notes)||!Array.isArray(s.visit?.links))return false;
 // Expire only this exact source-owned observation, irrespective of later
 // independent pool additions or measurement updates. Never remove a value
 // if another source or temperature interpretation has superseded it.
 const matches=s.pools.filter(p=>p.name==="Hovedbasseng"&&p.kind==="lap"&&p.length===25&&p.lanes===6);
 if(matches.length!==1)return false;
 const [p]=matches;
 if(at>=Date.parse("2027-03-31T22:00:00Z")){
  if(p.temperatureApproximate===27&&same(p.temperatureSource,source(r))&&
     ["temperature","temperatureMinimum","temperatureMinimumSource","temperatureRangeApproximate"].every(k=>p[k]===undefined)){
   delete p.temperatureApproximate;delete p.temperatureSource;return true;
  }
  return false;
 }
 if(s.pools.length!==1||s.poolCount!==undefined||!sameGeometry(s.sources.poolMeasurements,r,at)||!sameGeometry(p.lanesSource,r,at)||
    ["temperature","temperatureSource","temperatureMinimum","temperatureMinimumSource","temperatureRangeApproximate","temperatureApproximate"].some(k=>p[k]!==undefined))return false;
 p.temperatureApproximate=27;p.temperatureSource=source(r);
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 for(const [title,url] of [["Svømmeklubbens bassengbeskrivelse – stevne 2026",r.url],["Svømmeklubbens tidligere bassengbeskrivelse",r.previous.url]])
  if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 return true;
}
