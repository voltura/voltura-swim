import {isDeepStrictEqual as same} from "node:util";
import {isNordicReviewDestination} from "./nordic-review-destination.mjs";
const moa="no-moa-svommehall",moaHome="https://moasvommehall.no/",moaOwner=moaHome+"fasiliteter/";
const moapoint=[62.4677497,6.3495273],moadirectory="https://alesund.kommune.no/kultur-idrett-og-fritid/idrett-friluftsliv-og-fysisk-aktivitet/svommehallar/";
const registry="https://backoffice.anleggsregisteret.no/map-search";
const main={name:"Konkurransebasseng",kind:"lap",length:25},diving={name:"Stupebasseng",kind:"diving"};
const ownerPrior="2026-12-30T04:34:32.865Z";
export const moaInventory139={sectionId:moa,website:moaHome,url:moaOwner,checkedAt:"2027-01-02T04:25:22.360Z",sha256:"df9c32d6870722e738f2127b95b1426c75d3501ac1a06164a14caa16ad66228a",
 destination:["Moa svømmehall","Ålesund kommune","1508","Moa svømmehall","Moavegen 11, 6018 Ålesund","indoor",false],
 registered:{url:registry,checkedAt:"2027-01-02T04:26:58.229Z",sha256:"3623c787f64a874d7b1456c0f2579e088a6bcf58c83ac50e614affef8f698eaa",id:"41364"},
 // Separate records 41365 opplæring and 41281 konkurranse at exactly
 // same point; civic and registry parcel1508-50/1083 both established
 // via Kartverket native Jan2 04:34:18.873/.951Z. No plask assignment.
 note:"Operatøren oppgir et eget stupebasseng, som også er registrert separat i Anleggsregisteret (anlegg 41364). Mål og temperatur i dette bassenget er ikke dokumentert."
};
const gullbring="no-gullbringbadet",gullOwner="https://www.gullbring.no/bad",gullpoint=[59.4102437,9.062254];
const gullMunicipal="https://midt-telemark.kommune.no/vare-tjenester/kultur-fritid-og-frivillighet/frivillighet-aktivitet-og-idrett/idrettshaller/";
const gullPrior={url:gullMunicipal,checkedAt:"2026-12-31T10:27:15.071Z"};
export const gullbringTower139={sectionId:gullbring,website:gullOwner,...gullPrior,digest:"02eaa3b4ef913977d0c873ed655de7d0333179d529f9f71a64c9dd4d5637d624",
 destination:["Gullbringbadet","Gullbringbadet","4020","Gullbringbadet","Gullbringvegen 34, 3800 Bø","indoor",false],
 proof:"Badet har 25 m svømmebasseng med stupetårn",
 current:{url:gullOwner,checkedAt:"2027-01-02T04:25:22.552Z",sha256:"5922e6882e1258eeb7d6b8dc7925663920faf832ea6269478cfccc6bb3d97f18"},
 independent:[{url:"https://visitbo.no/tips-paaskeferie/",checkedAt:"2027-01-02T04:34:03.803Z",sha256:"db373a542cc8913efc1d5ca0d031f23c5664d392b0b2fafb465a654be91751a2",title:"Visit Bø – Gullbringbadets hoppetårn (2026)"},
 {url:"https://www.barnasnorge.no/aktiviteter/gullbringbadet",checkedAt:"2027-01-02T04:34:03.919Z",sha256:"d512405008e46215b2ba78fd85f064a921fdb9353686e7179203c252021f3c3d",title:"BarnasNorge – skiller fast stupetårn fra sviktbrett"}],
 guidance:"Kommunen oppgir stupetårn ved Gullbringbadets 25 m basseng. Visit Bø og BarnasNorge beskriver det samme stupetårnet, sistnevnte skiller det fra sviktbrett. Dette bekrefter den faste innretningen, ikke hvilken høyde som er tilgjengelig eller dagens drift. Ny kontroll senest 30. juni 2027."
};
function implicitMoa(section,at){
 const r=section.sources.poolMeasurements,t=section.pools[1]?.temperatureSource;
 return r?.url===moaOwner&&Date.parse(r.checkedAt)>=Date.parse(ownerPrior)&&Date.parse(r.checkedAt)<=Date.parse(at)&&
   same(t,r)&&same(section.pools.slice(0,2),[main,{name:"Terapibasseng",kind:"leisure",temperature:[33,33],temperatureSource:t}]);
}
function moaScope(section){
 return section.id===moa&&section.name==="Moa svømmehall"&&section.website===moaHome&&section.address==="Moavegen 11, 6018 Ålesund"&&section.environment==="indoor"&&!section.reservationOnly&&same(section.location,moapoint)&&section.poolCount===undefined;
}
export function applyMoaDiving139(market,f,s,entry,checkedAt){
 const r=moaInventory139,at=Date.parse(checkedAt);
 if(market!=="no"||!Number.isFinite(at)||at<Date.parse("2027-01-02T04:34:18.951Z")||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!moaScope(s)||!moaScope(entry.section)||
   f.directory!==moadirectory||entry.facility.directory!==moadirectory||f.sections.length!==1||entry.facility.sections.length!==1||entry.section.pools.length!==0||
   !implicitMoa(s,checkedAt)||s.pools.length!==2||!s.visit?.notes||!s.visit?.links)return false;
 s.pools.push({...diving});
 if(!s.visit.notes.includes(r.note))s.visit.notes.push(r.note);
 for(const l of [{title:"Moa svømmehall – fasiliteter",url:moaOwner},{title:"Anleggsregisteret – separat stupebasseng nr. 41364",url:registry}])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
// The older exact layout review still measures the first two named basins.
// Reconfirm only its owned values from the very same reviewed native source,
// keeping the independent unmeasured diving basin and not lending it a
// temperature, a size, or an observation timestamp.
export function refreshMoaOwner139(s,review,source,rechecked){
 if(!rechecked||!moaScope(s)||!implicitMoa(s,source.checkedAt)||s.pools.length!==3||!same(s.pools[2],diving)||
   review.sectionId!==moa||review.url!==moaOwner||review.digest!=="274acc8f990b662cabd09924fcd5ad0534aa067f78caeba24c5d258a1da57602"||
   !same(review.inventory,[])||!same(review.pools,[
    {name:"Konkurransebasseng",kind:"lap",add:true,measuredLength:25,proof:"25 meter konkurransebasseng"},
    {name:"Terapibasseng",kind:"leisure",add:true,temperature:[33,33],proof:"Oppvarmet terapibasseng (33 grader)"}
   ])||source.url!==moaOwner||Date.parse(source.checkedAt)<Date.parse(moaInventory139.checkedAt))return false;
 s.sources.poolMeasurements={...source};s.pools[1].temperatureSource={...source};return true;
}
export function applyGullbringTower139(market,f,s,entry,checkedAt){
 const r=gullbringTower139,at=Date.parse(checkedAt);
 if(market!=="no"||!Number.isFinite(at)||at<Math.max(Date.parse(r.current.checkedAt),...r.independent.map(x=>Date.parse(x.checkedAt)))||at>=Date.parse("2027-06-30T22:00:00Z")||
   !isNordicReviewDestination(market,f,s,entry,r,checkedAt)||!same(s.location,gullpoint)||!same(entry.section.location,gullpoint)||
   f.directory!=="https://svom.no/svommehaller"||entry.facility.directory!==f.directory||f.sections.length!==1||entry.facility.sections.length!==1||
   entry.section.pools.length!==0||s.poolCount!==undefined||s.pools.length!==2||s.pools[0].name!=="Hovedbasseng"||s.pools[0].length!==25||s.pools[1].name!=="Terapibasseng"||
   s.sources.poolMeasurements?.url!==gullMunicipal||!(Date.parse(s.sources.poolMeasurements.checkedAt)>=Date.parse(r.checkedAt)&&Date.parse(s.sources.poolMeasurements.checkedAt)<=at)||
   !(s.amenities.divingTower===undefined||same(s.amenities.divingTower,{available:null}))||!s.visit?.links)return false;
 s.amenities.divingTower={available:true,source:{url:r.url,checkedAt:r.checkedAt},validTo:"2027-06-30",guidance:r.guidance};
 for(const l of [{title:"Midt-Telemark kommune – stupetårn",url:r.url},...r.independent.map(x=>({title:x.title,url:x.url}))])if(!s.visit.links.some(x=>x.url===l.url))s.visit.links.push(l);
 return true;
}
