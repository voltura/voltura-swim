import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";

const municipality="https://www.lillestrom.kommune.no/";
const municipalPool=municipality+"kultur-fritid-og-friluftsliv/idrettsanlegg-og-baner/svommehaller-og-badeplasser/";
const plan=municipality+"contentassets/a0f9de2ea18c4c1bb94a16961763c07f/tiltaksplan---svommeanlegg-i-lillestrom-kommune-2025---2041.pdf#page=7";
const observed={url:plan,checkedAt:"2027-01-02T04:16:27.793Z"};
const priorMelvold={url:plan,checkedAt:"2026-12-12T11:53:44.501Z"};
const club="https://www.fetsk.no/folkebad/";
const dalenPool={name:"Hovedbasseng",kind:"lap",length:25,temperature:[29,30],temperatureSource:{url:club,checkedAt:"2026-12-30T04:22:04.060Z"}};
const melvoldPool={name:"Svømmebasseng",kind:"lap",length:25};
// Native complete current 2026–2041 municipal facilities plan, page7 digest
// 0e2b3746fbc081077be8936ae84ea63aa6a4efcdda7bdc758375ac6261494c07,
// page8 completed physical inventory Jan1 2026 digest
// 5548933c5c64085fdaa051d6f1c120f7d9fbb969d368c70fdea53aa0e01c617e.
// Each named site has one distinct basin. No use of geographically
// displaced Melvold national registry record or address/pin change.
export const lillestromInventory139={
 d:{sectionId:"no-dalen-svommehall",website:club,
   destination:["Dalen svømmehall","Dalen svømmehall","3205","Dalen svømmehall","Dalheimveien 55, 1903 Gan","indoor",false],
   location:[59.876773149930244,11.218512569537264],
   prior:dalenPool,width:11,depth:[0.9,2],checkedAt:observed.checkedAt,
   support:[{url:club,checkedAt:"2027-01-02T03:55:16.915Z",sha256:"f5086bd24fd8aa3ab6ab5e7641a34b9d5525d3edd4299f0b80611a3b527302d6",title:"Fet Svømmeklubb – Dalen familiebad"},
   {url:municipalPool+"dalen-svommehall/",checkedAt:"2027-01-02T03:55:18.092Z",sha256:"dc5a009dbbe801961b84c52cc0e9740f706e60f97dc6e13478d0378ec50e05a0",title:"Lillestrøm kommune – Dalen svømmehall"}],
   guidance:"Kommunens komplette anleggsplan 2026–2041 oppgir ett 25 × 11 m basseng ved Dalen skole. Den aktuelle folkebadoperatøren Fet Svømmeklubb bekrefter dette bassenget, garderobene og fellesbadstua. Eget varmt boblekar eller boblebasseng inngår ikke i dokumentert ordinært tilbud. Ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."},
 m:{sectionId:"no-melvold-svommehall",website:municipalPool+"folkebadet-pa-frogner---melvold-svommehall/",
   destination:["Melvold svømmehall","Lillestrøm kommune","3205","Melvold svømmehall","Trondheimsveien 376, 2016 Frogner","indoor",false],
   location:[60.026014,11.104634],
   prior:melvoldPool,width:10.5,depth:[1.1,1.8],checkedAt:observed.checkedAt,
   support:[
   {url:municipalPool+"folkebadet-pa-frogner---melvold-svommehall/",checkedAt:"2027-01-02T04:17:22.854Z",sha256:"be0ab766a5087c62b10d765e03b07f190a06f43b550aca9e5925db4c5b9b6078",title:"Lillestrøm kommune – Melvold folkebad, Trondheimsvegen 376"},
   {url:municipality+"skole-og-utdanning/skoler-og-skolegrenser/skolene-i-lillestrom/frogner-skole-og-kultursenter/",checkedAt:"2027-01-02T04:17:23.777Z",sha256:"4d09977fa03a6cea06fc04ef296cd9d0a082f0a6a88e95c54d047947f2ba25d2",title:"Frogner skole og kultursenter – samme svømmehall"},
   {url:"https://www.betonmast.no/prosjekter/betonmast-romerike/frogner-skole-kultursenter/",checkedAt:"2027-01-02T04:17:23.187Z",sha256:"b79e1fdd0e8172a5ede2b82e8cc6cb54db99f1683a297cd91dae3f9118d85123",title:"Betonmast – rehabilitert eksisterende svømmehall 2017"},
   {url:"https://www.ingenia.no/prosjekter/frogner-skole-og-kultursenter",checkedAt:"2027-01-02T04:17:23.700Z",sha256:"1ef5326682bd403ef709d27e9270e3fd29a8cb54af6bdb7bda91fdfaa7f50b3a",title:"Ingenia – Frogner skole og kultursenter"}],
   guidance:"Kommunens komplette anleggsplan 2026–2041 oppgir ett 25 × 10,5 m basseng ved Frogner (Melvold), rehabilitert 2017. Den kommunale folkebadsiden bekrefter samme adresse, og den uavhengige entreprenøren det ferdigrehabiliterte anlegget. Eget varmt boblekar eller boblebasseng inngår ikke i dokumentert ordinært tilbud. Ingen påstand om vanlige massasjedyser eller dagens drift. Ny kontroll senest 30. juni 2027."}
};
function enriched(r){return {...r.prior,width:r.width,depth:r.depth};}
export function exactLillestromInventory139(key,section){
 const r=lillestromInventory139[key];
 return Boolean(r&&same(section.pools,[enriched(r)])&&same(section.sources.poolMeasurements,observed));
}
export function applyLillestromInventory139(market,f,s,entry,checkedAt){
 const key=Object.keys(lillestromInventory139).find(k=>lillestromInventory139[k].sectionId===s.id),r=lillestromInventory139[key];
 const at=Date.parse(checkedAt);
 if(market!=="no"||!r||!Number.isFinite(at)||at<Math.max(Date.parse(observed.checkedAt),...r.support.map(x=>Date.parse(x.checkedAt)))||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!same(s.location,r.location)||!same(entry.section.location,r.location)||
   f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||f.sections.length!==1||entry.facility.sections.length!==1||
   s.poolCount!==undefined||!same(entry.section.pools,key==="d"?[]:[melvoldPool])||
   (key==="m"&&!same(entry.section.sources.poolMeasurements,priorMelvold))||!s.visit?.links)return false;
 const predecessor=same(s.pools,[r.prior])&&same(s.sources.poolMeasurements,key==="d"?undefined:priorMelvold);
 if(!predecessor&&!exactLillestromInventory139(key,s))return false;
 let changed=false;
 if(predecessor){
   s.pools=[enriched(r)];s.sources.poolMeasurements={...observed};changed=true;
 }
 if(same(s.amenities.hotTub,{available:null})){
   s.amenities.hotTub={available:false,source:{...observed},validTo:"2027-06-30",guidance:r.guidance};changed=true;
 }
 if(changed)for(const link of [{title:"Lillestrøm kommune – komplett bassengoversikt, side 7",url:plan},...r.support.map(x=>({title:x.title,url:x.url}))]){
   if(!s.visit.links.some(x=>x.url===link.url))s.visit.links.push(link);
 }
 return changed;
}
