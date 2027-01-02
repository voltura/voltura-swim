import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

// The current operator lists the one ordinary pool and changing facilities;
// the independently authored completed project describes the entire separate
// temporary pool hall and ancillary container building. Do not transfer the
// neighbouring activity park, another Oslo bath, or a relocated footprint.
const review={
 sectionId:"no-okern-bad",
 website:"https://www.oslo.kommune.no/natur-kultur-og-fritid/svommehaller-i-oslo/okern-bad/",
 destination:["Økern bad","Oslo kommune","0301","Økern bad","Økern Torgvei 2","indoor",false],
 location:[59.930825,10.804112],
 checkedAt:"2027-01-02T06:20:53.277Z",
 url:"https://nunoarkitektur.no/prosjekter/bad/t%C3%B8yen-midlertidig-bad",
 digest:"51e5e9893f495266aed300a9b34db4616f5b78dc780fcc0a9ae65906f8a5293e",
 proof:"Innvendig finner man toaletter, resepsjon, garderober og tekniske rom anlagt i containere på baksiden av den store hallen.",
 current:{checkedAt:"2027-01-02T06:20:34.918Z",digest:"607b62cff420e9bbc6ac9828dc9bcf4c9734eb26c563e63efe5884bf6f896a2c",proof:"Basseng og fasiliteter – 25-metersbasseng, dybde 1,10–1,60 meter, garderober og bassengheis."},
 contractor:{url:"https://probea.no/prosjekter/okern-bad/",checkedAt:"2027-01-02T06:20:35.496Z",digest:"20edc4746383054a2d8745fabf26b409019b40af21604a4a7a7f4042fb8bb36f",proof:"I tilknytning til hallen, er det på baksiden anlagt et kontainerbygg bestående av toaletter, resepsjon, garderober og teknisk rom."},
};
const directory="https://www.oslo.kommune.no/english/leisure-activities-and-nature/swimming-pools/";
const validTo="2027-06-30";
const base="Det ferdigstilte midlertidige Økern bad har ett svømmebasseng og et tilknyttet kontainerbygg med resepsjon, toaletter, garderober og tekniske rom.";
const scope="Gjelder bare dette dokumenterte badet på Økern Torgvei 2, ikke naboparken, andre bad eller et eventuelt flyttet eller ombygget anlegg. Ny kontroll senest 30. juni 2027.";
export const okernScope143=review;
export const okernGuidance143={
 sauna:base+" Egen badstue er ikke en del av det dokumenterte anlegget. "+scope,
 gym:base+" Eget tørt treningsrom er ikke en del av det dokumenterte anlegget. "+scope,
 divingTower:"Kommunens bassengbeskrivelse oppgir ett 25-metersbasseng. Den ferdigstilte svømmehallen er beskrevet med dette bassenget og startblokker på banene, ikke et eget fast stupetårn. "+scope
};
export function applyOkernScope143(market,f,s,entry,time){
 const r=review,at=Date.parse(time);
 if(market!=="no"||s.id!==r.sectionId||!Number.isFinite(at)||at>=Date.parse("2027-06-30T22:00:00Z")||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==directory||entry.facility.directory!==directory||!same(s.location,r.location)||!same(entry.section.location,r.location)||
    s.poolCount!==undefined||s.pools.length!==1||entry.section.pools.length!==1||
    ![s.pools[0],entry.section.pools[0]].every(p=>p.name==="25-metersbasseng"&&p.kind==="lap"&&p.length===25)||
    s.sources.poolMeasurements?.url!==r.website)return false;
 let changed=false;
 for(const [key,guidance] of Object.entries(okernGuidance143)){
  const prior=s.amenities[key],seed=entry.section.amenities[key];
  if((prior&&(!same(prior,{available:null})))||(seed&&(!same(seed,{available:null}))))continue;
  s.amenities[key]={available:false,source:{url:r.url,checkedAt:r.checkedAt},validTo,guidance};
  changed=true;
 }
 if(changed&&Array.isArray(s.visit?.links)){
  for(const [title,url] of [["Arkitektens ferdigstilte anleggsbeskrivelse",r.url],["Entreprenørens anleggsbeskrivelse",r.contractor.url]])
   if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});
 }
 return changed;
}
