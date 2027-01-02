import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The completed total rehabilitation documents one 12.5 x 25 m basin.
// Two separately photographed wide views of its complete rectangular hall
// show the opposite ends and sides. Neither this nor current municipal
// ordinary facilities include a fixed diving tower. This does not claim
// diving is permitted or that equipment remains operable.
const r={
 sectionId:"no-boler-bad",website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/boler-bad/",
 destination:["Bøler bad","Oslo kommune","0301","Bøler bad","Bølerlia 3D, 0691 OSLO","indoor",false],
 location:[59.8824623,10.8446172],
 url:"https://enerhaugen.com/pf/bolerbad/",checkedAt:"2027-01-02T06:23:18.283Z",digest:"03487098e5ac645e71c9f4533683ce7d55b2221e99f90ac3ce48d3e530863a0b",
 articleCheckedAt:"2027-01-02T06:22:55.247Z",proof:"Bassenget er på 12,5m x 25m og er et varmtvannsbasseng på 32°C.",
 current:{checkedAt:"2027-01-02T06:22:54.177Z",digest:"3b5bcf773eeeee806890257252db521991f68c3bfa21f307768ab5986e5cb64e",proof:"Basseng og fasiliteter – 25-metersbasseng, dybde 0,9–1,8 meter, temperatur 32 grader."},
 views:[
  {url:"https://enerhaugen.com/wp-content/uploads/2022/01/Boler-bad-WEB-scaled-thegem-gallery-fullwidth.jpg",checkedAt:"2027-01-02T06:23:18.236Z",bytes:147797,sha256:"d9cfd16521354b4062e779982f5b41fbcc54343e3b18364bfd279442d758cd81"},
  {url:"https://enerhaugen.com/wp-content/uploads/2022/01/Boler-bad-WEB2-scaled-thegem-gallery-fullwidth.jpg",checkedAt:"2027-01-02T06:23:18.283Z",bytes:131094,sha256:"7a7de9f1867163d307c518180675b57f57c82f8dab78c87c2d9feccc616b5294"}
 ],
};
export const bolerTower143=r;
const directory="https://www.oslo.kommune.no/english/leisure-activities-and-nature/swimming-pools/";
const guidance="Bøler bad har ett 25-metersbasseng; kommunens aktuelle bassengoversikt og arkitektens bilder fra den ferdigstilte totalrehabiliteringen dokumenterer den samme svømmehallen uten eget fast stupetårn. Gjelder bare dette anlegget, ikke stupeadgang, drift eller tillatelse til å hoppe fra kanten. Ny kontroll senest 30. juni 2027.";
export function applyBolerTower143(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||f.directory!==directory||entry.facility.directory!==directory||
   !same(s.location,r.location)||!same(entry.section.location,r.location)||s.poolCount!==undefined||s.pools.length!==1||entry.section.pools.length!==1||
   ![s.pools[0],entry.section.pools[0]].every(p=>p.name==="25-metersbasseng"&&p.kind==="lap"&&p.length===25)||
   s.sources.poolMeasurements?.url!==r.website)return false;
 const prior=s.amenities.divingTower,known=entry.section.amenities.divingTower;
 if(prior&&!same(prior,{available:null})||known&&!same(known,{available:null}))return false;
 s.amenities.divingTower={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance};
 if(Array.isArray(s.visit?.links)&&!s.visit.links.some(x=>x.url===r.url))s.visit.links.push({title:"Arkitektens ferdigstilte anleggsbeskrivelse og bilder",url:r.url});
 return true;
}
