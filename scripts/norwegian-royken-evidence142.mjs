import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
// The completed 2017 landscape design explicitly covered universal access
// to the same building's arrival/parking area. The current owner separately
// confirms all healthcare services enter via the bath's main entrance and
// mobility aids are available. This is not a wet-side access certification.
export const roykenEvidence142={
 sectionId:"no-roykenbadet",website:"https://www.roykenbadet.no/",
 destination:["Røykenbadet","Røykenbadet","3203","Røykenbadet","Bassengveien 1, 3440 Røyken","indoor",false],
 location:[59.742,10.389],directory:"https://badelandene.no/badeland/",
 url:"https://landskapsarkitektur.no/prosjekter/roykenbadet",checkedAt:"2027-01-02T05:45:26.498Z",
 digest:"46b14c729c6d677d4f41ba7310c7709b41c0585370bc647ec6a3cc59142cebe6",
 proof:"Landskapsplanen sikrer god, universell tilgjengelighet og inviterer til lek og aktivitet. Uteanlegget består av bl.a. adkomst og parkeringsarealer",
 shared:{url:"https://www.roykenbadet.no/helsebygget",checkedAt:"2027-01-02T05:45:53.217Z",digest:"8420d111f6fa79441815904cde1f7400242bc7a10fa884a9313e84e62afc6cd3",
 proof:"Inngang til alle tjenester er via hovedinngang til Røykenbadet"},
 faq:{url:"https://www.roykenbadet.no/info-om-bad-/-faq",checkedAt:"2027-01-02T05:45:26.763Z",digest:"e3f5d3066e4ff1ddf79ec7cf29eb9b0c6b87a93bd592aefd9101a004cd943182",
 proof:"Egne hjelpemidler for funksjonshemmede kan ikke benyttes i svømmehallen av hygieniske årsaker. Svømmehallen har imidlertid noen hjelpemidler tilgjengelig"},
 guidance:"Bygningsadkomst: fagomtalen av ferdigstilt anlegg (2017) beskriver universelt tilrettelagt utendørs adkomst og parkering. Dagens operatør bekrefter at helsetjenestene bruker Røykenbadets ordinære hovedinngang, og at hjelpemidler finnes for bevegelsesutfordringer. Egne hjelpemidler er ikke tillatt i svømmehallen; type tilgjengelig hjelpemiddel, garderobe, trinnfri våtsone, bassengadkomst og selvstendig overføring er ikke bekreftet. Avklar behov før besøket."
};
const r=roykenEvidence142;
const original={url:r.faq.url,checkedAt:"2026-12-12T09:56:32.749Z"};
const names=["25-metersbasseng","Terapibasseng med skråbunn","Terapibasseng med hev- og senkebunn","Barnebasseng","Stupebasseng","Boblestamp ute","Kaldkulp ute"];
const note="Prosjekterende landskapsarkitekts dokumentasjon av ferdigstilt Røykenbadet (2017) oppgir 25-metersbassenget til 25 × 12,5 m. Operatørens nåværende basseng-FAQ oppgir 1,35–1,80 m i 25-metersbassenget, 0,90–1,60 m i terapibassenget med skråbunn, 3,80 m i stupebassenget. I terapibassenget med hev-/senkebunn er oppgitt standarddybde 1,40 m, som kan endres. Ingen garanti om faktisk innstilling under et gitt besøk.";
const src=x=>({url:x.url,checkedAt:x.checkedAt});
function link(s,title,url){if(!s.visit.links.some(x=>x.url===url))s.visit.links.push({title,url});}
export function applyRoykenEvidence142(market,f,s,entry,time){
 const at=Date.parse(time);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse(r.shared.checkedAt)||
    !isNordicReviewDestination(market,f,s,entry,r,time)||f.sections.length!==1||f.sections[0]!==s||
    f.directory!==r.directory||entry.facility.directory!==r.directory||
    !same(s.location,r.location)||!same(entry.section.location,r.location)||
    !Array.isArray(s.visit?.links)||!Array.isArray(s.visit?.notes))return false;
 let changed=false;
 if(at<Date.parse("2027-07-01T00:00:00+02:00")&&
    (s.amenities.accessible===undefined||(s.amenities.accessible.available===null&&s.amenities.accessible.source===undefined))){
  s.amenities.accessible={available:true,source:src(r),validTo:"2027-06-30",guidance:r.guidance};
  link(s,"Røykenbadet – felles hovedinngang og hjelpemidler",r.shared.url);
  changed=true;
 }
 // Only the exact existing inventory and earlier measurement source may gain
 // these additive dimensions; never replace any independent known value.
 if(s.poolCount===undefined&&same(s.pools.map(p=>p.name),names)&&same(s.sources.poolMeasurements,original)&&
    s.pools[0].kind==="lap"&&s.pools[0].length===25&&s.pools[1].kind==="leisure"&&s.pools[2].kind==="leisure"&&s.pools[4].kind==="diving"){
  const emptyDepth=p=>["depth","depthApproximate","depthMaximum"].every(k=>p[k]===undefined);
  if(s.pools[0].width===undefined&&emptyDepth(s.pools[0])&&emptyDepth(s.pools[1])&&emptyDepth(s.pools[4])){
   Object.assign(s.pools[0],{width:12.5,depth:[1.35,1.8]});
   s.pools[1].depth=[0.9,1.6];s.pools[4].depth=[3.8,3.8];
   s.sources.poolMeasurements=src(r.faq);
   if(!s.visit.notes.includes(note))s.visit.notes.push(note);
   changed=true;
  }
 }
 if(changed){link(s,"Ferdigstilt Røykenbadet – landskapsarkitektur og bassengmål",r.url);link(s,"Røykenbadet – basseng og praktisk FAQ",r.faq.url);}
 return changed;
}
